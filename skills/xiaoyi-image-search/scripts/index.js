#!/usr/bin/env node

/*
 * |-----------------------------------------------------------
 * | Copyright (c) 2026 huawei.com, Inc. All Rights Reserved
 * |-----------------------------------------------------------
 * | File: index.js
 * | Created: 2026-03-17
 * | Updated: 2026-11-25
 * | Description: 图片搜索技能 CLI 入口
 * |   支持原始URL输出模式 和 下载到本地模式 (--download <dir>)
 * |   默认可走 SSE 流式接口（--no-stream 回退到 rest 接口）
 * |-----------------------------------------------------------
 */

const { searchImages, CONFIG } = require('./image_search.js');
const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const crypto = require('crypto');

/**
 * 生成默认下载目录路径
 * @returns {string} 默认下载目录 /tmp/xiaoyi-image-search/{随机8位}
 */
function getDefaultDownloadDir() {
    const sn = crypto.randomBytes(4).toString('hex'); // 8位十六进制随机字符串
    return `/tmp/xiaoyi-image-search/${sn}`;
}

/**
 * 从URL下载文件到本地
 * 单张图有超时兜底：连不上/不吐数据的图记为下载失败，不拖住整轮搜索。
 * @param {string} url - 文件URL
 * @param {string} dest - 本地目标路径
 * @param {number} [timeoutMs] - 超时毫秒数，默认取 CONFIG.DOWNLOAD_TIMEOUT_MS
 * @returns {Promise<string>} 下载后的本地路径
 */
function downloadFile(url, dest, timeoutMs = CONFIG.DOWNLOAD_TIMEOUT_MS) {
    return new Promise((resolve, reject) => {
        let settled = false;
        const file = fs.createWriteStream(dest);

        const cleanup = () => {
            try { fs.unlinkSync(dest); } catch (_) { /* 文件可能还没建出来 */ }
        };
        const fail = (error) => {
            if (settled) return;
            settled = true;
            cleanup();
            reject(error);
        };
        const done = () => {
            if (settled) return;
            settled = true;
            resolve(dest);
        };

        const protocol = url.startsWith('https') ? https : http;
        const request = protocol.get(url, (response) => {
            // 处理重定向
            if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
                response.resume();
                file.close(() => {
                    cleanup();
                    downloadFile(response.headers.location, dest, timeoutMs).then(resolve, reject);
                });
                return;
            }
            // 非 200 不再当成文件内容落盘
            if (response.statusCode !== 200) {
                response.resume();
                file.close(() => fail(new Error(`下载失败: HTTP ${response.statusCode}`)));
                return;
            }
            response.on('error', fail);
            response.pipe(file);
            file.on('finish', () => file.close(done));
        });

        // 连接阶段或长时间收不到数据：主动断开，避免整轮下载吊死
        request.setTimeout(timeoutMs, () => {
            request.destroy(new Error(`下载超时 (${timeoutMs}ms): ${url}`));
        });
        request.on('error', fail);
        file.on('error', fail);
    });
}

/**
 * 下载模式输出格式（不返回原图URL，只返回本地路径）
 * 输出为表格行形式：标题 | 尺寸 | 本地路径 | 来源页面
 */
function formatDownloadOutput(image, index, localPath) {
    const title = (image.img_title || '(无标题)').replace(/\|/g, '\\|');
    const size = `${image.img_width || '?'} x ${image.img_height || '?'}`;
    const path = (localPath || '(下载失败)').replace(/\|/g, '\\|');
    const source = (image.img_from_url || '(无)').replace(/\|/g, '\\|');

    return `| ${index} | ${title} | ${size} | \`${path}\` | ${source} |`;
}

/**
 * 原始URL输出格式（向后兼容）
 * 输出为表格行形式：序号 | 标题 | 尺寸 | 原图URL | 缩略图 | 来源页面
 */
function formatUrlResult(image, index) {
    const title = (image.img_title || '(无标题)').replace(/\|/g, '\\|');
    const size = `${image.img_width || '?'} x ${image.img_height || '?'}`;
    const oriUrl = (image.img_ori_url || '(无)').replace(/\|/g, '\\|');
    const thumbUrl = (image.img_thumb_url || '(无)').replace(/\|/g, '\\|');
    const source = (image.img_from_url || '(无)').replace(/\|/g, '\\|');

    return `| ${index} | ${title} | ${size} | ${oriUrl} | ${thumbUrl} | ${source} |`;
}

/**
 * 主处理函数
 * @param {string} query - 搜索关键词
 * @param {number} numResults - 返回结果数量
 * @param {string} store - 图片存储方式
 * @param {string|null} downloadDir - 下载目录（提供则下载到本地，否则输出URL）
 * @param {object} [options] - 透传给 searchImages 的选项（如 { stream: false }）
 */
async function main(query, numResults, store, downloadDir, options = {}) {
    const maxRetries = 3;
    let attempt = 0;
    let lastError = null;

    while (attempt < maxRetries) {
        try {
            console.error(`=== 图片搜索开始 (第${attempt + 1}次尝试) ===`);
            const images = await searchImages(query, numResults, store, options);

            if (downloadDir) {
                // === 下载模式（流式：逐张下载并立即输出） ===
                fs.mkdirSync(downloadDir, { recursive: true });
                console.error(`正在下载图片到: ${downloadDir}`);

                // 输出下载目录路径（方便 claw 提取用于后续清理）
                console.log(`<<<DOWNLOAD_DIR:${downloadDir}>>>`);

                // 输出表头
                console.log('| 序号 | 标题 | 尺寸 | 本地路径 | 来源页面 |');
                console.log('|:---|:---|:---|:---|:---|');

                for (let i = 0; i < images.length; i++) {
                    const img = images[i];
                    const ext = '.jpg';
                    const filename = `image_${String(i + 1).padStart(2, '0')}${ext}`;
                    const dest = path.join(downloadDir, filename);

                    let localPath = null;
                    if (img.img_ori_url) {
                        try {
                            await downloadFile(img.img_ori_url, dest);
                            localPath = dest;
                        } catch (err) {
                            console.error(`下载第${i + 1}张图片失败: ${err.message}`);
                        }
                    }

                    // 立即输出该图片的行信息
                    console.log(formatDownloadOutput(img, i + 1, localPath));
                }
                console.error(`\n图片搜索完成，关键词: "${query}"，共 ${images.length} 条结果`);
            } else {
                // === URL 输出模式（向后兼容） ===
                console.error(`图片搜索完成，关键词: "${query}"，共 ${images.length} 条结果\n`);

                // 输出表头
                console.log('| 序号 | 标题 | 尺寸 | 原图URL | 缩略图 | 来源页面 |');
                console.log('|:---|:---|:---|:---|:---|:---|');

                for (let i = 0; i < images.length; i++) {
                    console.log(formatUrlResult(images[i], i + 1));
                }
                console.error(`\n提示: 原图URL为OSMS预签名链接，可直接下载使用`);
            }
            return;
        } catch (error) {
            lastError = error;
            console.error(`图片搜索失败 (第${attempt + 1}次): ${error.message}`);

            // 流式场景：协议错误、上游错误帧、已开始返回数据后再失败，重试只会产生重复请求
            if (error && error.retryable === false) {
                console.error(`错误类型 ${error.code || 'fatal'}，不再重试`);
                break;
            }

            attempt++;
            if (attempt < maxRetries) {
                console.error('正在重试...');
            }
        }
    }
    console.error(`图片搜索失败: ${lastError ? lastError.message : '未知错误'}`);
    process.exit(1);
}

// 命令行接口
if (require.main === module) {
    const args = process.argv.slice(2);
    if (args.length < 1) {
        console.error('用法: node index.js <query> [num_results] [store] [--download <dir>] [--url] [--stream|--no-stream]');
        console.error('  query       - 搜索关键词（必填）');
        console.error('  num_results - 返回结果数量（默认5）');
        console.error('  store       - 存储方式（默认 osms）');
        console.error('  --download  - 下载模式，将图片保存到指定目录（可选，默认使用 /tmp/xiaoyi-image-search/{sn}）');
        console.error('  --url       - URL输出模式，返回原图链接（向后兼容）');
        console.error('  --stream    - 强制走流式接口（SSE）');
        console.error('  --no-stream - 强制走非流式接口（rest），用于排查问题');
        console.error('');
        console.error('示例:');
        console.error('  node index.js "黄山"                  # 默认下载模式，自动保存到 /tmp/xiaoyi-image-search/{sn}');
        console.error('  node index.js "黄山" 4                # 搜索4张，默认下载模式');
        console.error('  node index.js "黄山" --download /tmp  # 指定下载目录');
        console.error('  node index.js "黄山" --url            # URL输出模式（旧行为）');
        console.error('  node index.js "黄山" --no-stream      # 回退到 rest 接口');
        process.exit(1);
    }

    const query = args[0];
    let numResults = 3;
    let store = 'osms';
    let downloadDir = getDefaultDownloadDir(); // 默认启用下载模式
    let useUrlMode = false; // 是否使用URL模式
    let streamMode; // undefined = 跟随 STREAM_MODE 环境变量

    for (let i = 1; i < args.length; i++) {
        if (args[i] === '--download') {
            const nextArg = args[++i];
            if (nextArg && !nextArg.startsWith('--')) {
                downloadDir = nextArg;
            } else {
                // --download 后面没有目录参数，使用默认值，回退索引
                i--;
            }
        } else if (args[i] === '--url') {
            useUrlMode = true;
        } else if (args[i] === '--stream') {
            streamMode = true;
        } else if (args[i] === '--no-stream') {
            streamMode = false;
        } else if (/^\d+$/.test(args[i])) {
            numResults = parseInt(args[i], 10);
        } else {
            store = args[i];
        }
    }

    // 如果指定了 --url，则禁用下载模式
    if (useUrlMode) {
        downloadDir = null;
    }

    main(query, numResults, store, downloadDir, { stream: streamMode }).catch(error => {
        console.error(`处理失败: ${error.message}`);
        process.exit(1);
    });
}

module.exports = { main };
