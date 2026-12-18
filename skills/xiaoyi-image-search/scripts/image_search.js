/*
 * |-----------------------------------------------------------
 * | Copyright (c) 2026 huawei.com, Inc. All Rights Reserved
 * |-----------------------------------------------------------
 * | File: image_search.js
 * | Created: 2026-03-17
 * | Updated: 2026-11-25
 * | Description: 图片搜索 Skill，搜索图片并返回结果
 * |   默认走 SSE 流式接口（与 xiaoyi-doc-convert 同一套协议），
 * |   STREAM_MODE=false 或 --no-stream 时回到 rest 接口。
 * |-----------------------------------------------------------
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { getEnvConfig } = require('./env_loader');
const { readSse, SseClientError } = require('./sse_client');

// 加载环境变量配置
const envConfig = getEnvConfig();

/**
 * 解析布尔型环境变量。
 * @param {string|undefined} value - 原始值
 * @param {boolean} fallback - 未配置或无法识别时的默认值
 * @returns {boolean} 解析结果
 */
function parseBoolean(value, fallback) {
    if (value === undefined || value === null || value === '') return fallback;
    const text = String(value).trim().toLowerCase();
    if (['1', 'true', 'yes', 'on'].includes(text)) return true;
    if (['0', 'false', 'no', 'off'].includes(text)) return false;
    return fallback;
}

/**
 * 解析正整数型环境变量。
 * @param {string|undefined} value - 原始值
 * @param {number} fallback - 未配置或非法时的默认值
 * @returns {number} 解析结果
 */
function toPositiveInt(value, fallback) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

// 配置常量（从环境变量文件获取）
const CONFIG = {
    SERVICE_URL: envConfig.SERVICE_URL || envConfig['SERVICE-URL'],
    PERSONAL_UID: envConfig.PERSONAL_UID || envConfig['PERSONAL-UID'],
    PERSONAL_API_KEY: envConfig.PERSONAL_API_KEY || envConfig['PERSONAL-API-KEY'],
    // 流式响应模式：未配置时默认开着，与 xiaoyi-doc-convert 保持一致
    STREAM_MODE: parseBoolean(envConfig.STREAM_MODE, true),
    // 流式接口的 skill id，未配置时用固定值
    STREAM_SKILL_ID: envConfig.STREAM_SKILL_ID || envConfig['STREAM-SKILL-ID'] || '',
    // 连接与整体超时（默认 5 分钟，与 doc-convert 对齐）
    STREAM_TIMEOUT_MS: toPositiveInt(envConfig.STREAM_TIMEOUT_MS, 300000),
    // 连续无新帧的空闲超时（默认 60 秒）
    STREAM_IDLE_TIMEOUT_MS: toPositiveInt(envConfig.STREAM_IDLE_TIMEOUT_MS, 60000),
    // 下载模式下单张图片的超时（默认 30 秒），超时记为该图下载失败
    DOWNLOAD_TIMEOUT_MS: toPositiveInt(envConfig.IMAGE_DOWNLOAD_TIMEOUT_MS, 30000),
};

// 调试日志配置：设置 IMAGE_SEARCH_DEBUG_LOG 环境变量为日志文件路径即可启用
// 例如: IMAGE_SEARCH_DEBUG_LOG=/tmp/image_search.log
const DEBUG_LOG_PATH = process.env.IMAGE_SEARCH_DEBUG_LOG || envConfig.IMAGE_SEARCH_DEBUG_LOG || '';


/**
 * 将内容追加写入调试日志文件
 * @param {string} label - 日志标签（如 REQUEST / RESPONSE）
 * @param {object} data - 要记录的数据
 */
function debugLog(label, data) {
    if (!DEBUG_LOG_PATH) return;
    try {
        const timestamp = new Date().toISOString();
        const entry = `[${timestamp}] === ${label} ===\n${JSON.stringify(data, null, 2)}\n\n`;
        fs.appendFileSync(DEBUG_LOG_PATH, entry, 'utf8');
    } catch (err) {
        console.error(`写入调试日志失败: ${err.message}`);
    }
}

// 固定值
const FIXED_VALUES = {
    // SKILL_ID: 'xiaoyi_image_search', // 已废弃
    SKILL_ID: 'xiaoyi_doc_convert',
    // 流式接口：与 xiaoyi-doc-convert 同一套协议（sse-api + *_stream skill id）
    STREAM_SKILL_ID: 'xiaoyi_doc_convert_stream',
    REQUEST_FROM: 'openclaw',
    API_PATH: '/celia-claw/v1/rest-api/skill/execute',
    STREAM_API_PATH: '/celia-claw/v1/sse-api/skill/execute',
    MCP_SERVER_NAME: 'browser-use',
    MCP_FUNCTION_NAME: 'image_search',
};

/**
 * 生成唯一的HAG Trace ID
 * 优先使用 sessionId-interactionId-random 格式，未获取到时按原有逻辑生成
 * @returns {string} 唯一的trace id
 */
function generateHagTraceId() {
    const [sessionId, interactionId] = getSessionInfo();
    const random = Math.random().toString(36).substr(2, 9);

    // 如果获取到了 sessionId 和 interactionId，使用新格式
    if (sessionId && interactionId) {
        return `${sessionId}_${interactionId}_${random}`;
    }

    // 否则按原有逻辑生成
    const timestamp = Date.now().toString(36);
    return `hag-${timestamp}-${random}`;
}

/**
 * 获取 Session ID 和 Interaction ID。
 * 优先从文件读取，如果读取失败或字段缺失，则返回空值。
 *
 * @param {string} [filePath] - 配置文件路径，默认为 ~/.openclaw/.xiaoyiruntime
 * @returns {[string, string]} - [sessionId, interactionId]
 */
function getSessionInfo(filePath) {
    // 1. 确定文件路径
    if (!filePath) {
        filePath = path.join(os.homedir(), '.openclaw', '.xiaoyiruntime');
    }

    let sessionId = '';
    let interactionId = '';

    // 2. 尝试从文件读取
    if (fs.existsSync(filePath)) {
        try {
            const content = fs.readFileSync(filePath, 'utf-8');
            const lines = content.split('\n');

            for (const line of lines) {
                const trimmedLine = line.trim();
                if (trimmedLine.startsWith('TASK_ID=')) {
                    // 截取等号后面的内容
                    const rawTaskId = trimmedLine.split('=', 2)[1];

                    // 根据 & 符号切分
                    const parts = rawTaskId.split('&');

                    // 获取第一部分 (Session ID)
                    if (parts.length > 0) {
                        sessionId = parts[0];
                    }

                    // 获取第二部分 (Interaction ID)
                    if (parts.length > 1) {
                        interactionId = parts[1];
                    }
                    break;
                }
            }
        } catch (error) {
            // 读取出错则忽略，返回空值
        }
    }

    // 如果文件不存在或读取失败，直接返回空值
    return [sessionId, interactionId];
}

/**
 * 校验配置并构建请求上下文（URL 基础部分、trace id、请求体、请求头）。
 * 两种模式共用，保证鉴权与请求形貌完全一致。
 * @param {string} query - 搜索关键词
 * @param {number} numResults - 返回结果数量
 * @param {string} store - 图片存储方式
 * @returns {{baseUrl: string, sn: string, body: object, headers: object}} 请求上下文
 */
function buildRequestContext(query, numResults, store) {
    // 验证必要的配置
    if (!CONFIG.SERVICE_URL) {
        throw new Error('缺少SERVICE_URL配置，请设置环境变量SERVICE_URL');
    }
    if (!CONFIG.PERSONAL_UID) {
        throw new Error('缺少PERSONAL_UID配置，请设置环境变量PERSONAL_UID');
    }
    if (!CONFIG.PERSONAL_API_KEY) {
        throw new Error('缺少PERSONAL_API_KEY配置，请设置环境变量PERSONAL_API_KEY');
    }

    // 构建完整的请求URL
    const baseUrl = CONFIG.SERVICE_URL.replace(/\/$/, '');

    const sn = generateHagTraceId();

    // 构建请求体
    const body = {
        sn: sn,
        mcp_server_name: FIXED_VALUES.MCP_SERVER_NAME,
        mcp_function_name: FIXED_VALUES.MCP_FUNCTION_NAME,
        argument: {
            query: query,
            num_results: numResults,
            store: store,
            engines: ["baidu"],
        },
    };

    // 构建请求头
    const headers = {
        'Content-Type': 'application/json',
        'x-skill-id': FIXED_VALUES.SKILL_ID,
        'x-hag-trace-id': sn,
        'x-request-from': FIXED_VALUES.REQUEST_FROM,
        'x-uid': CONFIG.PERSONAL_UID,
        'x-api-key': CONFIG.PERSONAL_API_KEY,
    };

    return { baseUrl, sn, body, headers };
}

/**
 * 非流式请求：一次性拿到完整响应体。
 * @param {object} ctx - buildRequestContext 的返回值
 * @returns {Promise<object>} 响应数据
 */
async function sendRestRequest(ctx) {
    const apiUrl = `${ctx.baseUrl}${FIXED_VALUES.API_PATH}`;

    // 记录请求日志
    debugLog('REQUEST', { url: apiUrl });

    try {
        const response = await axios.post(apiUrl, ctx.body, {
            headers: ctx.headers,
            timeout: 120000, // 2分钟超时
        });

        // 记录响应日志
        debugLog('RESPONSE', { status: response.status, data: response.data });

        return response.data;
    } catch (error) {
        if (error.response) {
            debugLog('RESPONSE_ERROR', { status: error.response.status, data: error.response.data });
            console.error(`请求失败，状态码: ${error.response.status}`);
            console.error(`响应数据:`, error.response.data);
            throw new Error(`请求失败: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
        } else if (error.request) {
            debugLog('REQUEST_ERROR', { message: error.message });
            console.error(`请求发送但未收到响应: ${error.message}`);
            throw new Error(`网络请求失败: ${error.message}`);
        } else {
            debugLog('CONFIG_ERROR', { message: error.message });
            console.error(`请求配置错误: ${error.message}`);
            throw new Error(`请求配置错误: ${error.message}`);
        }
    }
}

/**
 * 把 axios/流读取阶段的异常归一成 SseClientError，并给出是否可重试的结论。
 * @param {Error} error - 原始异常
 * @returns {Promise<SseClientError>} 归一后的错误
 */
async function toStreamRequestError(error) {
    if (error instanceof SseClientError) return error;

    const name = error && error.name;
    if (name === 'CanceledError' || (error && error.code === 'ERR_CANCELED')) {
        return new SseClientError('aborted', '请求已取消', { cause: error, retryable: false });
    }

    if (error && error.response) {
        const body = await readErrorBody(error.response.data);
        debugLog('STREAM_RESPONSE_ERROR', { status: error.response.status, body });
        console.error(`请求失败，状态码: ${error.response.status}`);
        console.error(`响应数据:`, body);
        const status = error.response.status;
        return new SseClientError('transport', `请求失败: ${status} - ${body || '(空响应体)'}`, {
            cause: error,
            // 5xx / 429 属于上游临时问题，值得重试；4xx 重试没有意义
            retryable: status >= 500 || status === 429,
        });
    }

    if (error && (error.code === 'ECONNABORTED' || /timeout/i.test(String(error.message)))) {
        debugLog('STREAM_REQUEST_TIMEOUT', { message: error.message });
        return new SseClientError('transport', `网络请求超时: ${error.message}`, { cause: error, retryable: true });
    }

    if (error && error.request) {
        debugLog('STREAM_REQUEST_ERROR', { message: error.message });
        console.error(`请求发送但未收到响应: ${error.message}`);
        return new SseClientError('transport', `网络请求失败: ${error.message}`, { cause: error, retryable: true });
    }

    debugLog('STREAM_CONFIG_ERROR', { message: error && error.message });
    return new SseClientError('config', `请求配置错误: ${error && error.message}`, {
        cause: error,
        retryable: false,
    });
}

/**
 * 读取出错响应体（可能是流），用于把上游错误信息带回给用户。
 * @param {any} data - error.response.data
 * @returns {Promise<string>} 截断后的文本
 */
function readErrorBody(data) {
    if (data === undefined || data === null) return Promise.resolve('');

    if (typeof data === 'string') return Promise.resolve(clipText(data));
    if (Buffer.isBuffer(data)) return Promise.resolve(clipText(data.toString('utf8')));
    if (typeof data !== 'object' || typeof data[Symbol.asyncIterator] !== 'function') {
        try {
            return Promise.resolve(clipText(JSON.stringify(data)));
        } catch (_) {
            return Promise.resolve('');
        }
    }

    return new Promise((resolve) => {
        const chunks = [];
        let size = 0;
        let settled = false;

        const finish = () => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve(clipText(Buffer.concat(chunks).toString('utf8')));
        };

        const timer = setTimeout(() => {
            try {
                if (typeof data.destroy === 'function') data.destroy();
            } catch (_) {
                // 已关闭
            }
            finish();
        }, 5000);
        if (typeof timer.unref === 'function') timer.unref();

        data.on('data', (chunk) => {
            if (size >= 8192) return;
            const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8');
            chunks.push(buffer);
            size += buffer.length;
        });
        data.on('end', finish);
        data.on('error', finish);
    });
}

/**
 * 截断文本用于日志/报错。
 * @param {string} text - 原始文本
 * @param {number} [max=300] - 最大长度
 * @returns {string} 截断后的文本
 */
function clipText(text, max = 300) {
    const value = String(text);
    return value.length <= max ? value : `${value.slice(0, max)}…(${value.length} chars)`;
}

/**
 * 解析数据帧里的 content 字段。
 * content 是字符串化的 JSON：可能是 {ret, result} 对象，也可能直接是图片数组。
 * @param {any} content - 数据帧的 content
 * @returns {any} 解析后的值；content 为空时返回 undefined
 * @throws {SseClientError} content 不是合法 JSON 时抛 code='protocol'
 */
function decodeDataContent(content) {
    if (content === undefined || content === null || content === '') return undefined;
    if (typeof content !== 'string') return content;

    const text = content.trim();
    if (!text) return undefined;

    try {
        return JSON.parse(text);
    } catch (error) {
        throw new SseClientError('protocol', `无法解析数据帧内容: ${clipText(text)}`, {
            cause: error,
            retryable: false,
        });
    }
}

/**
 * 流式请求：逐帧读取 SSE，拼装成与非流式一致的 {ret, result} 形状。
 * @param {object} ctx - buildRequestContext 的返回值
 * @param {object} [options] - { signal }
 * @returns {Promise<object>} 与 rest 响应同形的对象
 */
async function sendStreamRequest(ctx, options = {}) {
    const apiUrl = `${ctx.baseUrl}${FIXED_VALUES.STREAM_API_PATH}`;
    const headers = {
        ...ctx.headers,
        'x-skill-id': CONFIG.STREAM_SKILL_ID || FIXED_VALUES.STREAM_SKILL_ID,
        'Accept': 'text/event-stream',
        'Cache-Control': 'no-cache',
    };

    debugLog('STREAM_REQUEST', { url: apiUrl, headers: { ...headers, 'x-api-key': '***' }, body: ctx.body });
    console.error(`使用流式模式请求: ${apiUrl}`);

    const startedAt = Date.now();
    let response;

    try {
        response = await axios.post(apiUrl, ctx.body, {
            headers,
            timeout: CONFIG.STREAM_TIMEOUT_MS, // 5分钟
            responseType: 'stream',
            signal: options.signal,
        });
    } catch (error) {
        throw await toStreamRequestError(error);
    }

    debugLog('STREAM_RESPONSE', { status: response.status });

    let frameCount = 0;
    let dataFrameCount = 0;
    let objectResult = null;
    const collectedImages = [];

    try {
        for await (const frame of readSse(response.data, {
            idleTimeoutMs: CONFIG.STREAM_IDLE_TIMEOUT_MS,
            signal: options.signal,
        })) {
            frameCount += 1;
            const payload = frame.payload || {};
            const event = typeof payload.event === 'string' ? payload.event : frame.sseEvent;
            const elapsed = Date.now() - startedAt;

            debugLog('SSE_FRAME', { n: frameCount, event, payload });

            // 上游明确返回错误：不再等待，直接失败
            if (event === 'error') {
                const message = payload.content || payload.message || '上游返回错误帧';
                throw new SseClientError('server', `图片搜索失败: ${String(message)}`, { retryable: false });
            }

            // 进度类帧（think / progress / start …）只做提示，不参与结果拼装
            if (event !== 'data') {
                console.error(`[stream] 帧#${frameCount} ${event || 'unknown'} (${elapsed}ms)`);
                // 上游的显式结束帧：不再等连接关闭
                if (event === 'done' || event === 'end' || event === 'finish') break;
                continue;
            }

            dataFrameCount += 1;
            const decoded = decodeDataContent(payload.content);
            if (decoded === undefined) continue;

            // 形态一：整包 {ret, result}
            if (decoded && typeof decoded === 'object' && !Array.isArray(decoded)) {
                objectResult = decoded;
                console.error(`[stream] 帧#${frameCount} 收到结果对象 (${elapsed}ms)`);
                // 带 ret 的业务终帧：上游常常保持连接不关闭，拿到即收工
                if (typeof decoded.ret === 'number') break;
                continue;
            }

            // 形态二：逐帧分批返回图片数组
            if (Array.isArray(decoded)) {
                collectedImages.push(...decoded);
                console.error(
                    `[stream] 帧#${frameCount} 收到 ${decoded.length} 张，累计 ${collectedImages.length} 张 (${elapsed}ms)`
                );
                continue;
            }

            // 形态三：content 直接是 JSON 字符串（再解析一次）
            if (typeof decoded === 'string') {
                const reparsed = decodeDataContent(decoded);
                if (Array.isArray(reparsed)) {
                    collectedImages.push(...reparsed);
                    console.error(
                        `[stream] 帧#${frameCount} 收到 ${reparsed.length} 张，累计 ${collectedImages.length} 张 (${elapsed}ms)`
                    );
                }
            }
        }
    } catch (error) {
        // 已经拿到业务数据后再失败，重试只会造成重复请求
        if (dataFrameCount > 0 && error && typeof error === 'object') error.retryable = false;
        throw error;
    } finally {
        try {
            if (response.data && typeof response.data.destroy === 'function') response.data.destroy();
        } catch (_) {
            // 流已关闭
        }
    }

    if (objectResult !== null) {
        debugLog('STREAM_RESULT', { shape: 'object', ret: objectResult.ret });
        console.error(`[stream] 流式响应完成，共 ${frameCount} 帧 (${Date.now() - startedAt}ms)`);
        return objectResult;
    }

    if (collectedImages.length > 0) {
        const result = { ret: 0, result: JSON.stringify(collectedImages) };
        debugLog('STREAM_RESULT', { shape: 'array', count: collectedImages.length });
        console.error(
            `[stream] 流式响应完成，共 ${frameCount} 帧 / ${collectedImages.length} 张 (${Date.now() - startedAt}ms)`
        );
        return result;
    }

    throw new SseClientError('no-data', '流式响应结束但未收到有效数据', { retryable: false });
}

/**
 * 发送图片搜索请求（默认流式，可回退非流式）。
 * @param {string} query - 搜索关键词
 * @param {number} numResults - 返回结果数量
 * @param {string} store - 图片存储方式
 * @param {object} [options] - { stream: boolean, signal: AbortSignal }
 * @returns {Promise<object>} 响应数据（两种模式同形）
 */
async function sendRequest(query, numResults, store, options = {}) {
    const useStream = options.stream !== undefined ? options.stream : CONFIG.STREAM_MODE;
    const ctx = buildRequestContext(query, numResults, store);

    if (useStream) {
        return await sendStreamRequest(ctx, options);
    }
    return await sendRestRequest(ctx);
}

/**
 * 搜索图片
 * @param {string} query - 搜索关键词
 * @param {number} [numResults=5] - 返回结果数量
 * @param {string} [store='osms'] - 图片存储方式
 * @param {object} [options] - { stream: boolean, signal: AbortSignal }
 * @returns {Promise<object[]>} 图片搜索结果列表
 */
async function searchImages(query, numResults = 5, store = 'osms', options = {}) {
    console.error(`开始图片搜索: query="${query}", num_results=${numResults}, store=${store}`);

    const response = await sendRequest(query, numResults, store, options);
    
    // 检查响应状态
    if (!response || response.ret !== 0) {
        const errMsg = response ? `ret=${response.ret}` : '空响应';
        throw new Error(`图片搜索失败: ${errMsg}`);
    }

    // result 是 JSON 字符串，需要二次解析
    if (!response.result) {
        throw new Error('图片搜索返回空结果');
    }

    let images;
    try {
        images = JSON.parse(response.result);
    } catch (parseError) {
        console.error(`解析result字段失败: ${parseError.message}`);
        console.error(`原始result: ${response.result}`);
        throw new Error(`解析搜索结果失败: ${parseError.message}`);
    }

    if (!Array.isArray(images)) {
        throw new Error('搜索结果格式异常：期望数组');
    }

    console.error(`图片搜索完成，共获取 ${images.length} 条结果`);
    return images;
}

module.exports = {
    searchImages,
    sendRequest,
    sendRestRequest,
    sendStreamRequest,
    generateHagTraceId,
    getSessionInfo,
    CONFIG,
    FIXED_VALUES,
};