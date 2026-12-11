# Agent skills

面向编码 Agent 的操作技能，支持通过 [skills.sh](https://skills.sh) 安装。
现有工具技能保留在各自目录；SeekGoal CLI 套件统一使用 `seekgoal-` 前缀。

## SeekGoal CLI

一次安装完整套件，之后每次只需引用 **seekgoal-use**。入口会按目标读取配套技能，
不用手动选择多个 skill。只安装入口不会自动安装它的依赖。

| Skill | 职责 |
| --- | --- |
| [seekgoal-use](seekgoal-use/SKILL.md) | 背景、连接、身份、能力发现与技能路由 |
| [seekgoal-task](seekgoal-task/SKILL.md) | 任务管理、进度、归档、讨论和结果 |
| [seekgoal-execute](seekgoal-execute/SKILL.md) | 派发、观察、继续、重试、取消和评审 |
| [seekgoal-deliver](seekgoal-deliver/SKILL.md) | 交付、MR、CI、冲突与合并 |
| [seekgoal-workspace](seekgoal-workspace/SKILL.md) | 工作区、版本、脑图、参考与 Provider 配置 |
| [seekgoal-resource](seekgoal-resource/SKILL.md) | Agent、Harness 绑定、仓库和远端分支清理 |
| [seekgoal-knowledge](seekgoal-knowledge/SKILL.md) | 知识、标签、公司技能版本与工作区启用 |
| [seekgoal-best-practices](seekgoal-best-practices/SKILL.md) | 公司技术栈与仓库技术图谱 |
| [seekgoal-develop](seekgoal-develop/SKILL.md) | 跨机器开发轮次与提示词计划 |
| [seekgoal-test](seekgoal-test/SKILL.md) | 测试环境/账号、验收轮次与反馈 |
| [seekgoal-machine](seekgoal-machine/SKILL.md) | 本机安装、注册、运行维护与升级 |

先查看可安装技能：

```sh
npx skills add hongmengchen/skills --list
```

为当前用户的 Codex 安装完整套件（其他 Agent 替换 `--agent`）：

```sh
npx skills add hongmengchen/skills --skill 'seekgoal-*' --agent codex --global --copy -y
```

也可以交互执行 `npx skills add hongmengchen/skills --global`，选择上述全部 11 项。
在要求使用 pnpm 的项目外运行安装器。安装 skill 不会安装 SeekGoal CLI 或授予平台权限。
后续通过 `npx skills update --global` 更新全局技能。

旧 `seekgoal`、`seekgoal-orchestrator` 不会自动改名；确认新套件可用后，
按安装器帮助移除旧的全局技能，避免旧指引继续触发。

## SeekGoal 源头与发布规则

**SeekGoal 项目内的 `.agents/skills` 是唯一编辑源；本仓库只是公开分发副本。**
修改先在内部 SeekGoal 项目完成，检查命令覆盖和模拟用例并提交，再手动同步。
不要在此副本或全局安装目录直接维护 SeekGoal 技能。

在 SeekGoal 仓库的 `go` 目录生成、验证命令参考：

```sh
go run ./cmd/skill-docs
go test ./cmd/skill-docs
go run ./cmd/skill-docs --check
```

提交源改动后，从 SeekGoal 仓库根目录手动同步（需要 PowerShell 7）：

```powershell
./scripts/sync-cli-skills.ps1 -Target C:/2-code/hmck/skills
./scripts/sync-cli-skills.ps1 -Target C:/2-code/hmck/skills -Check
```

脚本只复制源清单内的技能，不自动提交、推送或删除其他文件。
[seekgoal-skills.json](seekgoal-skills.json) 记录本次同步的源提交与套件清单。
核对公开 diff 没有公司机器、内网地址、账号、客户资料或凭据，再提交发布。
源提交记录仅说明取自哪个版本，不表示该分支已合入内部主线。
