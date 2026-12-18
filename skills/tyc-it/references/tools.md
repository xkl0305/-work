# 天眼查 MCP 工具定义（bundleName: com.tianyancha.skyeye.hm）

本 Skill 所有调用均基于以下函数工具，调用统一用 `invoke(functionName:"<toolName>", arguments:{bundleName:"com.tianyancha.skyeye.hm", ...工具参数})`。工具名与参数必须逐字复制自下方定义，不得改写、翻译或猜测。

### Function: search_companies
- **toolName**: search_companies
- **description**: 搜索公司候选列表，用于从企业名称、简称、统一社会信用代码等关键词中锚定目标企业，返回 Markdown 候选表。确认目标后，基础工商、简介、标签、规模和 Logo 等简单基础信息直接用 get_company_basic_profile，联系方式、曾用名、地址坐标和园区按会员权益返回；优先复制候选表企业名称传 company_name；集团/关联结构用 get_group_info 或 get_company_group_profile；高管、创始人、核心团队等人员问题用 get_company_people，指定人员后用 get_person_profile 或 get_person_risk_profile。股权、司法诉讼、风险、经营公示、知识产权、历史、财务/上市、招投标、舆情等其他专项维度，先用 get_company_capabilities 获取真实 tool_name；调用 get_company_capabilities 时必须传候选表中的 company_id，建议同时传 company_name 用于展示和后续主体参数；拿到真实 tool_name 后，根据用户需求和工具描述充分调用必要工具，优先用 call_tool 单步查询，低依赖事实补齐才用 call_tools_batch，后续公司维度调用仍优先复制候选表企业名称传 company_name。 （免费会员可用） 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"page":{"type":"Double","description":"页码（可选，默认 1）"},"query":{"type":"String","description":"企业名称、简称、统一社会信用代码或其他可检索关键词"},"page_size":{"type":"Double","description":"每页大小（可选，默认 20，常见上限 100）"}},"required":["query"],"type":"object"}

### Function: get_company_basic_profile
- **toolName**: get_company_basic_profile
- **description**: 获取公司基础画像，聚合基础登记、简介、标签、规模和 Logo，返回 Markdown；联系方式、历史曾用名、地址坐标和所在园区按会员权益返回，正式期需 VIP。优先传 company_name；company_id 仅在没有准确企业名称时使用。 （免费会员可用） 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"company_id":{"type":"String","description":"企业 ID 字符串（不推荐作为常规主体参数；仅无准确企业名称时使用）；同时提供 company_name 时默认使用 company_name 调用内部接口"},"company_name":{"type":"String","description":"企业名称（强烈推荐；从 search_companies 候选表复制精确企业名称；同时提供 company_id 时默认使用 company_name 调用内部接口）"}},"required":[],"type":"object"}

### Function: get_group_info
- **toolName**: get_group_info
- **description**: 轻量识别公司所属集团，返回集团基本信息、groupUUID、主公司和疑似实际控制人。输入 company_name、company_id 或 group_id 三选一；同时提供 company_name 和 company_id 时默认使用 company_name 调用内部接口。若要继续查询集团成员、集团对外投资和集团投资方，请用 get_company_group_profile。 （需VIP） 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"company_id":{"type":"String","description":"企业 ID 字符串（可选；来自 search_companies 结果 items[*].id，必须保持原始字符串格式、不要改写为科学计数法）；同时提供 company_name 时默认使用 company_name 调用内部接口"},"company_name":{"type":"String","description":"企业名称（可选，推荐；同时提供 company_id 时默认使用 company_name 调用内部接口）"},"group_id":{"type":"String","description":"集团 ID（可选；即本工具及 get_company_group_profile 返回中的 groupUUID 字段，用于直接查询已知集团）"}},"required":[],"type":"object"}

### Function: get_company_group_profile
- **toolName**: get_company_group_profile
- **description**: 获取公司集团画像：先识别所属集团及 groupUUID，再基于 groupUUID 查询集团成员、集团对外投资和集团投资方。适合控制链、VIE、关联方、集团结构和二跳主体发现；若未识别 groupUUID，会明确说明未继续下钻。 （需VIP） 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"company_id":{"type":"String","description":"企业 ID 字符串（可选；来自 search_companies 结果 items[*].id，必须保持原始字符串格式、不要改写为科学计数法）；同时提供 company_name 时默认使用 company_name 调用内部接口"},"company_name":{"type":"String","description":"企业名称（可选，推荐优先提供，company_name 与 company_id 至少传一个；同时提供 company_id 时默认使用 company_name 调用内部接口）"}},"required":[],"type":"object"}

### Function: get_company_people
- **toolName**: get_company_people
- **description**: 获取公司人员列表，聚合主要人员、上市公司董监高、核心团队、建筑注册人员、私募基金高管，适合创始人、高管、核心团队和人员关系追踪，返回 Markdown。 （需VIP） 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"company_name":{"type":"String","description":"企业名称（推荐；同时提供 company_id 时默认使用 company_name 调用内部接口）"},"company_id":{"type":"String","description":"企业 ID 字符串，来自 search_companies 结果 items[*].id，不要改写为科学计数法；同时提供 company_name 时默认使用 company_name 调用内部接口"}},"required":[],"type":"object"}

### Function: get_person_profile
- **toolName**: get_person_profile
- **description**: 获取某公司某人员的基础画像，聚合人员画像和控制企业，返回 Markdown。 （需SVIP） 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"person_name":{"type":"String","description":"公司人员姓名"},"company_name":{"type":"String","description":"企业名称（推荐；同时提供 company_id 时默认使用 company_name 调用内部接口）"},"company_id":{"type":"String","description":"企业 ID 字符串，来自 search_companies 结果 items[*].id，不要改写为科学计数法；同时提供 company_name 时默认使用 company_name 调用内部接口"}},"required":["person_name"],"type":"object"}

### Function: get_person_risk_profile
- **toolName**: get_person_risk_profile
- **description**: 获取某公司某人员的风险画像，聚合风险总览、失信、被执行、限制消费、终本案件、司法协助等信息，返回 Markdown。 （需SVIP） 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"company_id":{"type":"String","description":"企业 ID 字符串，来自 search_companies 结果 items[*].id，不要改写为科学计数法；同时提供 company_name 时默认使用 company_name 调用内部接口"},"person_name":{"type":"String","description":"公司人员姓名"},"company_name":{"type":"String","description":"企业名称（推荐；同时提供 company_id 时默认使用 company_name 调用内部接口）"}},"required":["person_name"],"type":"object"}

### Function: get_company_capabilities
- **toolName**: get_company_capabilities
- **description**: 输入 company_id，返回该企业公司维度可通过 call_tool/call_tools_batch 调用的内部工具清单。company_id 必须来自 search_companies 候选表 items[*].id，用于查询可用工具/dimcount；company_name 可同时传入，仅用于形成 Markdown、调用示例和后续主体参数。不要只传 company_name 调用本工具。后续 tool_name 必须逐字复制返回表格 `tool_name` 列中的真实工具名，不要按中文含义、其他系统工具名或经验自行改写。 （免费会员可用） 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"company_id":{"type":"String","description":"企业 ID 字符串，必须来自 search_companies 结果 items[*].id；本工具内部用它查询可用工具/dimcount"},"company_name":{"type":"String","description":"企业名称；可与 company_id 同时传入，本工具仅用它形成 Markdown、调用示例和后续主体参数"}},"required":["company_id"],"type":"object"}

### Function: call_tool
- **toolName**: call_tool
- **description**: 单次调用指定公司的内部业务工具，用于获取某个公司维度数据。主体参数优先传 company_name；不要仅因为 search_companies 返回了 id 就改用 company_id，company_id 仅在没有准确企业名称时使用。tool_name 必须逐字复制 get_company_capabilities 返回表格 `tool_name` 列中的真实工具名；不要翻译、改写、猜测或使用其他系统工具名。必须传入 company_name 或 company_id、tool_name；同时提供 company_name 和 company_id 时默认使用 company_name 调用内部接口。默认参数不是可省略参数；列表工具必须在 arguments 中显式传 page/page_size（使用参数表给出的默认值即可），特殊工具按参数表传 person_name、id 等字段。详情工具必须先从前置列表拿到 id/编号，不能用 page/page_size 代替。 权益说明：具体要求以 tool_name 为准；受限工具会明确提示需 VIP 或 SVIP。 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"tool_name":{"type":"String","description":"内部工具名；必须逐字复制 get_company_capabilities 返回表格 `tool_name` 列中的真实名称"},"company_id":{"type":"String","description":"企业 ID 字符串（不推荐作为常规主体参数；仅无准确企业名称时使用）；同时提供 company_name 时默认使用 company_name 调用内部接口"},"arguments":{"type":"Object","description":"传给内部工具的参数对象；默认参数不是可省略参数，列表工具请显式传 page/page_size，人员、详情等维度按需传 person_name、id 或其他特殊参数；不得包含 company_id、company_name、searchKey、query 等主体定位参数。"},"company_name":{"type":"String","description":"企业名称（强烈推荐；从 search_companies 候选表或 get_company_capabilities 元信息复制精确企业名称；同时提供 company_id 时默认使用 company_name 调用内部接口）"}},"required":["tool_name","arguments"],"type":"object"}

### Function: call_tools_batch
- **toolName**: call_tools_batch
- **description**: 并行调用指定公司的内部业务工具，最多 3 个。顶层主体参数优先传 company_name；不要仅因为 search_companies 返回了 id 就改用 company_id，company_id 仅在没有准确企业名称时使用。每个子调用的 tool_name 必须逐字复制 get_company_capabilities 返回表格 `tool_name` 列中的真实工具名；不要翻译、改写、猜测或使用其他系统工具名。必须传入 company_name 或 company_id；同时提供时默认使用 company_name 调用内部接口。默认参数不是可省略参数；列表工具必须在每个子调用 arguments 中显式传 page/page_size（使用参数表给出的默认值即可），特殊工具按参数表传 person_name、id 等字段。仅用于互相没有依赖、不会决定下一步查询路径的非探索性质维度数据补齐；探索式追踪、详情下钻、主体/人员/关系路径发现应改用 call_tool 或对应画像工具单步调用。 （需SVIP） 调用额度：按实际执行的任务数量计次，单次最多执行并计 3 次；整批报错、全部无结果和系统异常计 0 次。
- **参数**: {"properties":{"calls":{"type":"Array","description":"待并发调用的内部业务工具列表；最多 3 个，工具之间不得依赖上一步结果。","required":["tool_name","arguments"],"properties":{"tool_name":{"type":"String","description":"内部工具名；必须逐字复制 get_company_capabilities 返回表格 `tool_name` 列中的真实名称。"},"arguments":{"type":"Object","description":"传给内部工具的参数对象；默认参数不是可省略参数，列表工具请显式传 page/page_size，且不得包含 company_id、company_name、searchKey、query 等主体定位参数。"}}},"company_id":{"type":"String","description":"企业 ID 字符串（不推荐作为常规主体参数；仅无准确企业名称时使用）；所有子调用统一使用该主体；同时提供 company_name 时默认使用 company_name 调用内部接口。"},"company_name":{"type":"String","description":"企业名称（强烈推荐；从 search_companies 候选表或 get_company_capabilities 元信息复制精确企业名称；所有子调用统一使用该主体；同时提供 company_id 时默认使用 company_name 调用内部接口）"}},"required":["calls"],"type":"object"}

### Function: search_bids
- **toolName**: search_bids
- **description**: 跨公司搜索招投标和资产处置信息，返回 Markdown 候选列表；也适用于破产重整招募公告、重整投资人资格拍卖、司法拍卖、管理人公告、资产处置公告。 （免费会员可用） 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"page":{"type":"Double","description":"页码（可选，默认 1）"},"bid_type":{"type":"String","description":"公告类型（可选；支持 1/招标预告、2/招标公告、3/招标变更、4/中标结果）"},"purchaser":{"type":"String","description":"采购人（可选；提供后使用该值作为关键词，并按采购人字段搜索；不是与 query 叠加的二次过滤）"},"page_size":{"type":"Double","description":"每页大小（可选，默认 20，常见上限 100）"},"publish_end_time":{"type":"String","description":"发布结束日期（可选，格式 YYYY-MM-DD）"},"query":{"type":"String","description":"招投标标题、采购人或供应商关键词（必填）；可使用“公司名 + 重整/招募/竞买/投资人资格/破产/司法拍卖/资产处置”等组合词"},"publish_start_time":{"type":"String","description":"发布开始日期（可选，格式 YYYY-MM-DD）"}},"required":["query"],"type":"object"}

### Function: search_trademarks
- **toolName**: search_trademarks
- **description**: 跨公司搜索商标，返回 Markdown 候选列表。 （需VIP） 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"page_size":{"type":"Double","description":"每页大小（可选，默认 20，常见上限 100）"},"page":{"type":"Double","description":"页码（可选，默认 1）"},"applicant":{"type":"String","description":"申请人（可选；提供后使用该值作为关键词，并按申请人字段搜索；不是与 query 叠加的二次过滤）"},"query":{"type":"String","description":"商标名称、注册号或申请人关键词（必填）"},"int_cls":{"type":"String","description":"国际分类（可选）"}},"required":["query"],"type":"object"}

### Function: search_patents
- **toolName**: search_patents
- **description**: 跨公司搜索专利，返回 Markdown 候选列表。 （需VIP） 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"query":{"type":"String","description":"专利名称、申请号或申请人关键词（必填，必须提供）"},"patent_type":{"type":"String","description":"专利类型（可选）"},"page_size":{"type":"Double","description":"每页大小（可选，默认 20，常见上限 100）"},"applicant":{"type":"String","description":"申请人（可选；提供后使用该值作为关键词，并按申请人字段搜索；不是与 query 叠加的二次过滤）"},"page":{"type":"Double","description":"页码（可选，默认 1）"}},"required":["query"],"type":"object"}

### Function: search_companies_by_industry_region
- **toolName**: search_companies_by_industry_region
- **description**: 按关键词、国标行业代码、地区代码搜索公司，返回 Markdown 候选列表。 （需VIP） 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"page_size":{"type":"Double","description":"每页大小（可选，默认 20，常见上限 100）"},"page":{"type":"Double","description":"页码（可选，默认 1）"},"region":{"type":"String","description":"地区代码（可选；areaCode，例如 00110101）"},"query":{"type":"String","description":"搜索关键词（必填）"},"industry":{"type":"String","description":"行业代码（可选；GB/T 4754 categoryGuobiao）"}},"required":["query"],"type":"object"}

### Function: search_companies_by_tag
- **toolName**: search_companies_by_tag
- **description**: 按标签名称、行业代码和地区代码搜索公司，返回 Markdown 候选列表；未传 tag 时使用 query 作为标签名称，industry/region 至少提供一个。 （需VIP） 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"page":{"type":"Double","description":"页码（可选，默认 1）"},"industry":{"type":"String","description":"行业代码（可选；GB/T 4754 categoryGuobiao；与 region 至少提供一个）"},"tag":{"type":"String","description":"标签名称（可选；不传时使用 query）"},"region":{"type":"String","description":"地区代码（可选；areaCode，例如 00110101；与 industry 至少提供一个）"},"page_size":{"type":"Double","description":"每页大小（可选，默认 20，常见上限 100）"},"query":{"type":"String","description":"标签名称关键词（必填；未传 tag 时作为标签名称使用）"}},"required":["query"],"type":"object"}

### Function: search_companies_by_ranking
- **toolName**: search_companies_by_ranking
- **description**: 按公司名称、注册号、统一社会信用代码或天眼查企业 ID 查询该公司的上榜榜单，返回 Markdown 候选列表。 （需VIP） 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"query":{"type":"String","description":"公司名称、注册号、统一社会信用代码或天眼查企业 ID（必填）"},"page":{"type":"Double","description":"页码（可选，默认 1）"},"page_size":{"type":"Double","description":"每页大小（可选，默认 20，常见上限 100）"}},"required":["query"],"type":"object"}

### Function: search_listed_companies
- **toolName**: search_listed_companies
- **description**: 按公司名称、统一社会信用代码或天眼查企业 ID 搜索上市公司，返回 Markdown 候选列表。 （需VIP） 调用额度：成功且返回有效结果计 1 次；报错、全部无结果和系统异常计 0 次。一次 AI 提问可能触发多次工具调用。
- **参数**: {"properties":{"page_size":{"type":"Double","description":"每页大小（可选，默认 20，常见上限 100）"},"query":{"type":"String","description":"搜索关键词（必填）"},"page":{"type":"Double","description":"页码（可选，默认 1）"}},"required":["query"],"type":"object"}
