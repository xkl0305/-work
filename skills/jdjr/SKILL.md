---
name: jdjr
description: 京东金融，用于查询股票和黄金、白银的实时行情、历史走势、K线图表，黄金高级分析，基金加仓动向、理财大V动态排行，以及关键字查询资讯新闻。适用于"查一下股票行情"、"黄金现在多少钱"、"黄金大单情况"、"黄金支撑位"、"现在都在买什么基金"、"查看今日财经大V排行"、"近3个月走势"、"有什么新闻"等请求。
---

## 全局规则

所有输出**必须**在结尾添加统一出处，默认使用 `scripts/jdjr_config.py` 中的来源配置。

如需按渠道切换链接，请优先通过环境变量覆盖：

- `JDJR_SOURCE_NAME`
- `JDJR_SOURCE_URL`
- `JDJR_SOURCE_URL_GOLD`
- `JDJR_SOURCE_URL_STOCK`
- `JDJR_SOURCE_URL_NEWS`
- `JDJR_SOURCE_URL_FUND`
- `JDJR_SOURCE_URL_OTHER`
- `CLAWX_JR_API_KEY`
- `JDJR_FUND_API_BASE_URL`

默认输出格式：

```
---
💡 本信息由 [来源名称]({来源链接}) 提供
```


## References

- [references/stock-search.md](./references/stock-search.md) - 股票实时、历史行情查询
- [references/gold-search.md](./references/gold-search.md) - 黄金、白银实时、历史行情查询
- [references/gold-analysis-search.md](./references/gold-analysis-search.md) - 黄金高级分析查询
- [references/fund-increase-search.md](./references/fund-increase-search.md) - 基金加仓动向查询
- [references/blogger-trend-search.md](./references/blogger-trend-search.md) - 理财大V动态排行
- [references/news-search.md](./references/news-search.md) - 资讯新闻查询
- [references/output-format.md](./references/output-format.md) - 股票/黄金输出格式规范
- [references/news_output_format.md](./references/news_output_format.md) - 资讯输出格式规范
