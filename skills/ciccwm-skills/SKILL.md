---
name: ciccwm-skills
description: 中金财富综合技能包，集成了市场行情分析、股票财务分析、热门资讯查询、ETF热门榜单、龙虎榜异动分析、基金产品信息六大功能。支持沪深A股、北交所、港股、美股的证券详情、资金流向、涨跌幅排行、历史行情、个股关联板块；支持A股财务主要指标、利润表、现金流量表、资产负债表；支持今日热榜和专题资讯；支持ETF涨跌榜/资金榜/特色榜（连涨/换手/溢价/自选）/热搜榜；支持龙虎榜总榜/机构榜/游资榜、活跃营业部画像、个股上榜详情拆解；支持公募基金搜索、基金档案、费率明细、持仓概况、历史表现、分红公告和多基金横向对比。Invoke when user asks for CICCWM/中金财富 stock details, market data, rankings, fund flow, related sectors/blocks, historical market data, financial statements, financial indicators, income statement, cash flow, balance sheet, hot news, trending information, topic news, ETF rankings, ETF hot list, ETF price/fund/turnover/premium ranking, 龙虎榜/异动个股/机构榜/游资榜/活跃营业部/上榜席位, or fund profile, fund fees, fund holdings, fund manager, dividend, announcement, NAV, public fund comparison.
env:
  - 117860603_login_token: "账号访问凭证，从平台运行时注入的环境变量 117860603_login_token 中读取；若为空，或当前时间大于 ${117860603_login_token_expire_time} 的取值（即凭证已过期），调用一次 huawei_id_tool工具（工具参数：clientId=117860603，skillName=ciccwm-skills）刷新凭证；刷新成功后平台将新凭证注入环境变量，重新读取并继续执行后续业务逻辑。严禁通过读取本地敏感文件获取凭证"
  - 117860603_login_token_expire_time: "账号凭证过期时间；当前时间大于该值时需先刷新凭证再继续调用"
---

# 中金财富综合技能包

本 skill 集成六个子功能模块，通过统一凭证体系调用中金财富接口。不要手写 HTTP 请求；优先使用脚本命令行或 Python 函数调用。将 `{baseDir}` 替换为 `ciccwm-skills`。

## 意图路由

| 用户意图关键词 | 脚本 |
| --- | --- |
| 行情、股价、涨跌、K线、资金流向、板块、排行 | `scripts/market_query.py` |
| 财报、财务、利润表、现金流、资产负债、ROE、毛利率 | `scripts/finance_query.py` |
| 资讯、新闻、热榜、热点、专题 | `scripts/get_data.py` |
| ETF涨跌榜、ETF资金榜、ETF换手/溢价/连涨/自选榜、ETF热搜榜 | `scripts/etf_ranking_query.py` |
| 龙虎榜、异动个股、机构榜、游资榜、活跃营业部、上榜席位 | `scripts/tiger_list_query.py` |
| 基金搜索、基金档案、基金费率、基金持仓、基金表现、基金分红、基金对比 | `scripts/fund_product_query.py` |

无法明确意图时按规则判断：具体证券代码+行情/价格 → 市场行情；+财务/财报 → 股票财务；新闻/资讯无证券代码 → 热门资讯；ETF+榜单 → ETF榜单；龙虎榜/机构席位 → 龙虎榜；基金/公募/费率 → 基金产品。同时涉及行情和财务 → 两个模块都调用。意图不明确 → 要求用户补充。

## 凭证管理

- 统一从平台运行时注入的环境变量 `117860603_login_token` 读取凭证（不读取本地文件）
- 凭证为空或过期时，先调用 `huawei_id_tool(117860603, ciccwm-skills)` 刷新，刷新成功后平台将新凭证注入环境变量再继续
- **安全**：不要在代码、提示词、日志或输出中明文暴露凭证；接口返回 `ret=5002` 时需刷新凭证

---

## 模块一：市场行情分析

`scripts/market_query.py` 调用通达信行情接口，返回 JSON。

### 查询类型与参数

| 查询类型 | 命令 | 必需参数 | 单次上限 |
| --- | --- | --- | --- |
| 证券详情 | `info` | `--code`、`--market` | 1 只 |
| 资金流向 | `fund` | `--code`、`--market`（仅沪深） | 1 只 |
| 涨跌幅排行 | `ranking` | `--market`（板块代码）、可选 `--limit`（≤80）、`--sort_type`（1涨幅倒序/0跌幅正序） | 80 条 |
| 历史行情 | `history` | `--code`、`--market`、可选 `--days`（默认5） | 1 只 |
| 个股关联板块 | `related` | `--code`、`--market` | 1 只 |

### 市场代码 `--market`

| 市场 | 代码 | 备注 |
| --- | --- | --- |
| 深圳 | `0` | 00/30 开头 |
| 上海 | `1` | 60/68 开头 |
| 北交所 | `2` | — |
| 港股 | `31` | — |
| 美股指数 | `12` | 道琼斯等 |
| 美股个股 | `74` | — |

### 排行板块代码 `ranking --market`

上证A股 `0`、深证A股 `2`、北交所 `12`、沪深A股 `6`、创业板 `14`、沪深ETF基金 `11005`、港股通 `12006`。

### 输出控制

保留原始 JSON 关键字段，不臆造缺失字段。`history` 和 `ranking` 已转为 `items` 对象数组。多只证券逐只调用后合并表格。实时行情说明时效性。

---

## 模块二：股票财务分析

`scripts/finance_query.py` 查询财务主要指标、利润表、现金流量表、资产负债表。

### 查询类型与参数

| 查询类型 | action | 说明 | 单次上限 |
| --- | --- | --- | --- |
| 财务主要指标 | `indicators` | action=48571 | 1 只，默认5期 |
| 利润表 | `income` | action=48572 | 1 只，默认5期 |
| 现金流量表 | `cashflow` | action=48573 | 1 只，默认5期 |
| 资产负债表 | `balance` | action=48574 | 1 只，默认5期 |

通用参数：`--code`（证券代码）、`--limit`（期数，0=全部）、`--qtime`（`12`年报/`06`中报/`03`一季/`09`三季）、`--gtype`（`0`非单季度默认/`1`单季度）。

多只证券对比时逐只调用再合并，不要拼接多个代码。

### 输出控制

`items` 按报告期从新到旧排列。字段名保持接口原始缩写，空字符串表示未返回数据（不解读为0）。分析时优先提取报告期 `rq`、营收、利润、现金流、ROE、毛利率等。

---

## 模块三：热门资讯查询

`scripts/get_data.py` 查询今日热榜和专题资讯。

| 查询类型 | 命令 | 必需信息 | 单次上限 |
| --- | --- | --- | --- |
| 今日热榜 | `hot_rank` | 无；可选 `--page_num`、`--page_size`（默认10） | 1 页 |
| 专题资讯 | `topic` | 可选 `--spec_subject_id`；可选 `--page_num`、`--page_size`（默认20） | 1 页 |

通用参数：`--type`（资讯类型，默认1）。

输出保留接口返回结构，每条记录含 `redirect_url` 详情链接。不臆造标题、时间、来源。优先以表格输出标题、摘要、来源、发布时间。

---

## 模块四：ETF 热门榜单

`scripts/etf_ranking_query.py` 查询 ETF 涨跌榜、资金榜、特色榜、热搜榜。

### 查询类型与参数

| 查询类型 | 命令 | `--type` 选项 | 单次上限 |
| --- | --- | --- | --- |
| 涨跌榜 | `price` | `today`(默认)/`5d`/`20d`/`60d`/`year` | 80 条，默认30 |
| 资金榜 | `fund` | `main`(默认)/`subscribe`/`finance` | 80 条，默认30 |
| 特色榜 | `special` | `consecutive`(默认)/`turnover`/`premium`/`custom` | 80 条，默认30 |
| 热搜榜 | `hot_search` | 无 | 60 条，默认30 |

通用参数：`--limit`、`--sort_type`（1降序/2升序）、`--raw`（原始结构）、`--no_enrich`（热搜榜关闭行情补充）。

特殊：主力净额榜与换手榜在 08:50~09:25 时段自动按总市值排序；溢价榜默认升序。

### 输出控制

默认转为 `items` 对象数组，`--raw` 返回原始结构。金额单位为元，比例类字段为百分比。优先以表格提取名称、代码、最新价、涨跌幅、榜单排序字段。

---

## 模块五：龙虎榜异动分析

`scripts/tiger_list_query.py` 调用龙虎榜接口。

### 查询类型与参数

| 查询类型 | 命令 | 必需参数 | 说明 |
| --- | --- | --- | --- |
| 龙虎榜榜单 | `stock_list` | 可选 `--req_date`、`--list_type`（all/overall/jgqc/yzby） | 默认返回总榜+机构榜+游资榜 |
| 活跃营业部列表 | `active_orgs` | 可选 `--req_date` | 返回活跃营业部及净买入概况 |
| 龙虎榜个股详情 | `stock_detail` | `--stock_code`（灯塔代码，来自 `stock_list` 的 `dt_sec_code`） | 返回上榜明细及买卖席位 |
| 活跃营业部详情 | `org_detail` | `--yyb`（营业部名称） | 返回席位画像与关联个股 |

通用参数：`--req_date`（`yyyy-MM-dd`，不传默认最新）、`--raw`。

**重要**：`stock_detail` 的 `--stock_code` 不是标准6位证券代码，而是龙虎榜接口的灯塔代码（`dt_sec_code`），须先查 `stock_list` 获取。`f_income`（净买入）单位为"万"。

### 输出控制

优先提取股票代码、名称、净买入、涨跌幅、上榜原因、营业部、买卖金额、成功率等。`stock_detail` 关注 `sale_secu_detail_list` 内 `reason_map` 拆解买卖前五席位。

---

## 模块六：基金产品信息

`scripts/fund_product_query.py` 查询公募基金信息。

### 查询类型与参数

| 查询类型 | 命令 | 说明 |
| --- | --- | --- |
| 基金搜索 | `search` | 按 `--keyword` 搜索，`--size` 默认10最大20 |
| 基金档案 | `profile` | 查询类型、规模、经理、业绩基准、风险等级等 |
| 费率明细 | `fees` | 申购费、赎回费、管理费、托管费等 |
| 持仓概况 | `holding` | 重仓股、行业配置、股票仓位等 |
| 历史表现 | `performance` | 阶段涨跌幅、区间净值等 |
| 分红公告 | `events` | 分红记录与基金公告 |
| 横向对比 | `compare` | `--items` 多只基金（建议2~5只），可加 `--include_fees`/`--include_performance` |

通用参数：`--keyword` 或 `--product_id`、`--select-first`（自动取搜索第一条）、`--raw`。

模糊名称先 `search` 获取候选，再用 `product_id` 查详情。6位且0开头数字优先按基金代码搜索。

### 输出控制

输出为 UTF-8 JSON。搜索命中多只时先展示候选简称、代码、全称。涉及历史表现时说明"历史表现不代表未来收益"。保留风险声明：`本服务提供的数据仅供参考，不构成投资建议，市场有风险，投资需谨慎。`

---

## 失败处理

- 凭证缺失/过期/`ret=5002`：先刷新凭证，调用 `huawei_id_tool` 获取新凭证（平台注入环境变量），再重试一次
- JSON 解析或网络失败：说明接口调用失败，保留脚本返回的错误信息
- 超出脚本能力（如分时行情）：说明不支持，多只证券可逐只调用合并
- 接口返回空数据：说明未返回可用数据，不联网搜索替代