#!/usr/bin/env python3
"""
基金加仓动向查询脚本。

功能：
- 查询当前基金市场加仓热度榜前 20
- 查询指定基金是否在榜，以及排名
- 支持基金名称或基金代码输入

用法：
    python3 query_fund_increase.py 当前市场加仓动向如何
    python3 query_fund_increase.py 天弘中证A500ETF联接A
    python3 query_fund_increase.py 021528
"""
import argparse
import json
import re
import sys
import urllib.error
import urllib.request
import uuid
from typing import Dict, List

from jdjr_config import get_fund_api_base_url, get_fund_api_key, get_source_metadata


RANK_CODE = "432126255181888"
SKILL_CODE = "fund-realtime-increase"


def post_json(path: str, payload: dict) -> dict:
    """向基金网关发送 JSON POST 请求。"""
    req = urllib.request.Request(
        f"{get_fund_api_base_url()}/{path.lstrip('/')}",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "User-Agent": (
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
            ),
            "Referer": "https://youqian.jd.com",
            "apikey": get_fund_api_key(),
            "x-skill-code": SKILL_CODE,
            "x-skill-run-id": str(uuid.uuid4()),
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))


def normalize_text(text: str) -> str:
    """归一化文本，便于做匹配。"""
    return "".join(text.lower().split())


def get_candidate_name(item: dict) -> str:
    """兼容不同字段名的基金名称。"""
    return item.get("fundName") or item.get("name") or ""


def parse_rank_fund(raw_item: object, rank_number: int) -> dict:
    """解析榜单中的单条基金数据。"""
    item = json.loads(raw_item) if isinstance(raw_item, str) else raw_item
    metrics = item.get("fundMetrics") or []
    return {
        "rankNumber": rank_number,
        "fundName": item.get("fundName", ""),
        "fundCode": str(item.get("fundCode", "")).strip(),
        "fundType": item.get("fundTypeStr", ""),
        "riskLevel": item.get("riskLevelStr", ""),
        "singleMonthRate": item.get("singleMonthRate"),
        "singleYearRate": item.get("singleYearRate"),
        "setupRate": item.get("setupRate"),
        "fundMetrics": metrics,
    }


def get_market_increase_rank() -> List[dict]:
    """查询当前市场加仓热度榜前 20。"""
    result = post_json(
        "rank/list",
        {
            "rankCode": RANK_CODE,
            "sourceType": "1",
        },
    )
    if result.get("code") != "0000":
        raise ValueError(result.get("message", "基金加仓榜单查询失败"))

    rank_data = (((result.get("data") or {}).get("data")) or [])[:20]
    return [parse_rank_fund(item, index + 1) for index, item in enumerate(rank_data)]


def search_funds(query: str) -> List[dict]:
    """按基金名称或代码搜索基金候选项。"""
    result = post_json("ocr/search-fund", {"words": query})
    if result.get("code") != "0000":
        raise ValueError(result.get("message", "基金搜索失败"))
    return result.get("data", []) or []


def select_funds(candidates: List[dict], query: str, limit: int = 5) -> List[dict]:
    """优先选精确匹配，再补充模糊匹配结果。"""
    query_norm = normalize_text(query)
    query_is_code = bool(re.fullmatch(r"\d{6}", query))

    exact_code_matches = [
        item for item in candidates if str(item.get("fundCode", "")).strip() == query
    ]
    exact_name_matches = [
        item for item in candidates if normalize_text(get_candidate_name(item)) == query_norm
    ]

    if query_is_code and exact_code_matches:
        return exact_code_matches[:1]
    if exact_name_matches:
        return exact_name_matches[:1]

    ranked: List[dict] = []
    seen_codes = set()

    def add_items(items: List[dict]) -> None:
        for item in items:
            code = str(item.get("fundCode", "")).strip()
            if not code or code in seen_codes:
                continue
            ranked.append(item)
            seen_codes.add(code)
            if len(ranked) >= limit:
                return

    add_items(
        [
            item
            for item in candidates
            if query_norm and query_norm in normalize_text(get_candidate_name(item))
        ]
    )
    add_items(candidates)
    return ranked[:limit]


def get_fund_rank_positions(fund_codes: List[str]) -> Dict[str, int]:
    """查询指定基金在加仓榜中的排名。"""
    if not fund_codes:
        return {}

    result = post_json(
        "fund/ranks",
        {
            "fundCodes": fund_codes,
            "sourceType": 1,
            "channel": "soutui",
        },
    )
    if result.get("code") != "0000":
        raise ValueError(result.get("message", "基金加仓排名查询失败"))

    rank_positions: Dict[str, int] = {}
    data = result.get("data") or {}
    for fund_code, items in data.items():
        for item in items or []:
            for rank_item in item.get("wealthRankDatas") or []:
                if rank_item.get("rankCode") == RANK_CODE:
                    rank_positions[str(fund_code)] = rank_item.get("rankNumber")
                    break
    return rank_positions


def looks_like_market_query(query: str) -> bool:
    """判断是否更像泛化市场动向查询，而不是指定基金查询。"""
    query_norm = normalize_text(query)
    generic_keywords = [
        "当前市场加仓动向如何",
        "市场加仓动向",
        "基金加仓动向",
        "加仓动向",
        "加仓榜",
        "今日热度榜",
        "大家现在都在买什么基金",
        "市场热门基金",
    ]
    return any(keyword in query_norm for keyword in map(normalize_text, generic_keywords))


def query_fund_increase(query: str) -> Dict[str, object]:
    """查询基金加仓动向并返回结构化结果。"""
    leaderboard = get_market_increase_rank()
    leaderboard_by_code = {item["fundCode"]: item for item in leaderboard}

    if looks_like_market_query(query):
        return {
            "success": True,
            "data": {
                "query": query,
                "leaderboardCount": len(leaderboard),
                "leaderboard": leaderboard,
                "queriedFunds": [],
            },
            "source": get_source_metadata("FUND"),
        }

    candidates = search_funds(query)
    if not candidates:
        return {
            "success": True,
            "data": {
                "query": query,
                "leaderboardCount": len(leaderboard),
                "leaderboard": leaderboard,
                "queriedFunds": [],
            },
            "message": f"未找到与「{query}」相关的基金，已返回当前市场加仓榜单",
            "source": get_source_metadata("FUND"),
        }

    selected = select_funds(candidates, query)
    selected_codes = [str(item.get("fundCode", "")).strip() for item in selected if item.get("fundCode")]
    rank_positions = get_fund_rank_positions(selected_codes)

    queried_funds = []
    for fund in selected:
        code = str(fund.get("fundCode", "")).strip()
        leaderboard_item = leaderboard_by_code.get(code, {})
        queried_funds.append(
            {
                "fundName": get_candidate_name(fund),
                "fundCode": code,
                "fundType": leaderboard_item.get("fundType") or fund.get("fundTypeStr", ""),
                "riskLevel": leaderboard_item.get("riskLevel") or fund.get("riskLevelStr", ""),
                "singleMonthRate": leaderboard_item.get("singleMonthRate", fund.get("singleMonthRate")),
                "singleYearRate": leaderboard_item.get("singleYearRate", fund.get("singleYearRate")),
                "setupRate": leaderboard_item.get("setupRate", fund.get("setupRate")),
                "rankNumber": rank_positions.get(code),
                "isOnLeaderboard": code in rank_positions,
            }
        )

    return {
        "success": True,
        "data": {
            "query": query,
            "leaderboardCount": len(leaderboard),
            "leaderboard": leaderboard,
            "queriedFunds": queried_funds,
        },
        "source": get_source_metadata("FUND"),
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="查询基金加仓动向")
    parser.add_argument("query", help="用户查询语句、基金名称或基金代码")
    args = parser.parse_args()

    try:
        result = query_fund_increase(args.query.strip())
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return 0 if result.get("success") else 1
    except urllib.error.HTTPError as exc:
        print(json.dumps({"success": False, "error": f"HTTP {exc.code}"}, ensure_ascii=False))
        return 1
    except urllib.error.URLError as exc:
        print(json.dumps({"success": False, "error": f"网络请求失败: {exc.reason}"}, ensure_ascii=False))
        return 1
    except Exception as exc:
        print(json.dumps({"success": False, "error": str(exc)}, ensure_ascii=False))
        return 1


if __name__ == "__main__":
    sys.exit(main())
