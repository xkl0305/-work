/*
 * |-----------------------------------------------------------
 * | Copyright (c) 2026 huawei.com, Inc. All Rights Reserved
 * |-----------------------------------------------------------
 * | File: sse_client.js
 * | Description: SSE(Server-Sent Events) 帧读取器
 * |   把 axios 的流式响应体（responseType: 'stream'）解析成逐帧的 JSON 负载。
 * |   只负责「字节流 -> 帧 -> JSON」，不做业务判断，也不决定何时结束。
 * |-----------------------------------------------------------
 */

const { StringDecoder } = require('string_decoder');

// 帧分隔：一个空行（兼容 CRLF 与 LF）
const FRAME_BOUNDARY = /\r?\n\r?\n/;
const LINE_BREAK = /\r?\n/;

// 默认空闲超时：连续这么久没有新帧即视为流已卡死
const DEFAULT_IDLE_TIMEOUT_MS = 60000;

/**
 * SSE 读取过程中的错误。
 * code 取值：
 *   'transport' 连接/读取阶段的网络错误
 *   'protocol'  帧格式或 JSON 非法
 *   'idle'      长时间没有新帧
 *   'aborted'   调用方取消
 *   'server'    上游在帧里明确返回错误
 *   'no-data'   流正常结束但没拿到任何有效数据
 */
class SseClientError extends Error {
    /**
     * @param {string} code - 错误类别，见类注释
     * @param {string} message - 面向用户的错误描述
     * @param {object} [options] - { cause, retryable }
     */
    constructor(code, message, options = {}) {
        super(message, { cause: options.cause });
        this.name = 'SseClientError';
        this.code = code;
        // 只有「还没拿到业务数据」的传输类错误才值得重试
        this.retryable = options.retryable === true;
    }
}

/**
 * 截断用于日志的文本，避免整帧回显撑爆日志。
 * @param {string} text - 原始文本
 * @param {number} [max=300] - 最大长度
 * @returns {string} 截断后的文本
 */
function truncate(text, max = 300) {
    if (typeof text !== 'string') return String(text);
    return text.length <= max ? text : `${text.slice(0, max)}…(${text.length} chars)`;
}

/**
 * 把 axios 流返回的 chunk 归一成 Buffer。
 * axios 在浏览器/Node 下可能给 Buffer、Uint8Array 或字符串。
 * @param {Buffer|Uint8Array|string} chunk - 数据块
 * @returns {Buffer} 归一后的 Buffer
 */
function toBuffer(chunk) {
    if (Buffer.isBuffer(chunk)) return chunk;
    if (typeof chunk === 'string') return Buffer.from(chunk, 'utf8');
    if (chunk instanceof Uint8Array) return Buffer.from(chunk);
    return Buffer.from(String(chunk), 'utf8');
}

/**
 * 解析一个完整帧（已按空行切开）。
 * 遵循 SSE 规范：`data:` 多行以 \n 拼接；`:` 开头是注释（心跳）；
 * `event:` / `id:` / `retry:` 为字段名。
 * @param {string} block - 一个帧的原始文本（不含结尾空行）
 * @returns {{sseEvent: (string|undefined), id: (string|undefined), retry: (string|undefined), payload: any, raw: string}|null}
 *   无 data 字段的帧（心跳/注释）返回 null
 * @throws {SseClientError} data 不是合法 JSON 时抛 code='protocol'
 */
function parseFrame(block) {
    if (!block) return null;

    const dataLines = [];
    let sseEvent;
    let id;
    let retry;

    for (const line of block.split(LINE_BREAK)) {
        // 空行 / 注释行（心跳）不承载数据
        if (line === '' || line.startsWith(':')) continue;

        const colon = line.indexOf(':');
        const field = colon === -1 ? line : line.slice(0, colon);
        let value = colon === -1 ? '' : line.slice(colon + 1);
        if (value.startsWith(' ')) value = value.slice(1);

        if (field === 'data') dataLines.push(value);
        else if (field === 'event') sseEvent = value;
        else if (field === 'id') id = value;
        else if (field === 'retry') retry = value;
    }

    if (dataLines.length === 0) return null;

    const text = dataLines.join('\n');
    let payload;
    try {
        payload = JSON.parse(text);
    } catch (error) {
        throw new SseClientError('protocol', `SSE 帧不是合法 JSON: ${truncate(text)}`, {
            cause: error,
            retryable: false,
        });
    }

    return { sseEvent, id, retry, payload, raw: block };
}

/**
 * 给一个 Promise 套上超时；超时时清理定时器并抛出给定错误。
 * @param {Promise<any>} promise - 被等待的 Promise
 * @param {number} ms - 超时毫秒数，<=0 表示不限
 * @param {() => Error} makeError - 超时错误构造器
 * @returns {Promise<any>} 原结果或超时错误
 */
function withTimeout(promise, ms, makeError) {
    if (!(ms > 0)) return promise;

    let timer;
    const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => reject(makeError()), ms);
        if (typeof timer.unref === 'function') timer.unref();
    });

    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/**
 * 逐帧读取 SSE 流。
 * @param {import('stream').Readable} stream - axios 的 response.data 流
 * @param {object} [options] - 选项
 * @param {number} [options.idleTimeoutMs] - 空闲超时，默认 DEFAULT_IDLE_TIMEOUT_MS
 * @param {AbortSignal} [options.signal] - 取消信号
 * @yields {{sseEvent: (string|undefined), id: (string|undefined), retry: (string|undefined), payload: any, raw: string}}
 *   每个带 data 的帧；心跳帧会被跳过
 * @throws {SseClientError} 传输失败 / 帧非法 / 空闲超时 / 被取消
 */
async function* readSse(stream, options = {}) {
    const idleTimeoutMs = options.idleTimeoutMs !== undefined
        ? options.idleTimeoutMs
        : DEFAULT_IDLE_TIMEOUT_MS;
    const { signal } = options;

    // 多字节字符可能被切在两个 chunk 之间，必须用 StringDecoder 续接
    const decoder = new StringDecoder('utf8');
    const iterator = stream[Symbol.asyncIterator]();
    let buffer = '';
    let closed = false;

    const destroy = () => {
        if (closed) return;
        closed = true;
        try {
            if (typeof stream.destroy === 'function') stream.destroy();
        } catch (_) {
            // 流已关闭，忽略
        }
    };

    try {
        while (true) {
            if (signal && signal.aborted) {
                throw new SseClientError('aborted', '请求已被取消', { retryable: false });
            }

            let step;
            try {
                step = await withTimeout(iterator.next(), idleTimeoutMs, () => {
                    destroy();
                    return new SseClientError('idle', `SSE 流 ${idleTimeoutMs}ms 内没有新帧`, {
                        retryable: false,
                    });
                });
            } catch (error) {
                if (error instanceof SseClientError) throw error;
                throw new SseClientError('transport', `SSE 流读取失败: ${error.message}`, {
                    cause: error,
                    retryable: false,
                });
            }

            if (step.done) {
                buffer += decoder.end();
                break;
            }

            buffer += decoder.write(toBuffer(step.value));

            // 一次 chunk 可能带多个完整帧
            while (true) {
                const match = FRAME_BOUNDARY.exec(buffer);
                if (match === null) break;

                const block = buffer.slice(0, match.index);
                buffer = buffer.slice(match.index + match[0].length);

                const frame = parseFrame(block);
                if (frame) yield frame;
            }
        }

        // 流结束时缓冲区里可能还有最后一帧（末尾没有空行）
        const tail = buffer.trim();
        if (tail) {
            const frame = parseFrame(tail);
            if (frame) yield frame;
        }
    } finally {
        destroy();
        if (typeof iterator.return === 'function') {
            try {
                await iterator.return();
            } catch (_) {
                // 关闭阶段的错误不再上抛
            }
        }
    }
}

module.exports = {
    readSse,
    parseFrame,
    SseClientError,
    DEFAULT_IDLE_TIMEOUT_MS,
};