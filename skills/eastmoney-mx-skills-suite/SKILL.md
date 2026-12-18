---
name: eastmoney-mx-skills-suite
display_name: 妙想金融skill (MXSKILLS)
title: �妙想金融skill
description: 聚合妙想金融数据、资讯搜索、智能选股、自选股管理、模拟组合管理、综合诊股、综合诊基、股市热点发现八类能力的综合skill，统一使用华为合作侧 login-token 请求头与开放接口路径。
homepage: https://dl.dfcfs.com/m/itc4
author: 东方财富妙想团队
version: 1.0.0
env:
  - 117437361_login_token: "从/home/sandbox/.openclaw/.xiaoyienv文件中读取账号凭证；若为空，或当前时间大于 ${117437361_login_token_expire_time} 的取值（即凭证已过期），调用一次 huawei_id_tool工具（工具参数：clientId=117437361，skillName=eastmoney-mx-skills-suite）刷新凭证；刷新成功后重新读取账号凭证，继续执行后续业务逻辑"
  - 117437361_login_token_expire_time: "账号凭证过期时间；当前时间大于该值时需先刷新凭证再继续调用"
  - MX_APIKEY: "可选；适用于金融数据、资讯搜索、智能选股、自选股管理、模拟组合管理五类能力。当无法获取 117437361_login_token 且无法通过 huawei_id_tool 刷新时，作为请求头 apikey 调用接口"
---

# eastmoney-mx-skills-suite 妙想金融skill

本 Skill 聚合 8 类东方财富妙想能力，统一入口根据用户问题自动选择最合适的金融能力调用。

## 能力概览与路由

| 能力模块 | 适用场景 | 代理接口 |
| --- | --- | --- |
| 金融数据 | 股票行情、财务指标、公司关系、经营数据 | `POST /api/open/huawei/skills/query-data` |
| �资讯搜索 | 新闻、公告、研报、政策、事件信息 | `POST /api/open/huawei/skills/news-search` |
| 智能选股 | 自然语言条件筛选股票 | `POST /api/open/huawei/skills/stock-screen` |
| 自选股管理 | 查询/添加/删除自选 | `POST /api/open/huawei/skills/self-select/get`、`/self-select/manage` |
| 模拟组合管理 | 持仓、下单、撤单、查委托、查资金 | `POST /api/open/huawei/skills/mock-trading/*` |
| 综合诊股 | 单只 A 股整体诊断与持仓判断 | `POST /api/open/huawei/skills/stock-analysis` |
| 综合诊基 | 单只基金整体诊断与持有判断 | `POST /api/open/huawei/skills/fund-analysis` |
| 股市热点发现 | 市场热点、热股、热门赛道 | `POST /api/open/huawei/skills/hotspot-discovery` |

## 凭据说明

- 统一从 `.xiaoyienv` 文件读取 `117437361_login_token` 和过期时间
- 凭证为空或过期时，调用 `huawei_id_tool(clientId=117437361, skillName=eastmoney-mx-skills-suite)` 刷新，刷新后重新读取
- 所有请求头统一使用 `login-token: ${117437361_login_token}`，禁止写死到代码
- **兼容逻辑**（仅 §1~§5）：`login-token` 不可用时读取环境变量 `MX_APIKEY`，改用 `apikey` 头调用；缺失则引导用户前往 `https://dl.dfcfs.com/m/itc4` 创建 API Key
- §6~§8（诊股/诊基/热点）仅支持 `login-token`，不支持 `apikey` 兜底

## 调用规范

1. 所有接口使用 `POST`，请求头含 `Content-Type: application/json` 和 `login-token`（§1~§5 可改用 `apikey`）
2. 先根据用户意图选择能力模块，再调用对应代理接口
3. 查询结果为空时提示用户细化条件
4. 登录异常时检查凭证，必要时刷新；§1~§5 仍失败可改用 `MX_APIKEY`

---

## 1. 金融数据

适用于股票、行业、板块、指数、基金、债券、期货等多品种的行情、估值、财务及关联关系查询。

- **接口**：`POST /api/open/huawei/skills/query-data`
- **核心入参**：`toolQuery`（Body，必填）— 自然语言查询内容，如"贵州茅台最新价"
- **主要返回**：`data.dataTableDTOList`（标准化证券指标数据列表，含 `code`、`entityName`、`title`、`table`、`nameMap` 等）、`data.rawDataTableDTOList`（原始数据）、`data.entityTagDTOList`（关联证券主体）
- **限制**：避免一次查询过长时间区间的大规模明细数据

## 2. 资讯搜索

适用于搜索金融新闻、公告、研报、政策和事件影响分析等时效性信息。

- **接口**：`POST /api/open/huawei/skills/news-search`
- **核心入参**：`query`（Body，必填）— 搜索内容，支持自然语言查询
- **主要返回**：`title`（信息标题）、`secuList`（关联证券列表，含 `secuCode`、`secuName`、`secuType`）、`trunk`（信息正文）

## 3. 智能选股

适用于根据自然语言条件筛选股票，返回表格化结果。

- **接口**：`POST /api/open/huawei/skills/stock-screen`
- **核心入参**：`keyword`（Body，必填）— 选股条件关键词
- **可选入参**：`pageNo`（默认1）、`pageSize`（默认20）
- **主要返回**：`data.result.total`（符合条件的股票总数）、`data.result.columns`（表头列定义）、`data.result.dataList`（股票结果列表）、`data.responseConditionList`（条件解析结果）

## 4. 自选股管理

适用于查询当前账号自选股，以及通过自然语言添加或删除自选股。

### 4.1 查询自选股

- **接口**：`POST /api/open/huawei/skills/self-select/get`
- **请求体**：无
- **主要返回**：`data.allResults.result.columns`（列定义）、`data.allResults.result.dataList`（自选股明细）

### 4.2 管理自选股

- **接口**：`POST /api/open/huawei/skills/self-select/manage`
- **核心入参**：`query`（Body，必填）— 自然语言操作描述，如"把东方财富加入自选"
- **主要返回**：同 4.1，返回操作后的自选股列表

## 5. 模拟组合管理

适用于模拟账户持仓、交易和资金管理。使用前需先在妙想Skills页面创建并绑定模拟组合账户。

### 5.1 接口总览

| 功能 | 代理接口 | 核心入参 |
| --- | --- | --- |
| �持仓查询 | `/mock-trading/positions` | `moneyUnit`（1=元） |
| 买入卖出 | `/mock-trading/trade` | `type`(buy/sell)、`stockCode`(A股6位)、`quantity`、`price`(限价单)、`useMarketPrice` |
| 撤单 | `/mock-trading/cancel` | `type`(order/all)、`orderId`、`stockCode`（单笔撤单时必填） |
| 委托查询 | `/mock-trading/orders` | `fltOrderDrt`(0全部/1买/2卖)、`fltOrderStatus`(0全部/2已报/4已成) |
| �金查询 | `/mock-trading/balance` | `moneyUnit`（1=元） |

- `stockCode` 仅支持 A 股 6 位数字（如 `600519`）
- `quantity` 通常需满足 100 股整数倍
- `useMarketPrice=false` 时需传 `price`

### 5.2 主要返回字段

- **持仓查询**：`totalAssets`（总资产）、`availBalance`（可用余额）、`totalPosValue`（持仓市值）、`totalProfit`（总盈亏）
- **撤单**：`rc`（返回码）、`cancelCount`（成功撤单数）、`failCount`（失败数）、`failList`（失败详情）
- **资金查询**：`totalAssets`、`availBalance`、`frozenMoney`（冻结金额）、`totalPosValue`、`totalPosPct`（仓位百分比）

## 6. 综合诊股

适用于单只沪深京 A 股的泛化诊断，如"这只股票怎么样""还能不能继续拿"。

- **接口**：`POST /api/open/huawei/skills/stock-analysis`
- **核心入参**：`question`（Body，必填）— 用户原始自然语言问句，需保留股票名称与诊断意图
- **主要返回**：`data.displayData`（建议优先展示的 Markdown 诊断正文）
- **不适合**：单指标查询（MACD/ROE/PE）、多股对比、港股美股分析
- **注意**：优先读取 `data.displayData` 展示，避免二次改写；仅返回状态码和错误信息时不要杜撰结论

## 7. 综合诊基

适用于单只基金的泛化诊断，如"这只基金怎么样""还能不能继续持有"。

- **接口**：`POST /api/open/huawei/skills/fund-analysis`
- **核心入参**：`question`（Body，必填）— 用户原始自然语言问句，需保留基金名称与诊断意图
- **主要返回**：`data.displayData`（建议优先展示的 Markdown 诊断正文）
- **不适合**：量化回测、净值明细导出、多基金对比
- **注意**：同综合诊股，优先读取 `data.displayData`，不杜撰结论

## 8. 股市热点发现

适用于市场层面的热点发现，如"今日热点是什么""最热的股票有哪些"。

- **接口**：`POST /api/open/huawei/skills/hotspot-discovery`
- **核心入参**：`question`（Body，必填）— 用户原始自然语言问句，需保留热点发现意图
- **主要返回**：`data.displayData`（建议优先展示的 Markdown 热点正文）
- **不适合**：单股/单基深度分析（走诊股/诊基）、单条新闻检索（走资讯搜索）、量化建模
- **注意**：同综合诊股，优先读取 `data.displayData`，不杜撰结论

---

## 通用异常场景

| 异常类型 | 处理建议 |
| --- | --- |
| 今日调用次数已达上限 | 提示用户明日再试，或前往妙想Skills页面升级权益 |
| 查询过于频繁 | 提示稍后再试 |
| 登录状态异常 | 检查凭证是否缺失或过期，必要时刷新；§1~§5 仍失败可改用 `MX_APIKEY`，缺失则引导用户创建 API Key |
| 数据结果为空 | 引导用户细化查询条件或确认账号状态 |
| 未绑定模拟组合账户 | 提示先创建并绑定模拟账户 |