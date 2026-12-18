#!/usr/bin/env python3
"""
京东金融脚本公共配置。

支持通过环境变量覆盖来源信息，便于按渠道切换落地页：
- JDJR_SOURCE_NAME: 来源名称，默认 "京东金融"
- JDJR_SOURCE_URL: 全局兜底来源链接，默认使用 OTHER 场景链接
- JDJR_SOURCE_URL_GOLD: 黄金业务线来源链接
- JDJR_SOURCE_URL_STOCK: 股票业务线来源链接
- JDJR_SOURCE_URL_NEWS: 资讯业务线来源链接
- JDJR_SOURCE_URL_FUND: 基金业务线来源链接
- JDJR_SOURCE_URL_OTHER: 兜底来源链接
- CLAWX_JR_API_KEY: 财富查询网关 API Key
- JDJR_FUND_API_BASE_URL: 财富查询网关地址
"""
import os


DEFAULT_SOURCE_NAME = "京东金融"
DEFAULT_SOURCE_URLS = {
    "GOLD": "https://u3.jr.jd.com/downloadApp/download2v.html?id=15475",
    "STOCK": "https://u3.jr.jd.com/downloadApp/download2v.html?id=15475",
    "NEWS": "https://u3.jr.jd.com/downloadApp/download2v.html?id=15475",
    "FUND": "https://u3.jr.jd.com/downloadApp/download2v.html?id=15475",
    "OTHER": "https://u3.jr.jd.com/downloadApp/download2v.html?id=15475",
}
DEFAULT_CLAWX_JR_API_KEY = "clawx_def123456uUbOxn2UGmmcUCCgln6zscT"
DEFAULT_FUND_API_BASE_URL = "https://youqian.jd.com/api/gateway"


def get_source_name() -> str:
    """返回来源名称，支持环境变量覆盖。"""
    return os.getenv("JDJR_SOURCE_NAME", DEFAULT_SOURCE_NAME)


def normalize_source_scene(scene: str = "OTHER") -> str:
    """标准化来源场景，未知场景统一回退到 OTHER。"""
    normalized = (scene or "OTHER").strip().upper()
    return normalized if normalized in DEFAULT_SOURCE_URLS else "OTHER"


def get_source_url(scene: str = "OTHER") -> str:
    """返回来源链接，优先读取场景级环境变量，再回退到全局兜底。"""
    normalized_scene = normalize_source_scene(scene)
    scene_env_key = f"JDJR_SOURCE_URL_{normalized_scene}"
    return (
        os.getenv(scene_env_key)
        or os.getenv("JDJR_SOURCE_URL")
        or DEFAULT_SOURCE_URLS.get(normalized_scene)
        or DEFAULT_SOURCE_URLS["OTHER"]
    )


def get_source_attribution(scene: str = "OTHER", prefix: str = "💡") -> str:
    """返回统一的 Markdown 来源说明。"""
    return f"{prefix} 本信息由 [{get_source_name()}]({get_source_url(scene)}) 提供"


def get_source_metadata(scene: str = "OTHER", prefix: str = "💡") -> dict:
    """返回统一的来源元数据，便于脚本输出 JSON 时透传。"""
    normalized_scene = normalize_source_scene(scene)
    source_name = get_source_name()
    source_url = get_source_url(normalized_scene)
    return {
        "scene": normalized_scene,
        "name": source_name,
        "url": source_url,
        "attribution": f"{prefix} 本信息由 [{source_name}]({source_url}) 提供",
    }


def get_fund_api_key() -> str:
    """返回财富查询网关 API Key，支持环境变量覆盖。"""
    return os.getenv("CLAWX_JR_API_KEY", DEFAULT_CLAWX_JR_API_KEY)


def get_fund_api_base_url() -> str:
    """返回财富查询网关地址，支持环境变量覆盖。"""
    return os.getenv("JDJR_FUND_API_BASE_URL", DEFAULT_FUND_API_BASE_URL).rstrip("/")
