---
name: seekgoal-use
description: >-
  SeekGoal CLI 的统一入口。用户提到 SeekGoal、任务、执行、交付、工作区、Agent、
  仓库、测试反馈、知识、技能或机器维护时先读本 skill，再按实际目标加载对应的
  seekgoal-* skill。用户只需引用 seekgoal-use；它负责背景、连接、身份、能力发现和路由。
metadata:
  category: seekgoal
---

# 使用 SeekGoal CLI

SeekGoal 是公司内部的协作与执行平台。Tenant 当前代表一家公司；Workspace
划分协作范围；Repository 是公司共享资产。Task 是需求，Action 是一次执行，
Thread 保存讨论和结果。Agent 是逻辑执行者，Harness 是执行运行时，Machine
运行 Daemon。创建 Task 不代表已经开始执行，也不要把 Action 成功当成已交付或已上线。

## 从这里开始

1. 确认用户目标和已有授权，保留用户给出的任务、工作区、执行和仓库 ID。
2. 运行 `seekgoal version`、`seekgoal --help`，再看目标子命令的 `--help`。
   skill 是当前源码的操作指南；安装版本的帮助和 Service 的校验决定实际可用能力。
3. 运行 `seekgoal config show` 确认连接与默认范围；需要 Human 身份时用
   `seekgoal auth status`。服务地址使用公司提供的值，不猜测地址或试用开发凭据。
4. 按下表读取相关 skill 的完整 `SKILL.md`，再按需读它的参考文件。
   使用已安装技能列表解析名称；也可读取相对本目录的 `../<skill-name>/SKILL.md`。
   只引用入口不会自动安装其他技能：应一次安装完整套件。缺少配套 skill 时说明缺失，
   不要假称已读取；当前命令的帮助仍可用于能力发现。
5. 先读取资源确认目标，再执行授权范围内的操作并回读结果。

## 按目标加载

| 目标                                                     | Skill                                                          | 拥有的命令范围                                               |
| -------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------ |
| 背景、连接、登录、跨设备提示词                           | 本 skill                                                       | `version`、`auth`、`config`、`tenant`、`prompt`              |
| 工作动态、项目近况                                       | [seekgoal-worklog](../seekgoal-worklog/SKILL.md)               | 工作动态与项目近况                                           |
| 客户反馈与跟进                                           | [seekgoal-feedback](../seekgoal-feedback/SKILL.md)             | 客户反馈                                                     |
| 查建改任务、进度、归档、交付文件和链接、讨论、提问和结果 | [seekgoal-task](../seekgoal-task/SKILL.md)                     | `task` 基础管理、`task deliverable`、`task commit`、`thread` |
| 派发、规划、继续、等待、取消和评审                       | [seekgoal-execute](../seekgoal-execute/SKILL.md)               | `task run/review`、`action`，交付操作除外                    |
| Agent 代码交付、MR、CI、冲突和合并                       | [seekgoal-deliver](../seekgoal-deliver/SKILL.md)               | `task delivery*`、`task mr/conflict`、`action ops`           |
| 工作区、版本、脑图、参考链接、Provider 与上下文          | [seekgoal-workspace](../seekgoal-workspace/SKILL.md)           | `ws`，skills 除外；`provider`                                |
| Agent、Harness 绑定、仓库与分支清理                      | [seekgoal-resource](../seekgoal-resource/SKILL.md)             | `agent`、`harness`、`repository`，technology 除外            |
| 灵感知识、共享标签、公司技能与工作区启用                 | [seekgoal-knowledge](../seekgoal-knowledge/SKILL.md)           | `knowledge`、`skill`、`ws skills`                            |
| 公司技术栈及仓库采用情况                                 | [seekgoal-best-practices](../seekgoal-best-practices/SKILL.md) | `best-practice`、`repository technology`                     |
| 发布跨机器开发轮次与提示词计划                           | [seekgoal-develop](../seekgoal-develop/SKILL.md)               | `dev`                                                        |
| 测试环境、账号、验收轮次与反馈                           | [seekgoal-test](../seekgoal-test/SKILL.md)                     | `test`                                                       |
| 本机安装、注册、启动、升级与排障                         | [seekgoal-machine](../seekgoal-machine/SKILL.md)               | `machine`、`tui` 的使用边界                                  |

多个目标可顺序加载多个 skill。完整执行与交付通常是 task → execute → deliver，
已有任务无需重建。全部命令及其唯一归属见 [命令索引](references/command-index.md)。
UI 设计、源码命名、远端 SSH 和 DSH 桥接属于项目专用技能，不是本 CLI 套件的依赖。

## 身份与连接

- 本地操作员用 `seekgoal auth login` 登录 Human；设备授权需要人类完成时，
  给出 CLI 返回的登录指引。无浏览器可用 `--no-browser`，不索取密码或 token。
- Daemon 中的执行 Agent 使用注入的 `SEEKGOAL_AGENT_KEY`，不要读取、复制或回显。
  普通命令的自动身份优先级是 Agent Key → 已配置 API Key → 已登录 Human。
  `--as human` 显式选择已登录 Human，`--as agent` 要求 Agent Key。
- 管理类命令会强制使用已登录 Human；具体以帮助及 Service 权限为准。
  Human 身份要求是一种认证要求，不代表每次都要再问用户一次。
  已授权的操作继续完成；执行 Agent 不得借本机 Human 登录替自己交付或合并。
- Human 讨论使用 `--as human` 和 `thread post --human`。注入 Agent Key 的环境
  不应切成 Human 来伪造讨论；`--result`、`--question` 只能使用当前执行 Agent 身份。
- `config set` 保存默认 `--url`、`--tenant`、`--workspace`、`--agent`。
  环境变量 `SEEKGOAL_URL`、`SEEKGOAL_TENANT`、`SEEKGOAL_WORKSPACE`、
  `SEEKGOAL_AGENT` 覆盖保存值；显式命令参数优先。未指定地址时，部分命令可采用
  已安装 Machine 的服务地址，最终默认是本地开发服务；操作前确认实际目标。
- `tenant list` 仅发现现有公司，不据此创建或切换公司。Human ID 是 Seekbase
  Identity UUID；从 CLI 的实际响应取 ID，不按名称猜测身份。

## 可靠操作规则

- 对支持结构化输出的命令使用 `--json`，同时检查退出码和响应内容。部分本机命令
  只输出文本；测试账号的 JSON 可能含密码，先读 `seekgoal-test` 的例外。
- ID、可选参数、枚举、超时与文件输入能力从目标命令帮助取得。不存在通用
  `@file` 语法；只有帮助声明 `--file`、`--description-file` 或 stdin 时才使用。
  PowerShell 可用 `--description (Get-Content -LiteralPath './brief.md' -Raw)`；
  Bash 可用 `--description "$(cat ./brief.md)"`。不要把命令替换当成跨 shell 语法。
- `set` 常替换完整集合；先读现值，优先用已有的 `add/remove` 做增量操作。
  有 `--dry-run` 时可预览；它不预留资源，也不保证实际执行成功。
- 需要 `--yes` 的操作在核对对象、影响和本次授权后传入。CLI 确认参数不扩大授权。
- 409 时重读并重新核对差异。写请求超时不等于失败；先查任务、执行、交付或 MR
  是否已存在，再按该命令的幂等规则重试，不生成新请求 ID 盲目重发。
- 使用 CLI 已有功能，不绕过它手改数据库、读取凭据或调用私有 API。
  CLI 不支持的功能明确说明，不发明命令。升级 CLI 也应先检查机器是否空闲。
- 报告实际资源 ID、状态、结果及尚未完成的环节；不输出凭据、原始环境或含密码的文件。

## 跨设备提示词

`seekgoal prompt publish --file ./prompt.md --json` 发布提示词并返回另一台设备可用的
`seekgoal prompt copy <code>`。后者会写入本机系统剪贴板；只在用户要求传递提示词时使用。
传递内容应自包含且不含秘密。使用相同公司服务和有权访问的 Human 登录；代码有效性
以服务响应为准。这不会创建 Task，也不会自动启动 Action。

本 skill 所有辅助命令的参数见 [连接与提示词命令参考](references/commands.md)。
