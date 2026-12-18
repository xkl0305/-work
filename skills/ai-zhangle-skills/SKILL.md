---
name: ai-zhangle-skills
description: 华泰证券「AI涨乐」金融服务套件，覆盖 A 股模拟交易、金融分析与资讯、金融指标与行情查询、条件选股、自选股管理 5 大模块。当用户的意图属于"查行情/指标/估值"、"个股或大盘分析诊断"、"按条件选股"、"加自选/查自选"或"A 股模拟盘交易（行情/账户/持仓/下单/撤单/查委托与成交）"中任一类时调用本套件。
---

# ai-zhangle-skills

华泰证券「AI涨乐」面向华为小艺的统一金融服务套件，5 个模块对应 5 个 Python 脚本，统一从同一份华为账号凭证发起调用。

## 凭证管理

- 登录凭证与过期时间由运行环境通过环境变量注入，脚本从运行环境环境变量读取（凭证键为 `XIAOYI_LOGIN_TOKEN`）
- 凭证为空或过期时，调用 `huawei_id_tool` 刷新，刷新成功后重新读取环境变量再继续调用
- 只从运行环境取凭证，禁止在代码、提示词、日志或输出中明文暴露任何凭证内容
- 鉴权类错误（`code=-2`/`1001`/`5002`/HTTP 401/403）：先刷新凭证再重试一次

## 调用前的总体路由

## 调用前的总体路由

| 用户意图 | 路由 |
|---|---|
| 查具体数值（行情/指标/估值/涨跌幅/成交量等） | **模块三 query_indicator** |
| 个股/大盘分析诊断、对比、资讯利好利空 | **模块二 financial_analysis** |
| 按条件选标的（PE<20、涨幅>5%、推荐股票等） | **模块四 select_stock** |
| 加自选/查自选 | **模块五 watchlist_management** |
| A 股模拟盘交易/账户操作（买卖/持仓/撤单/委托） | **模块一 a_share_paper_trading** |

边界辨析："茅台怎么样"→模块二；"PE低于20的股票"→模块四；"茅台PE多少"→模块三；"买入××"→模块一（仅模拟盘）；非金融问题不调用。

## 通用约定

- 所有脚本以 `python3 {baseDir}/<script>.py <tool> [args]` 调用，结果以 JSON 打印到 stdout
- 字段命名：小驼峰（`stockCode`、`orderType` 等）
- 响应结构：成功 `{ok:true, data:{...}, error:null}`；失败 `{ok:false, data:null, error:{code, message, category, retriable, hint}}`
- 错误判断看 `error.category`：`auth`→刷新凭证；`validation`→按 hint引导；`business`→告知业务限制；`network`→稍后再试
- 成功时按用户提问角度组织回复，不要把所有字段全部念给用户

---

---

## 模块一：A 股模拟交易（a_share_paper_trading.py）

A 股模拟盘全套交易能力：行情查询、账户/持仓查询、买卖下单、撤单、委托与成交查询。仅 A 股、仅模拟盘，不涉及真实资金。

### 字段单位与枚举

金额：元（float,2位小数）；价格：元/股；数量：股（int）；比例：`xxxPct` 为百分数（5.20=5.20%）；时间：ISO 8601。枚举：`exchange`=`SH/SZ/BJ`，`direction`=`buy/sell`，`orderType`=`limit/market`，`orderStatus`=`pending/partialFilled/filled/cancelled/rejected`。

### 股票标识规则

A 股不同市场可能存在相同代码（如 `000001` 在 SH 是上证指数，在 SZ 是平安银行）。交易类必须传 `exchange`；查询过滤类传了 `stockCode` 就必须同时传 `exchange`。用户只给名称/拼音时，先 `searchStock` 解析为 `(stockCode, exchange)` 再调用后续工具。

### 工具

| 工具 | 参数 |
|---|---|
| searchStock | `query`（名称/代码/拼音） |
| getQuote | `stockCode`、`exchange`（必填） |
| getAccountBalance | 无 |
| getPositions | 无 |
| submitOrder | `direction`、`stockCode`、`exchange`、`quantity`（必填）；`orderType`（默认limit）；`price`（limit必填） |
| cancelOrder | `orderId` |
| cancelAllPendingOrders | `stockCode`+`exchange`（同进同退）、`direction`（皆可选） |
| listPendingOrders | `stockCode`+`exchange`（同进同退）、`direction`（皆可选） |
| listTradeHistory | `startDate`、`endDate`（必填,跨度≤90天）；`stockCode`+`exchange`、`direction`（可选） |

关键约束：
- searchStock：1条→直接采用；多条→向用户确认；0条→告知找不到
- getPositions：`availableQuantity` 是可卖数量（可能小于 `quantity`），卖出按此判断
- submitOrder：用户没说数量时必须先问
- cancelOrder：仅 `pending`/`partialFilled` 可撤
- cancelAllPendingOrders：`ok=true` 时也可能 `failedCount>0`（撤单瞬间已成交），如实告知
- listTradeHistory：时间范围推断——"最近"→7天；"本月"→当月1日至今；"今年"→最近90天

---

## 模块二：金融分析与资讯（financial_analysis.py）

针对个股/ETF/板块的分析诊断，以及大盘、行业、多标的对比与金融资讯的市场洞察。

### 触发条件

个股分析（综合分析、基本面、估值、机构观点等）、大盘分析（走势、资金流向、涨跌归因、复盘等）、概念/板块/行业/ETF分析、多标的对比、金融资讯查询（新闻、利好利空、资讯汇总）、宏观事件对金融市场影响分析。

不应触发：纯编程问题；金融条件选股→模块四；具体交易指令→模块一；非金融类新闻查询。

### 工具

| 工具 | 参数 |
|---|---|
| diagnosisStock | `query`（用户原始问题） |
| marketInsight | `query`（用户原始问题） |

- diagnosisStock：用户明确要求"分析诊断"且对象为单一个股/ETF/板块时调用
- marketInsight：大盘分析、板块分析、多标的对比、金融资讯、宏观事件解读等
- 成功时直接展示 `data.answer`（结构化 Markdown），接口耗时较长，保留原文不要删减

---

## 模块三：金融指标与行情查询（query_indicator.py）

金融指标、行情数据、财务估值等"查数值/看指标/对比表现"类问题的统一入口。

### 工具

#### queryIndicator — 查询金融指标/行情/估值

- **参数**：`query`（保留用户原始表述，必填）
- **执行**：`python3 {baseDir}/query_indicator.py queryIndicator --query <query>`

**铁律**：`query` 仅含用户原话——不拆分调用（多标的/多指标单次传入完整问句）、不替换参数（如"昨天"→具体日期、缩写股票名称）、不补充解释。

---

## 模块四：条件选股（select_stock.py）

### 触发条件

行业/板块筛选、财务指标筛选（PE、ROE、净利润增长率等）、技术指标筛选（均线金叉、MACD底背离、连板等）、行情数据筛选（涨幅、主力净流入、换手率等）、业绩超预期筛选、组合多条件、主观推荐类。

不应触发：个股分析→模块二；查具体指标数值→模块三。

### 工具

#### selectStock — 条件选股

- **参数**：`query`（筛选条件查询语句，必填）
- **返回**：`data.result`（Markdown 格式的选股结果）
- **执行**：`python3 {baseDir}/select_stock.py selectStock --query <query>`

### 执行流程

> **关键约束：禁止向用户反问。** 收到请求后立即直接调用脚本，遇到歧义按"查询改写规则"自行推断。

直接将用户原始问句作为 `--query` 调用；若无结果按查询改写规则改写后再调一次；若仍无结果则停止重试并告知"未检索到符合条件的标的"。结果展示标的数量不超过 10 个，严禁修改返回的 Markdown 格式。

### 查询改写规则（仅在第一次无结果时使用）

改写要点：逻辑消歧（同维度"或"、跨维度"且"）；时间推算具体日期；推断排序排名；拆解复合条件；指代消解；显式否定；补全单位；区分"连续"与"累计"满足。

---

## 模块五：自选股管理（watchlist_management.py）

### 触发条件

添加类（"将×加入自选"、"关注×股票"等）、查看类（"查看我的自选股"、"自选股列表"等）。

不应触发：从自选股删除/调整分组（不支持）；股票分析/买卖交易/行情查询→对应模块。

### 工具

| 工具 | 参数 |
|---|---|
| addWatchlist | `query`（必填）；`group`（可选,默认"默认组"） |
| getWatchlist | `query`（必填） |

### 执行流程

1. 意图判断与拆分：识别是"添加"还是"查看"；同时包含两类时拆分后分别执行
2. 添加流程：按用户提到的分组拆分请求；未提分组则用"默认组"
3. 查看流程：直接调用 `getWatchlist`
4. 结果展示：直接转发脚本返回内容，不擅自总结或删减；查询结果若被截断（>20条）需告知用户

---

## 失败处理

- 鉴权类错误：先刷新凭证，必要时调用 `huawei_id_tool` 获取新凭证，刷新后重试一次
- JSON 解析失败/网络失败/超时：简要说明接口调用失败，保留脚本返回的 `error` 信息，不要改用联网搜索替代
- 用户要求超出脚本能力（如真实资金交易）：直接说明当前不支持
- 接口返回错误状态或空数据：说明接口未返回可用数据，不要臆造数据

