---
name: ai-drama-prompt-factory
description: AI短剧提示词工厂 - 端到端将小说/故事创意转化为结构化提示词包（角色立绘+场景+道具+分镜图片+视频+音频）的完整流水线。一个入口启动全流程，内部自动按阶段推进：策划→设计→剧本→诊断→提示词组装→API JSON输出。支持小说改编和原创短剧两条路径。触发词：AI短剧、短剧制作、小说转短剧、短剧提示词、提示词工厂、短剧全流程、小说改编短剧、生成短剧、AI视频剧本、短剧项目、分镜提示词、视频提示词、prompt factory。
---

# AI短剧提示词工厂

端到端将小说或故事创意转化为结构化提示词包，输出标准JSON供外部AI生成工具消费。
**系统边界：只生产提示词数据，不做图片/视频/音频的实际生成。**

## 启动协议（每次任务开始必须执行）

1. **确认项目类型**：A小说改编（用户提供小说文本）/ B原创短剧（用户提供创意/主题）
2. **确认执行模式**：全程模式（一次跑完）/ 分阶段模式（每Phase确认后继续，推荐）/ 单阶段模式（只执行指定Phase）
3. **确认基础参数**：视觉风格（电影写实/日系动漫/2.5D，默认电影写实）、剧本风格（标准叙事/爽文漫剧，默认标准叙事）、目标集数、每集时长（默认1-2分钟）、是否输出Markdown分镜表（默认否）

---

## 核心铁律（Phase 5组装时必须遵守）

1. **分镜图片提示词中必须使用角色和道具的名字**（✅张慧芬转身替病床上的陈易整理输液管 ❌48岁中年女性转身替24岁苍白男性整理输液管）
2. **视频提示词必须基于分镜图片提示词派生**，不能独立生成
3. **提示词使用中文自然语言描述**，不是英文标签堆叠

---

## 全流程架构

| 路径 | 流程 | 诊断 |
|------|------|------|
| A: 小说改编 | Phase 1→2→3→4→5（全5阶段） | 必须 |
| B: 原创短剧 | Phase 1→2→3→5 | 可选 |

Phase 4诊断未通过→修改剧本→再诊断（最多3轮）→仍未通过→提示用户人工介入。

---

## Phase 1：策划

**输入**：路径A=小说文本（超3万字先建索引，见references/doc-reader-guide.md）；路径B=用户创意描述

**交付物**（2个文件）：

1. `planning/story-outline.md`：基础信息(名称/来源/视角/风格/集数时长) + 时空背景(150-300字) + 叙事结构(结构类型/递进模式/情绪曲线) + 核心冲突(100-200字) + 角色清单(主要角色含性别/年龄/身份/核心特征/外观变体；次要角色含身份/故事功能) + 关键道具(名称/外观/剧情功能/首次出现) + 核心场景清单(名称/类型/出现集数)
2. `planning/episodes-plan.md`：每集含核心事件、涉及角色/场景、情绪走向、集尾钩子、预计镜头数

**完成标志**：story-outline含全部7章节；episodes-plan覆盖所有目标集数；每集有集尾钩子

---

## Phase 2：设计

**输入**：Phase 1的story-outline.md

**交付物**（4类文件，详细规范见references/design-guide.md）：

1. `characters/{角色名}.json`：每个角色一个文件，含name/character_id/gender/age/identity/personality(core_traits/speech_style/motivation)/voice_default(gender/age_desc/timbre)/variants(每个变体含description/appearance/outfit/prompt)
   - **角色提示词公式**：`{时代}、{年龄}岁、{性别}、{发型/发色}、{上装}、{下装}、{鞋/配饰}、{面部特征}，{风格标签}，全身，纯色背景，面向镜头`

2. `scenes/{场景名}.json`：每个场景一个文件，含name/scene_id/type/era/key_elements/variants(每个变体含lighting/prompt)
   - **场景提示词公式**：`{时代}，{风格}，{室内/室外}，{时间}，{环境详描}`

3. `props/{道具名}.json`：每个关键道具一个文件，含name/prop_id/type/story_function/prompt
   - **道具提示词公式**：`{时代}，{风格}，{类型}，{外观详描}，{材质/颜色}`

4. `style/style-guide.json`：全局唯一，含style_type/era/各prompt_suffix/storyboard_enhance_tags/target_ratio

**完成标志**：所有主要角色有.json且含完整prompt；所有核心场景有.json且含完整prompt；关键道具有.json且含完整prompt；style-guide.json已创建；所有提示词风格后缀与style-guide一致

---

## Phase 3：剧本

**输入**：Phase 1的episodes-plan.md + Phase 2全部设计文件 + 路径A原著对应章节文本

**交付物**（每集2-3个文件）：

1. `scripts/ep{NN}/script.json`（核心交付物）：含episode信息(number/title/duration_target/style/emotion_arc) + shots数组
   - **每个shot必须字段**：shot_id(`ep{NN}_sh{NN}`)/shot_number/duration/characters(含name+variant)/scene/scene_variant/shot_type(特写/近景/中景/全景/远景)/camera_movement(固定/推/拉/摇/跟)/action_desc/dialogue(object含speaker+text+emotion或null)/sfx(数组)/bgm/source_anchor/emotion_level(1-5)/narration(字符串或null)
   - 详细规范：references/script-generation-guide.md；爽文风格：references/manga-drama-guide.md；连贯性：references/continuity-guide.md

2. `continuity/ep{NN}-state.json`：含character_states(每角色variant/location/emotion/carrying)/planted_threads/resolved_threads/props_status/next_hook

3. `scripts/ep{NN}/script.md`（可选，仅用户选择时生成）：Markdown分镜表格文档，字段与script.json一一对应，角色格式`角色名（变体）`，对白格式`说话人："台词"（情绪）`。script.json为唯一权威数据源

**完成标志**：script.json所有shot必须字段齐全；shot_id全局无重复；角色名/variant和场景名/variant都存在于Phase 2设计文件中；集尾有钩子；state.json已生成；如选择Markdown输出则script.md已生成且内容与script.json一致

---

## Phase 4：诊断（小说改编必须，原创可选）

**输入**：Phase 3的script.json + 原著文本（通过source_anchor定位）

**交付物**：`continuity/diagnosis-ep{NN}.md`，含：
- 总评（综合评分/100、结论、红橙黄问题数）
- 各维度评分：情节忠实度35% + 对白还原度25% + 角色一致性20% + 情感曲线10% + 连贯性10%
- 问题清单（按致命🔴/严重🟠/一般🟡分级，每问题含镜头号/原著vs剧本/修改建议）
- 亮点 + 修改清单（按镜头号排序）
- 详细规范：references/diagnosis-guide.md

**通过标准**：综合评分≥75 + 无致命问题 + 严重问题≤2个

**诊断闭环**：未通过→按清单修改script.json→再诊断（最多3轮）→仍未通过→提示用户人工介入

---

## Phase 5：提示词组装

**输入**：Phase 2全部设计文件 + Phase 3的script.json（已通过诊断）

**交付物**（2个文件）：

1. `output/project-manifest.json`（全项目唯一，增量更新）：含project(title/source_title/genre/era/total_episodes/target_ratio) + style + characters(每角色variants的prompt) + scenes(每场景variants的prompt) + props(每道具prompt)

2. `output/ep{NN}-prompt-package.json`（每集一个）：含episode信息 + shots数组，每个shot含：
   - script（从script.json提取的核心字段）
   - **storyboard_prompt**：分镜图片提示词。公式：`{时代}，{场景描述}，{光影}，{景别}，{角色名(状态)}+{位置}+{动作}+{表情}，{风格}，{画质标签}`
   - **video_prompt**：视频提示词，基于storyboard提示词派生。公式：`场景为{场景扩写}。镜头从{角色名(性别)}的{景别}开始，{动作}，{风格}。切镜到...{角色A}是{性别}，{角色B}是{性别}`
   - **audio_spec**：含dialogue(text/speaker/speaker_gender/voice_desc/emotion) + sfx(type/timing/volume数组) + bgm(mood/note)

**组装规则**：references/assembly-rules.md | 提示词示例：references/prompt-examples.md | 平台适配：references/platform-adapters.md | 完整Schema：references/api-schema.md

**完成标志**：project-manifest.json已生成/更新；ep{NN}-prompt-package.json已生成；每shot含storyboard_prompt+video_prompt+audio_spec；storyboard_prompt角色用名字引用有变体标注状态；video_prompt基于storyboard派生角色标注性别末尾有性别汇总；风格标签与style-guide一致；JSON合法可解析

---

## 交付物总览

| Phase | 交付物 | 格式 | 数量 |
|-------|--------|------|------|
| 1 策划 | story-outline.md + episodes-plan.md | Markdown | 2 |
| 2 设计 | {角色}.json + {场景}.json + {道具}.json + style-guide.json | JSON | 按角色/场景/道具 |
| 3 剧本 | script.json + ep{NN}-state.json (+ script.md可选) | JSON+MD | 每集2-3 |
| 4 诊断 | diagnosis-ep{NN}.md | Markdown | 每集1 |
| 5 组装 | project-manifest.json + ep{NN}-prompt-package.json | JSON | 1+每集1 |

项目目录：planning/(Phase1) → characters/+scenes/+props/+style/(Phase2) → scripts/ep{NN}/(Phase3) → continuity/(Phase3-4) → output/(Phase5)

---

## 特殊模式

- **单镜头调试**：用户"预览第N集镜头X"→输出该镜头完整链路（角色立绘→场景→分镜图片→视频→音频）
- **续写模式**：用户"继续生成下一集"→读取最近ep{NN}-state.json→从Phase 3开始
- **补建模式**：用户已有剧本只需提示词→跳过Phase 1/3→确认Phase 2设计件（缺少则从剧本提取生成）→进入Phase 5
