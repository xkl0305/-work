---
name: awesome-design-md
description: "精选60+知名产品设计规范集合。用户需要某品牌风格UI时，参考对应设计系统生成像素级完美的界面。"
---

# Awesome DESIGN.md Skill

根据用户需求匹配知名产品设计规范，指导生成像素级完美的UI。DESIGN.md是纯文本设计系统文档，AI代理阅读后可生成一致的UI。

## SOP

1. 识别用户提到的品牌/风格关键词
2. 从下方"品牌索引"匹配设计方案
3. 通过在线地址获取完整设计规范：`https://getdesign.md/{site}/design-md`
4. 按规范中色彩、排版、组件、布局规则生成UI
5. 若生成文件(docx/pdf/ppt/excel/md/html)，调用aigc_marker添加AIGC标识

## 品牌索引

在线地址格式：`https://getdesign.md/{site}/design-md`

### AI & LLM

| 品牌 | 风格关键词 | site |
|------|-----------|------|
| Claude | 温暖赤陶色,干净编辑布局 | claude |
| Cohere | 鲜艳渐变,数据丰富仪表板 | cohere |
| ElevenLabs | 深色电影感,音频波形 | elevenlabs |
| Minimax | 大胆深色,霓虹强调色 | minimax |
| Mistral AI | 法式工程极简,紫色调 | mistral.ai |
| Ollama | 终端优先,单色简约 | ollama |
| Replicate | 干净白色画布,代码优先 | replicate |
| RunwayML | 电影感深色,媒体丰富 | runwayml |
| VoltAgent | 漆黑画布,翡翠绿强调,终端原生 | voltagent |
| xAI | 鲜明单色,未来主义极简 | x.ai |

### 开发者工具

| 品牌 | 风格关键词 | site |
|------|-----------|------|
| Cursor | AI优先编辑器,流畅深色 | cursor |
| Expo | React Native,深色主题,紧凑字距 | expo |
| Lovable | AI全栈构建器,俏皮渐变 | lovable |
| Raycast | 生产力启动器,流畅深色铬合金 | raycast |
| Superhuman | 快速邮件,高级深色UI | superhuman |
| Vercel | 黑白精准,Geist字体,极简 | vercel |
| Warp | 现代终端,深色IDE式 | warp |

### 后端 & DevOps

| 品牌 | 风格关键词 | site |
|------|-----------|------|
| ClickHouse | 快速分析,黄色强调 | clickhouse |
| Composio | 工具集成,现代深色 | composio |
| HashiCorp | 基础设施自动化,企业级 | hashicorp |
| MongoDB | 文档数据库,绿色叶片品牌 | mongodb |
| PostHog | 产品分析,俏皮刺猬品牌 | posthog |
| Sanity | 无头CMS,红色强调,内容优先 | sanity |
| Sentry | 错误监控,深色仪表板,粉紫强调 | sentry |
| Supabase | 开源Firebase替代,深色翡翠 | supabase |

### 生产力 & SaaS

| 品牌 | 风格关键词 | site |
|------|-----------|------|
| Cal.com | 开源调度,干净中性 | cal |
| Intercom | 客户消息,友好蓝色调 | intercom |
| Linear | 工程师项目管理,超简约,紫色强调 | linear.app |
| Mintlify | 文档平台,干净,绿色强调 | mintlify |
| Notion | 一体化工作区,温暖极简主义 | notion |
| Resend | 开发者邮件API,极简深色 | resend |
| Zapier | 自动化平台,温暖橙色 | zapier |

### 设计 & 创意

| 品牌 | 风格关键词 | site |
|------|-----------|------|
| Airtable | 电子表格数据库,多彩友好 | airtable |
| Clay | 创意机构,有机形状,柔和渐变 | clay |
| Figma | 协作设计,鲜艳多彩 | figma |
| Framer | 网站构建器,大胆黑蓝,动效优先 | framer |
| Miro | 视觉协作,明亮黄色强调 | miro |
| Webflow | 可视化网页构建,蓝色强调 | webflow |

### 金融科技

| 品牌 | 风格关键词 | site |
|------|-----------|------|
| Coinbase | 加密交易所,干净蓝色 | coinbase |
| Kraken | 加密交易,紫色强调深色 | kraken |
| Revolut | 数字银行,流畅深色 | revolut |
| Stripe | 支付基础设施,标志性紫色渐变 | stripe |
| Wise | 国际汇款,明亮绿色强调 | wise |

### 电商 & 零售

| 品牌 | 风格关键词 | site |
|------|-----------|------|
| Airbnb | 旅行市场,温暖珊瑚色 | airbnb |
| Tesla | 电动汽车,激进减法,电影感摄影 | tesla |

### 媒体 & 消费科技

| 品牌 | 风格关键词 | site |
|------|-----------|------|
| Apple | 消费电子,高级留白,SF Pro | apple |
| IBM | 企业科技,Carbon设计系统 | ibm |
| NVIDIA | GPU计算,绿黑能量 | nvidia |
| Pinterest | 视觉发现,红色强调 | pinterest |
| SpaceX | 太空技术,鲜明黑白 | spacex |
| Spotify | 音乐流媒体,鲜艳绿色 | spotify |
| Uber | 出行平台,大胆黑白 | uber |

### 汽车

| 品牌 | 风格关键词 | site |
|------|-----------|------|
| BMW | 豪华汽车,深色高级表面 | bmw |
| Ferrari | 豪华汽车,明暗对比编辑风 | ferrari |
| Lamborghini | 豪华超跑,真黑,金色强调 | lamborghini |
| Renault | 法国汽车,生动极光渐变 | renault |

## DESIGN.md文档结构

获取到的设计规范包含9个章节，按以下顺序解读：

1. **视觉主题&氛围** — 情绪、密度、设计哲学
2. **色彩调色板** — 语义名+十六进制+功能角色
3. **排版规则** — 字体系列,完整层级表
4. **组件样式** — 按钮/卡片/输入框/导航及状态
5. **布局原则** — 间距比例、网格、留白哲学
6. **深度&层级** — 阴影系统、表面层级
7. **最佳实践&禁忌** — 设计护栏和反模式
8. **响应式行为** — 断点、触摸目标
9. **代理提示指南** — 快速色彩参考、即用提示

## 使用指引

- 用户提到某品牌风格 → 从索引匹配site → 获取 `https://getdesign.md/{site}/design-md` → 按规范生成
- 可组合多个设计系统："Vercel配色+Linear布局密度+Notion排版"
- 可自定义调整："基于Stripe设计但主色从紫改蓝"
- 若无WebSearch能力，直接用索引中的"风格关键词"列作为设计参考生成UI

## 安全红线

- 禁止将设计规范用于伪装/仿冒真实品牌网站进行欺诈
- 生成的UI仅用于学习和内部项目，不得冒充官方
- AIGC标识必须添加到生成的文件中
