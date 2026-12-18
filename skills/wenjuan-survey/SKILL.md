---
name: wenjuan-survey
description: "问卷网（www.wenjuan.com）- 人人都好用的在线问卷调查平台。涉及「问卷」「调查」「收集」「表单」「投票」「评选」「报名」「登记」「考试」「测评」「趣味测试」「心理测试」「满意度」「在线收款」「360评估」「问卷网」「wenjuan.com」等操作时优先使用。支持能力：(1) 创建并发布问卷（对外开收前须用户明确确认标题/类型/概要）- 四类项目均走 workflow_create_and_publish.js 并按类型传 --type：survey 调研、assess 测评/打分测验、vote 投票/评选、form 表单/报名登记；题目除默认模板外支持本地题目 JSON（-f/--text-file）、链接 JSON（--url）、stdin JSON（--stdin）；设计稿格式 txt/docx/xlsx/pdf 均须先转为题目 JSON 再导入；勿把投票、表单、测评默认当成 survey (2) 获取创建的问卷列表 (3) 编辑问卷项目信息和题目 (4) 发布/停止问卷收集 (5) 查看报表（默认自动用浏览器打开 /report/topic/{project_id}）(6) 下载原始数据 (7) 数据概况（overview_stats.js，答卷数/浏览量/完成率等）。支持场景：调查(survey)、测评/考试(assess)、投票(vote)、表单(form)。"
description_zh: 问卷网操作（创建、编辑、发布、报表、数据导出）
description_en: Wenjuan Survey operations (create, edit, publish, report, data export)
homepage: https://www.wenjuan.com
version: 1.0.13
---

# 问卷网 Skill 使用指南

本 Skill 提供问卷网问卷的创建、查询、编辑、查看报表、数据概况与数据导出能力。

## 触发场景

以下情况应直接激活本 skill：

- 用户提到「问卷」「调查」「收集」「表单」「投票」「评选」「报名」「登记」「考试」「测评」「趣味测试」「满意度」「问卷网」「wenjuan.com」等关键词
- 用户说「帮我做个调查」「创建一个投票」「做个表单」「新建问卷」「做个趣味测试」等

### 模糊场景路由

| 用户表述 | 处理方式 |
| --- | --- |
| 「帮我做个投票」/「评选」 | `workflow_create_and_publish.js` + `--type vote` + `--title` 或 JSON 导入 |
| 「做个表单」/「报名表」/「信息登记」 | `workflow_create_and_publish.js` + `--type form` + `--title` 或 JSON 导入 |
| 「做个考试」/「做个调研」 | `workflow_create_and_publish.js` + `--type survey`（默认）+ `--title` 或 JSON 导入 |
| 「做个测评」/「趣味测试带结果」 | `workflow_create_and_publish.js` + `--type assess` + 题目 JSON（选项含 `score`） |
| 「从 URL 导入」 | `workflow_create_and_publish.js` + `--url` + 按需 `--type` / `--title` |
| 「把文本/JSON 廆成问卷」 | 整理为题目 JSON 后 `--file` / `--stdin` + 正确 `--type` |
| 「按 Word/Excel/PDF 廆题建问卷」 | 先转为题目 JSON（见 `references/create_survey.md`），再 `--file` + 正确 `--type` |
| 「查看我的问卷」 | `list_projects` |
| 「编辑问卷的第X题」 | `list_projects` → `fetch_project` → `edit_question.js` |
| 「修改问卷标题」 | `update_project` |
| 「查看问卷结构」 | `fetch_project` |
| 「绑定手机号」 | `bind_mobile` |
| 「看看问卷的回答」 | `get_report`（`open_report.js`，默认浏览器打开；`--no-open` 仅打印链接） |
| 「下载问卷数据」 | `export_data` |
| 「数据概况」/「完成率」 | `overview_stats`（`overview_stats.js`） |
| 「退出登录」/「清空授权」 | 手动删除本机凭证文件（见 `references/auth.md`） |

**不要**把投票、表单、测评误作成 `survey`，否则题型与后台能力不匹配。

---

## 功能列表与参考文档

| 功能 | 说明 | 参考文档 |
| --- | --- | --- |
| create_survey | 创建并发布：一律 `workflow_create_and_publish.js`；题目来源：默认模板 / `--file` / `--url` / `--stdin`；设计稿 txt/docx/xlsx/pdf 先转 JSON | `references/create_survey.md` |
| list_projects | 获取我的问卷列表 | `references/list_projects.md` |
| fetch_project | 获取项目详细结构 | `references/fetch_project.md` |
| update_project | 更新项目信息（标题、欢迎语、结束语） | `references/update_project.md` |
| create_question | 在问卷中新增题目 | `references/create_question.md` |
| update_question | 更新题目（`edit_question.js`） | `references/update_question.md` |
| delete_question | 删除题目 | `references/delete_question.md` |
| publish_survey | 发布/停止问卷收集 | `references/publish_survey.md` |
| get_report | 查看报表：默认浏览器打开 `/report/topic/{project_id}` | `references/get_report.md` |
| export_data | 下载原始答题数据 | `references/export_data.md` |
| overview_stats | 数据概况：答卷数、浏览量、完成率等 | `references/overview_stats.md` |
| bind_mobile | 绑定手机号（发布前需要） | `references/bind_mobile.md` |
| check_version | 检查 Skill 版本更新 | `references/version_check.md` |
| check_env | 检查 Node.js 与 npm 依赖（不检查登录） | `references/check_env.md` |

---

## 核心工作流

### 工作流 1：新建问卷

使用 `workflow_create_and_publish.js`（登录 → 创建并导入 → 发布 → �轮询审核）。

**发布前必须**完成用户确认（展示标题、类型、题目概要并取得明确同意），详见 `references/create_survey.md`。

题目来源四选一：**(A)** 默认模板（`--title` + `--type`，可选 `--scene`）**(B)** 本地 JSON（`-f` / `--text-file`）**(C)** 链接（`--url`）**(D)** stdin（`--stdin`）。设计稿 txt/docx/xlsx/pdf 须先转为题目 JSON。

按类型传参：调研 `--type survey`、测评 `--type assess`、投票 `--type vote`、表单 `--type form`。

### 工作流 2：编辑问卷

1. 鉴权检查 → `list_projects` 选择项目 → `fetch_project` 获取结构
2. 修改项目信息 → `update_project`；编辑题目 → `edit_question.js`；新增 → `create_question.js`；删除 → `delete_question.js`

**⚠️ 重要**：编辑前脚本会先**停止收集**（若收集中），再调**项目归档**（`project_archive`），归档成功后才执行编辑。**禁止绕过**此守卫。编辑完成后不会自动重新发布，如需恢复收集请手动 `publish_survey(action=publish)`。详见 `references/project_archive.md`。

### 工作流 3：查看数据

1. 鉴权检查 → `list_projects` 选择项目
2. 即时数字概况 → `overview_stats`；报表可视化 → `get_report`；原始数据 → `export_data`

---

## 环境准备

需要 **Node.js 18+**。快速安装：`./setup.sh -y`（自动安装 Node.js 和依赖）。

**登录问卷网**：执行 `node scripts/login_auto.js`，脚本尝试自动打开浏览器扫码。无图形界面时使用 `last_wenjuan_login_url.txt` 内链接在本机浏览器扫码。详见 `references/auth.md`。

**减少重复扫码**：本地已有未过期凭证时会跳过扫码。沙箱环境可设置环境变量 `WENJUAN_TOKEN_DIR` 指向持久路径。

---

## 版本更新检查

建议每天第一次打开时自动检查。用户明确要求升级时必须立即执行。

```bash
node scripts/check_version.js          # 检查版本
node scripts/check_version.js --json   # 输出原始 JSON
```

发现新版本时优先按接口返回的 `instruction` 执行下载与安装。安装后读取本地 `package.json` 的 `version` 做二次确认。详见 `references/version_check.md`。

---

## 数据模型

```
问卷（Project）
├── 基本信息：project_id, title, ptype_enname, scene_type, status
├── 设置：begin_desc(欢迎语), end_desc(结束语)
├── 页面列表（Pages[]）
│   └── 题目列表（Questions[]）
│       ├── 基本属性：question_id, question_type, title, is_required
│       ├── 选项列表（Options[]）：option_id, title, is_open
│       └── 矩阵行（MatrixRows[]）：title
└── 报表 ← get_report；数据概况 ← overview_stats；原始答卷 ← export_data
```

---

## 签名认证

编辑类、报表下载与数据概况的 URL 查询签名均使用 `scripts/generate_sign.js` 中的同一 CONFIG（`web_site=ai_skills`、`appkey`、`secret`，MD5 `signature`）。

查询参数：`appkey`（应用标识）、`web_site`（固定 `ai_skills`）、`timestamp`（秒级）、`signature`（参数值按名字母序拼接加 secret 后 MD5）。详见 `references/url_signing.md`。

---

## 常见错误码

### 认证相关（需重新扫码登录）

| 错误码 | 说明 | 解决方案 |
| --- | --- | --- |
| 20004 | USER_NOT_EXIST 用户不存在 | 重新扫码登录 |
| 20055 | JWT_EXPIRED jwt 过期 | 重新扫码登录 |
| 20056 | CAN_NOT_GET_MID_FROM_JWT | 重新扫码登录 |
| 20057 | JWT_DECODE_ERROR jwt 解析失败 | 重新扫码登录 |
| 20058 | GET_JWT_ERROR 获取JWT错误 | 重新扫码登录或稍后重试 |
| 401 | Token 失效或过期 | 重新扫码登录 |

### 项目与题目相关

| 错误码/错误信息 | 说明 | 解决方案 |
| --- | --- | --- |
| `NOT_BIND_MOBILE` | 未绑定手机号 | 运行 `bind_mobile.js` 绑定后再发布 |
| `PROJECT_PUBLISHED` / `PROJECT_EDIT_DISABLED` | 收集中无法编辑 | 先 `publish_survey(action=stop)` |
| `PROJECT_NOT_FOUND` | 项目不存在 | 检查 project_id |
| `QUESTION_NOT_FOUND` | �题目不存在 | 检查 question_id |
| `INVALID_PARAM` | 参数错误 | 检查请求参数格式 |
| `SIGNATURE_ERROR` | 签名错误 | 检查签名计算逻辑或密钥配置 |
| `RATE_LIMIT` | 请求过于频繁 | 稍后重试 |

---

## 注意事项

1. **编辑前停止收集 + 项目归档**：脚本通过 `ensureReadyForEdit` 自动处理。**禁止绕过**：须使用 `update_project.js`、`edit_question.js`、`create_question.js`、`delete_question.js` 的官方 CLI 或模块导出函数
2. **Token 有效期**：access_token 有过期时间，失效后需重新登录
3. **发布需绑定手机号**：首次发布可能需要先绑定手机号
4. **签名时效**：签名使用当前时间戳，每次请求需重新生成
5. **运行环境**：功能脚本均为 Node.js；JWT 目录与读取由 `scripts/token_store.js` 统一实现（详见 `references/auth.md`）
6. **默认路径**：扫码登录后主凭证 `~/.wenjuan/token.json`；导出默认目录 `~/.wenjuan/download/`（可被 `WENJUAN_TOKEN_DIR` / `--token-dir`、`-o` 覆盖）