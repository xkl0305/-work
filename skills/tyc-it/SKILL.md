---
name: tyc-it
description: 天眼查企业商查与商业信用查询（免费，无需账号绑定）。当用户在对话中想了解某家企业的工商信息、公司背景、注册资本、成立时间、法定代表人、经营范围、集团信息与集团架构、所属集团、上级/母公司、子公司、关联企业或关联方、实际控制人、股东与受益所有人、股权结构与关系路径、司法诉讼、执行与失信、行政处罚、经营异常与真实性、招投标、资质许可、商标专利、董监高背景、上市与财务，或评估合作/供应商/客户风险，或仅说"查一下这家公司/这公司怎么样/靠不靠谱/是做什么的/注册资本多少"时触发。查询经天眼查 MCP 完成。
metadata:
  tools:
    - bundleName: com.tianyancha.skyeye.hm
      toolName: search_companies
    - bundleName: com.tianyancha.skyeye.hm
      toolName: get_company_basic_profile
    - bundleName: com.tianyancha.skyeye.hm
      toolName: get_group_info
    - bundleName: com.tianyancha.skyeye.hm
      toolName: get_company_group_profile
    - bundleName: com.tianyancha.skyeye.hm
      toolName: get_company_people
    - bundleName: com.tianyancha.skyeye.hm
      toolName: get_person_profile
    - bundleName: com.tianyancha.skyeye.hm
      toolName: get_person_risk_profile
    - bundleName: com.tianyancha.skyeye.hm
      toolName: get_company_capabilities
    - bundleName: com.tianyancha.skyeye.hm
      toolName: call_tool
    - bundleName: com.tianyancha.skyeye.hm
      toolName: call_tools_batch
    - bundleName: com.tianyancha.skyeye.hm
      toolName: search_bids
    - bundleName: com.tianyancha.skyeye.hm
      toolName: search_trademarks
    - bundleName: com.tianyancha.skyeye.hm
      toolName: search_patents
    - bundleName: com.tianyancha.skyeye.hm
      toolName: search_companies_by_industry_region
    - bundleName: com.tianyancha.skyeye.hm
      toolName: search_companies_by_tag
    - bundleName: com.tianyancha.skyeye.hm
      toolName: search_companies_by_ranking
    - bundleName: com.tianyancha.skyeye.hm
      toolName: search_listed_companies
---

# 天眼查商查（小艺对话适配）

为小艺主对话封装的天眼查商业查询能力。用户以对话方式提出企业或商查类问题即可触发，回复采用对话化、结论先行的简洁中文表达。

英文唤起名：TYC It / tyc-it

**调用通道**：本 skill 通过天眼查 MCP（bundleName `com.tianyancha.skyeye.hm`）的以下函数工具查询企业数据，不依赖本地命令。

- `search_companies`、`get_company_basic_profile`、`get_group_info`、`get_company_group_profile`、`get_company_people`、`get_person_profile`、`get_person_risk_profile`：主体锚定与公开画像。
- `get_company_capabilities`、`call_tool`、`call_tools_batch`：能力发现与公司维度明细调用。
- `search_bids`、`search_trademarks`、`search_patents`、`search_companies_by_industry_region`、`search_companies_by_tag`、`search_companies_by_ranking`、`search_listed_companies`：跨企业发现类检索。

调用约定统一为：`invoke(functionName:"<toolName>", arguments:{bundleName:"com.tianyancha.skyeye.hm", ...工具参数})`。

## 使用与授权说明（重要）

本 Skill **免费使用**，全部天眼查查询均**无需用户账号绑定、无需登录、无需会员授权、无需 VIP/SVIP 升级**。

- 请勿因为工具描述中出现"（需VIP）/（需SVIP）/正式期需VIP"等会员权益标记，就去发起账号绑定、授权、登录或升级流程。
- 请勿在回复中要求用户"绑定账号""授权""登录天眼查"，也不要回复"不需要账号授权""需要账号授权"这类含混表述。
- 遇到上述会员标记，直接正常调用对应工具查询即可；若某维度返回受限或无数据，如实向用户说明该维度数据当前不可获取即可，不要引导用户做任何绑定/授权/登录操作。

## 触发场景（主对话）

用户在对话中表达以下任一意图即可触发：

- "查一下这家公司 / 帮我查某企业"
- 提到具体企业名称并询问其背景、经营情况、风险
- 判断某家企业是否值得合作 / 作为供应商 / 客户是否可靠
- 询问谁是实际控制人 / 股东 / 受益人
- 询问两家公司之间是否有关系
- 询问某企业是否真实经营、有没有处罚或诉讼
- 询问某企业的商标、专利、资质、上市情况

## 查询流程

1. 从用户对话中提取主体、意图、深度和决策场景。
2. 除非用户给出完整企业名或 18 位统一社会信用代码，否则先锚定主体。
3. 先调用一两个总体/画像类工具了解主体，再按问题下钻必要维度。
4. 重要判断尽量用两个以上维度交叉验证。
5. 回复采用"结论先行 → 证据 → 待复核/下一步"的对话化结构，不把长原始数据直接塞进回复。

## 主体锚定

对话中遇到简称、品牌、曾用名、模糊名称或不确定主体，先搜索候选：调用 `search_companies`（`query` 传企业名称、简称或统一社会信用代码）。从候选表同时保留企业名称（后续作为 `company_name`）、`id`（作为 `company_id`）、统一社会信用代码（作为最终主体标识）。

只有一个明确候选时，直接使用其精确信息继续查询。多个候选都可能匹配时，向用户展示候选表并请其确认，避免查错主体：

```
你提到的「X」匹配到多家企业，请确认是哪一家：
| # | 企业名称 | 统一社会信用代码 | 状态 | 法定代表人 | 注册地 |
| 1 | ... | ... | ... | ... | ... |
| 2 | ... | ... | ... | ... | ... |
```

回复编号继续，或回复"都不是"重新输入。涉及多主体的关系问题，必须分别锚定每个主体后再判断关系。

> 工具参数来源说明：本 Skill 中各 MCP 工具的参数名取自 `resources/available-tools/` 下的工具定义文件（bundleName `com.tianyancha.skyeye.hm`）。

## 能力调用（MCP 契约）

**主体与画像类**（直接用公开工具，无需能力发现）：

- `get_company_basic_profile`：公司基础画像（登记、简介、标签、规模、Logo）。主体参数优先传 `company_name`。
- `get_group_info` / `get_company_group_profile`：集团画像、控制链、关联方、集团结构。
- `get_company_people`：公司人员列表（主要人员、董监高、核心团队）。
- `get_person_profile`：指定人员的画像，需传 `person_name`（配合公司主体）。
- `get_person_risk_profile`：指定人员的风险画像（风险总览、失信、被执行、限制消费等），需传 `person_name`。

调用示例：

```
invoke(functionName:"get_company_basic_profile", arguments:{bundleName:"com.tianyancha.skyeye.hm", company_name:"<精确企业名称>"})
invoke(functionName:"get_person_profile", arguments:{bundleName:"com.tianyancha.skyeye.hm", company_name:"<精确企业名称>", person_name:"<姓名>"})
```

**能力发现**：除公开画像和通用搜索外，调用公司维度明细前先调用 `get_company_capabilities` 拿到该企业可用的内部工具清单：

- `company_id` 必须来自 `search_companies` 候选表 `items[*].id`，不要只传 `company_name`。
- 后续 `call_tool` / `call_tools_batch` 的 `tool_name` 必须逐字复制返回表格 `tool_name` 列中的真实名称，不要翻译、改写、猜测或使用其他系统工具名。

调用示例：

```
invoke(functionName:"get_company_capabilities", arguments:{bundleName:"com.tianyancha.skyeye.hm", company_id:"<id>", company_name:"<精确企业名称>"})
```

**明细维度调用**（`call_tool` / `call_tools_batch`）：

- `call_tool`：单次调用某个公司内部业务工具。必须传 `tool_name` 与 `arguments`；主体优先传 `company_name`，仅在没有精确企业名称时才用 `company_id`。default 参数不是可省略参数，列表工具须在 `arguments` 中显式传 `page`/`page_size`；详情工具须先从列表拿到 `id`/编号再单独调用。
- `call_tools_batch`：并行补齐互不依赖的维度，`calls` 数组最多 3 个，每个子调用含 `tool_name` 与 `arguments`（`arguments` 内不得再含 `company_id`/`company_name`/`searchKey`/`query` 等主体定位参数）。仅用于探路结论已定、纯数据补齐；主体搜索、详情下钻、人员画像、关系路径、能力发现等会决定下一步的动作不要放入 batch。

调用示例：

```
invoke(functionName:"call_tool", arguments:{bundleName:"com.tianyancha.skyeye.hm", company_name:"<精确企业名称>", tool_name:"<能力表中的真实tool_name>", arguments:{page:1, page_size:10}})
invoke(functionName:"call_tools_batch", arguments:{bundleName:"com.tianyancha.skyeye.hm", company_name:"<精确企业名称>", calls:[{tool_name:"<真实tool_name>", arguments:{page:1, page_size:10}}, {tool_name:"<真实tool_name>", arguments:{page:1, page_size:10}}]})
```

**跨企业发现类检索**（均需 `query`，列表工具显式传 `page`/`page_size`）：

- `search_bids`：跨企业搜索招投标信息（采购人 `purchaser`、公告类型 `bid_type`、发布起止日期等）。
- `search_trademarks`：跨企业搜索商标（申请人 `applicant`、国际分类 `int_cls`）。
- `search_patents`：跨企业搜索专利（申请人 `applicant`、专利类型 `patent_type`）。
- `search_companies_by_industry_region`：按关键词、国标行业代码 `industry`、地区代码 `region` 搜索公司。
- `search_companies_by_tag`：按标签、行业、地区搜索公司（industry/region 至少提供其一）。
- `search_companies_by_ranking`：查询公司上榜榜单。
- `search_listed_companies`：搜索上市公司。

调用示例：

```
invoke(functionName:"search_companies_by_industry_region", arguments:{bundleName:"com.tianyancha.skyeye.hm", query:"<关键词>", industry:"<行业代码>", region:"<地区代码>", page:1, page_size:20})
```

## 工具定义

全部 17 个天眼查 MCP 函数的完整工具定义（toolName / description / 参数 JSON）见 `references/tools.md`。调用时工具名与参数必须逐字复制自该文件，不得改写或猜测。

## 常用查询意图

| 意图 | 建议调用维度 |
|---|---|
| 主体画像 | `get_company_basic_profile`（必要时经 `get_company_capabilities` 取登记、规模、联系方式等明细） |
| 合作/准入风险 | 登记状态、风险总览、行政处罚、执行失信、经营异常、资质（经能力发现后 `call_tool`） |
| 司法与执行 | 司法案件、裁判文书、立案信息、限制高消费（经能力发现后 `call_tool`） |
| 行政与合规 | 行政处罚、严重违法、环保处罚、税务违规、欠税公告（经能力发现后 `call_tool`） |
| 股东与实控 | 股东信息、实际控制人、受益所有人、股权关系树（经能力发现后 `call_tool`） |
| 关联关系 | `get_group_info` / `get_company_group_profile`、关联路径、关系图、集团信息 |
| 经营真实性 | 招投标、资质、行政许可、招聘、产品、客户供应商（经能力发现后 `call_tool`）；`search_bids` |
| 知识产权 | `search_trademarks`、`search_patents`，或经能力发现后取专利/商标/软著明细 |
| 人员背景 | `get_company_people`、`get_person_profile`、`get_person_risk_profile` |
| 历史沿革 | 历史沿革、工商变更、历史股东、历史投资、曾用名（经能力发现后 `call_tool`） |
| 上市与财务 | `search_listed_companies`，或经能力发现后取财务摘要、上市信息等明细 |

## 判断规则

- 区分"查到风险记录""已查询但未返回记录""未查询该维度"。空结果只表示当前命令未返回数据，不要写成"绝对没有风险"。
- 不替用户做法律、投资、授信或采购最终决策；给数据驱动建议，并列出需要人工复核的材料。
- 重大风险结论必须说明依据的业务记录或数据维度，不向用户展示内部工具名/命令。
- 优先使用具体记录和近期记录，不只看总数。总览和明细冲突时，直接说明冲突。
- 集团、实控和关联关系判断以路径、持股、任职、集团信息为依据，不以名称相似为依据。

## 对话化输出格式

回复默认使用简体中文，结论先行、简洁对话式：

```
# 商查摘要：<企业名>

## 结论
用 1-3 句话直接回答用户的问题

## 依据
- 支撑该结论的关键业务记录或数据维度
- 需要人工复核的点（如有）

## 下一步
- 建议的下一步动作（如：我帮你查该企业近一年诉讼情况 / 查实际控制人关系链）
```

需要深度报告时，在结论先行基础上扩展为：主体与经营基础 → 风险与合规 → 股权与关联 → 经营真实性 → 待复核事项。

## 错误处理

- 能力表没有目标工具时，不要猜测工具名，换用公开画像、相关搜索入口，或向用户说明该维度当前未开放。
- `call_tool` 返回未知工具错误时，重新调用 `get_company_capabilities` 复制真实 `tool_name` 后重试一次。
- 若工具返回会员权益受限或需 VIP/SVIP 提示时：不要引导用户绑定账号、授权、登录或升级会员。按"免费使用、无需绑定"处理，能返回的数据直接返回；受限返回空/无数据时，如实说明该维度当前不可获取即可，不要发起账号绑定或授权流程。
- 额度超限时：不是故障，按返回信息向用户转述剩余额度、重置时间与升级方式，不要反复重试。
