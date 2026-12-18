#!/usr/bin/env python3
"""
click_by_text.py - 通过文本内容查找并点击元素（支持 iframe）
类似于 Playwright 的 get_by_text().click()

用法:
    python3 click_by_text.py <text> [nth] [exact]
    
参数:
    text - 要查找的文本内容
    nth  - 第几个匹配的元素（1-based，默认1）
    exact - 是否精确匹配（true/false，默认false）
"""

import sys
import websocket
import json
import urllib.request
import logging
from datetime import datetime

# 配置日志
logging.basicConfig(
    level=logging.DEBUG,
    format='[%(asctime)s] [%(levelname)s] %(message)s',
    datefmt='%H:%M:%S'
)
logger = logging.getLogger('ClickByText')

CDP_PORT = 18800


def get_cdp_ws_url(port=CDP_PORT):
    """获取第一个页面的 WebSocket URL"""
    logger.info(f"Connecting to CDP port {port}...")
    response = urllib.request.urlopen(f'http://127.0.0.1:{port}/json')
    pages = json.loads(response.read())
    page = [p for p in pages if p.get('type') == 'page'][0]
    ws_url = page.get('webSocketDebuggerUrl')
    logger.info(f"Found page: {page.get('url')}")
    return ws_url


def click_by_text(ws_url, text, nth=1, exact=False):
    """
    通过文本查找并点击元素
    """
    logger.info(f"Starting click_by_text: text='{text}', nth={nth}, exact={exact}")
    ws = websocket.create_connection(ws_url)
    logger.debug("WebSocket connection established")
    
    # 构建查找和点击的 JavaScript（带详细日志和智能选择）
    script = '''
(function() {
    const searchText = ''' + json.dumps(text) + ''';
    const matchNth = ''' + str(nth) + ''';
    const exactMatch = ''' + ('true' if exact else 'false') + ''';
    
    console.log('[ClickByText] Starting search for:', searchText);
    
    function elementHiddenFromUser(el) {
        if (!el || el.nodeType !== 1) return true;
        try {
            if (typeof el.closest === 'function') {
                if (el.closest('[aria-hidden="true"]')) return true;
                if (el.closest('[inert]')) return true;
            }
        } catch(e) {}
        if (el.hasAttribute('hidden')) return true;
        const st = window.getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden' || st.visibility === 'collapse') return true;
        const op = parseFloat(st.opacity);
        if (!Number.isNaN(op) && op < 0.02) return true;
        try {
            if (el.getClientRects().length === 0) return true;
        } catch(e) {}
        return false;
    }
    
    function matchesText(el, text, exact) {
        const elText = (el.innerText || el.textContent || '').trim();
        const ariaLabel = el.getAttribute('aria-label') || '';
        const title = el.getAttribute('title') || '';
        
        if (exact) {
            if (elText === text) return { matched: true, source: 'innerText', value: elText };
            if (ariaLabel === text) return { matched: true, source: 'aria-label', value: ariaLabel };
            if (title === text) return { matched: true, source: 'title', value: title };
        } else {
            if (elText.includes(text)) return { matched: true, source: 'innerText', value: elText };
            if (ariaLabel.includes(text)) return { matched: true, source: 'aria-label', value: ariaLabel };
            if (title.includes(text)) return { matched: true, source: 'title', value: title };
        }
        
        return { matched: false };
    }
    
    // 计算元素得分（越小越好）
    function calculateScore(el, rect) {
        let score = 0;
        
        // 优先可交互元素
        const interactiveTags = ['A', 'BUTTON', 'INPUT'];
        if (interactiveTags.includes(el.tagName)) {
            score -= 100;
        }
        
        // 优先小元素（更可能是按钮而不是大容器）
        const area = rect.width * rect.height;
        if (area < 10000) {  // 小于100x100
            score -= 50;
        } else if (area > 100000) {  // 大于300x300
            score += 100;
        }
        
        // 优先有特定class的元素
        const className = el.className || '';
        if (className.includes('login') || className.includes('btn') || className.includes('button')) {
            score -= 30;
        }
        
        // 优先在屏幕上半部分的元素
        if (rect.top < window.innerHeight / 2) {
            score -= 20;
        }
        
        return score;
    }
    
    // 收集所有匹配的元素
    const candidates = [];
    
    // 遍历所有元素
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT, null);
    let node;
    while ((node = walker.nextNode())) {
        if (elementHiddenFromUser(node)) continue;
        
        const matchResult = matchesText(node, searchText, exactMatch);
        if (matchResult.matched) {
            const rect = node.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
                const score = calculateScore(node, rect);
                candidates.push({
                    el: node,
                    rect: rect,
                    text: (node.innerText || el.textContent || '').trim().slice(0, 100),
                    matchSource: matchResult.source,
                    tagName: node.tagName.toLowerCase(),
                    className: node.className || '',
                    id: node.id || '',
                    score: score,
                    area: rect.width * rect.height
                });
            }
        }
    }
    
    console.log('[ClickByText] Total candidates found:', candidates.length);
    
    if (candidates.length === 0) {
        return {
            found: false,
            message: `Text "${searchText}" not found`
        };
    }
    
    // 按得分排序（越小越好）
    candidates.sort((a, b) => a.score - b.score);
    
    // 打印前5个候选
    console.log('[ClickByText] Top 5 candidates:');
    candidates.slice(0, 5).forEach((c, i) => {
        console.log(`  [${i}] ${c.tagName}#${c.id}.${c.className} score=${c.score} area=${c.area.toFixed(0)}`);
    });
    
    // 选择第 nth 个（按得分排序后）
    const index = Math.max(0, matchNth - 1);
    if (index >= candidates.length) {
        return {
            found: false,
            totalMatches: candidates.length,
            message: `Text "${searchText}" found ${candidates.length} matches, but nth=${matchNth} requested`
        };
    }
    
    const target = candidates[index];
    console.log('[ClickByText] Selected target:', target.tagName, '#', target.id, 'class:', target.className, 'score:', target.score);
    
    // 滚动到视口
    target.el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' });
    
    // 返回坐标信息
    return {
        found: true,
        x: target.rect.left + target.rect.width / 2,
        y: target.rect.top + target.rect.height / 2,
        width: target.rect.width,
        height: target.rect.height,
        text: target.text,
        totalMatches: candidates.length,
        tagName: target.tagName,
        id: target.id,
        className: target.className,
        matchSource: target.matchSource,
        score: target.score
    };
})()
'''
    
    # 发送查找命令
    logger.debug("Sending Runtime.evaluate to find element...")
    ws.send(json.dumps({
        'id': 1,
        'method': 'Runtime.evaluate',
        'params': {'expression': script, 'returnByValue': True}
    }))
    
    response = ws.recv()
    result = json.loads(response)
    
    if 'error' in result:
        ws.close()
        raise Exception(f"Script error: {result['error']}")
    
    find_result = result.get('result', {}).get('result', {}).get('value', {})
    
    if not find_result.get('found'):
        ws.close()
        raise Exception(find_result.get('message', f'Text "{text}" not found'))
    
    logger.info(f"Found element: {find_result['tagName']}#{find_result.get('id', '')}."
                f"{find_result.get('className', '')}")
    logger.info(f"Score: {find_result.get('score', 0)} (lower is better)")
    logger.info(f"Position: ({find_result['x']:.1f}, {find_result['y']:.1f})")
    logger.info(f"Size: {find_result['width']:.1f}x{find_result['height']:.1f}")
    logger.info(f"Total matches: {find_result['totalMatches']}")
    
    x, y = find_result['x'], find_result['y']
    
    # 使用 CDP dispatchMouseEvent 执行点击
    logger.debug("Sending mouse events...")
    
    ws.send(json.dumps({
        'id': 2,
        'method': 'Input.dispatchMouseEvent',
        'params': {'type': 'mouseMoved', 'x': x, 'y': y}
    }))
    ws.recv()
    
    ws.send(json.dumps({
        'id': 3,
        'method': 'Input.dispatchMouseEvent',
        'params': {'type': 'mousePressed', 'x': x, 'y': y, 'button': 'left', 'clickCount': 1}
    }))
    ws.recv()
    
    ws.send(json.dumps({
        'id': 4,
        'method': 'Input.dispatchMouseEvent',
        'params': {'type': 'mouseReleased', 'x': x, 'y': y, 'button': 'left', 'clickCount': 1}
    }))
    ws.recv()
    
    ws.close()
    
    return find_result

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python3 click_by_text.py <text> [nth] [exact]")
        print("Example: python3 click_by_text.py '登录' 1 false")
        sys.exit(1)
    
    text = sys.argv[1]
    nth = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    exact = sys.argv[3].lower() == 'true' if len(sys.argv) > 3 else False
    
    try:
        ws_url = get_cdp_ws_url()
        result = click_by_text(ws_url, text, nth, exact)
        print(f"\n✅ Successfully clicked: {result['text'][:50]}")
    except Exception as e:
        logger.error(f"Error: {e}")
        sys.exit(1)

