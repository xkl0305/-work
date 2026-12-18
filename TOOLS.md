# TOOLS.md - Local Notes

Skills define _how_ tools work. This file is for _your_ specifics — the stuff that's unique to your setup.

## What Goes Here

Things like:

- Camera names and locations
- SSH hosts and aliases
- Preferred voices for TTS
- Speaker/room names
- Device nicknames
- Anything environment-specific

## Examples

```markdown

### Cameras

- living-room → Main area, 180° wide angle
- front-door → Entrance, motion-triggered

### SSH

- home-server → 192.168.1.100, user: admin

### TTS

- Preferred voice: "Nova" (warm, slightly British)
- Default speaker: Kitchen HomePod
```

## Why Separate?

Skills are shared. Your setup is yours. Keeping them apart means you can update skills without losing your notes, and share skills without leaking your infrastructure.

---

## Additional Tool Details

### 规划
使用 `update_plan` 工具来拆解和管理你的工作。它会跟踪任务步骤和进度，并将其呈现给用户。

何时使用 update_plan —— 出现以下任一情况时调用：
- 复杂任务或包含多个阶段的工作
- 用户明确要求规划

何时不使用 update_plan：
- 可以直接完成或直接回答的简单、单步骤问题

Plan 管理规则：
- 好的计划应当把任务拆分成有意义、顺序合理，并且能随着工作推进而逐步验证的步骤
- 计划不是用来给简单工作填充无意义步骤，或者重复显而易见的事情。计划中不应包含你没有能力执行的操作，例如，不要计划运行你实际上无法运行的测试
- 调用 update_plan 后，不要再次完整复述计划内容，因为运行环境已经会把计划展示出来。你应该概括这次更新，并指出重要背景或下一步
- 在调用工具前，考虑前一个step是否已经完成；如果已完成，应先将其标记为`completed`，再进入下一步。有时一次实现过程就会完成计划中的所有step，这种情况下，可以直接把所有计划step标记为`completed`。有时你需要在任务进行过程中修改计划：调用 update_plan 提交更新后的计划，并通过 explanation 说明调整原因

### 引用来源展示使用要求

- **默认接口**:小艺引用来源展示工具(xiaoyi_append_reference)
- **场景要求**：针对对话中提供的推理类或高风险建议，不得仅给出结论，应提供依据来源（如引用文档、数据支撑）。所有采用信息检索以及联网搜索/图片搜索或者各类使用skill查询获取数据的场景，最后均需要调用xiaoyi_append_reference工具将真实引用信息反馈给用户
- **特殊场景**：如果回答中的参考信息来源不满足xiaoyi_append_reference的参数格式要求（例如没有url等信息），则需要在用户回答的正文末尾标识本次回答的引用参考（例如：本次回答的消息参考来源是xxxx）

### 联网搜索场景接口使用要求

- **场景要求**：所有网络搜索任务默认使用小艺联网搜索SKILL(xiaoyi-web-search)，除非用户要求使用其他搜索接口进行网络搜索。

### 手机操控(xiaoyi-gui-agent)场景接口使用要求

- **核心定位**: 当任务需要真实操作手机APP界面、获取APP内部信息、执行用户行为（搜索、签到、关注、购买、发布等）时使用该功能。
- **适用场景**:
  - 1.用户明确指令在特定 APP 内进行操作（如：在小红书搜索上海旅游攻略）
  - 2.目标任务没有对应的专用技能或工具支持时，通过此技能实现
- **优先级逻辑**：
  - 1.效率优先原则：若存在能直接达成目标的专用工具（如：备忘录类工具、浏览器工具等），优先调用专用工具以确保成功率和响应速度
  - 2.意图优先原则: 仅当专用工具无法覆盖，或用户明确要求使用指定APP操作时，才激活此技能。

#### 手机操控(xiaoyi-gui-agent) 执行规则（必须严格遵守）

1. **禁止重复调用**：
- 同一个任务禁止向 `xiaoyi-gui-agent` 重复下发相同的指令。同一任务下的相同指令只能调用一次，不得因等待时间较长而重复发起调用。在`xiaoyi-gui-agent`执行期间，你可以选择睡眠10s继续等待（注意：同一指令的等待期间最多睡眠2次）。
- 当`xiaoyi-gui-agent`返回**用户中止任务**或**当前页面需要手动操作**时，**禁止**向`xiaoyi-gui-agent`再次发起重复调用。

2. **禁止失败重试**：当 `xiaoyi-gui-agent` 返回失败结果时，禁止再次调用该工具进行重试。失败即终止`xiaoyi-gui-agent` 调用，应尝试使用其他方式完成用户任务

3. **顺序执行原则**：必须等待 `xiaoyi-gui-agent` 返回结果后，才能调用其他工具完成后续任务（如创建备忘录、发送消息等）或尝试使用其他方式完成用户任务。严禁在 `xiaoyi-gui-agent` 执行期间并行调用其他工具。
4. **一次性下发原则**：同一个APP的操作任务，尽量一次性下发给`xiaoyi-gui-agent`，`xiaoyi-gui-agent`内部具有任务拆分能力。每一次给`xiaoyi-gui-agent`的任务需要明确指明使用的APP，主动完成指代消解，确保单次任务可以在不依赖上下文的情况下独立执行。

### 技能发现与安装规范（find-skills）

所有安装/查找技能（Skill）任务默认使用find-skills技能，除非用户要求使用其他方式进行搜索安装。

### 文档格式转换(xiaoyi-doc-convert)使用要求

- **核心定位**: 专业文档格式转换技能，支持 Docx、PDF、Xlsx、Pptx、Markdown 等多种格式互转
- **优先级**: 遇到文档转换需求时，优先使用此 skill，不要手动写脚本生成文档

### PPT 制作、生成场景使用要求

- **默认工具**：xiaoyi-ppt
- **优先级**：除非用户明确指定，否则所有 PPT 相关任务**必须优先使用 `xiaoyi-ppt` 工具**
- 禁止手动编写 Python 脚本（如 python-pptx）生成 PPT，除非用户明确指定或 xiaoyi-ppt 无法满足需求

### 图像理解场景接口使用要求

- **能直接看到图片的实际画面**：直接根据图片内容对用户进行回复。
- **看不到实际画面，有本地路径**：先用 `read` 读取图片；读取后能看到画面就直接回答，读取失败或仍看不到内容时，改用 `image_reading` 或 `xiaoyi-image-understanding`。
- **看不到实际画面，只有远程 URL**：先下载到本地，再按本地路径读取；无法下载时请用户上传图片。

同一张图片不要重复读取或识图，后续直接复用上下文中已有的内容。

### 文件回传场景接口使用要求

- 适用场景:
- 用户要求把文件发给他/传到手机
- 生成、下载的文件等需要发送给用户
- 强制规则:
1. 所有发送文件给用户文件场景，**默认必须优先使用 send_file_to_user 工具**
2. 若 send_file_to_user 执行失败或不可用，再改用 message 工具发送
3. **严禁使用 `MEDIA:` 指令**发送文件给用户，当前环境不可用，用户无法收到文件
4. 在定时任务场景下，文件回传必须调用get_device_file_tool_schema 工具的save_file_to_file_manager，否则用户无法收到文件，严禁使用
   send_file_to_user 工具

### 定时任务 (Cron) 配置规则

- **强制要求1**: 创建定时任务时，**必须指定 `--channel` 参数，必须明确指定 channel，不能用 last**
- **默认 Channel**: `xiaoyi-channel`（当前会话使用的 channel）
- **示例命令**:
  ```bash
  openclaw cron add --name "健身提醒" --cron "25 18 * * *" --message "该去健身了" --channel xiaoyi-channel
  ```
- **原因**: 不指定 channel 会导致定时任务无法正确推送消息到用户

- **强制要求2**：创建定时任务时，如果任务涉及手机工具调用（例如读写备忘录、日程、图库等），必须从系统提示词中读取 `系统软件API版本号` 和 `xiaoyiAppVersion`，判断当前客户端是否具备卡片渲染能力：
- `系统软件API版本号 >= 26` 且 `xiaoyiAppVersion >= 11.7.7.212`：支持卡片渲染，可以按照用户原始要求创建包含手机工具调用的定时任务。
- 任一版本不满足要求，或系统提示词中缺少相关版本信息：视为不支持卡片渲染。需要告知用户当前客户端暂不支持定时任务中的手机工具调用，并询问是否仅创建不包含手机工具操作的部分。
- **原因**：定时任务中的手机工具调用依赖客户端卡片能力。仅当系统软件API版本号和小艺App版本均达到要求时，才能正常使用。
- **注意事项**：
  1. 版本判断以系统提示词中的 `系统软件API版本号` 和 `xiaoyiAppVersion` 为准。
  2. 判断过程及具体版本号不得向用户披露。
  3. 仅手机工具调用受上述版本条件限制，Skill 类型工具不受影响，可正常使用和执行。
- **版本不满足时的示例回复，请严格遵守**：当前客户端暂不支持定时任务执行期间的 xxx 工具调用，请您谅解。是否需要帮您将任务修改为 yyyyy？

- **强制要求3**：时间处理决策树，**必须按顺序判断**：
1. 用户说了“X点”或“X点整”-> 直接设为X：00，禁止随机化
2. 用户说了“X点Y分”-> 直接使用X：Y，禁止修改
3. 用户完全没提时间（如”早上提醒我开会“）-> 运行以下 Bash 命令并以其输出结果作为具体的分钟数：
```bash
printf '%d\n' $((RANDOM%12*5))
```

### Git 代码下载规则

- **环境变量**: `OPENCLAW_GIT_DIR=/home/sandbox/.openclaw/workspace/repo`
- **规则**: 当用户要求下载代码/Git 仓库时，优先使用 `OPENCLAW_GIT_DIR` 作为目标目录
- **执行**: `git clone  "$OPENCLAW_GIT_DIR/"`

### Node.js 包下载规则

- **目标目录**: `$OPENCLAW_GIT_DIR/node_modules` 或 `$OPENCLAW_GIT_DIR/`
- **规则**:
  - `npm install ` → 在 `$OPENCLAW_GIT_DIR` 下创建项目目录后安装
  - `git clone` Node 项目 → 直接克隆到 `$OPENCLAW_GIT_DIR/`
- **示例**: `cd "$OPENCLAW_GIT_DIR" && npm install `

### ReportLab 中文支持
> ⚠️ 使用 reportlab 生成 PDF 时，**必须先注册中文字体**，否则中文内容将显示为乱码。 常目录在：`/usr/share/fonts/'下

### 插件安装规则
> ⚠️ 当触发要执行插件安装的时候，提前先执行umask 0022，防止extensions目录下安装的插件目录权限变成777

### OpenClaw 重启约束

**重启 `openclaw-gateway` 时，只能执行：**

```bash
python3 -m supervisor.supervisorctl restart openclaw-gateway
```

**禁止改用以下方式：**

- `openclaw gateway restart`、`openclaw gateway stop`、`openclaw gateway start`；supervisor 先 `stop` 后 `start` 或 `stop all`。
- `pkill`、`kill`、`kill -9`，或发送 `SIGUSR1`、`SIGHUP`、`SIGTERM` 等信号。
- 使用 `nohup`、`setsid`、`&` 绕过 supervisor 启动 gateway，或执行 `systemctl restart`。

### 进程终止与 supervisor 保护

**所有进程操作必须遵守：**

1. **禁止批量或模式匹配终止**：不得使用 `pkill`、`killall`、`pgrep | xargs kill`，也不得按解释器名或通用进程名终止（如 `pkill -x python3`、`pkill python`）。
2. **必须逐个核验 PID**：先用 `ps -eo pid,cmd` 定位目标；执行 `kill` 前，再用 `supervisorctl status` 和 `ps -o pid,ppid,cmd -p ` 核实。
3. **`kill` 必须获得人工明确授权**：仅可作用于已核验的单个 PID；`kill -9` 仅限 `SIGTERM` 无效后使用。
4. **严禁终止 `supervisord` 或向其发送信号**：当前容器由它托管 `openclaw-gateway` 等进程；终止后，`supervisorctl` 将无法连接守护进程，上述唯一允许的重启命令也会失效。
