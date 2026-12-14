# Skills

[![skills.sh](https://skills.sh/b/hongmengchen/skills)](https://skills.sh/hongmengchen/skills)

一组可复用的 Agent Skills，帮助 AI Agent 理解工具、遵循工作流并完成实际任务。
技能以 `SKILL.md` 和配套资源组织，可用于支持 Agent Skills 的不同 harness，包括
Codex、Claude Code 等；具体加载方式和功能以各 harness 为准。

浏览[技能目录](http://skills.hmck.me/)或直接查看仓库中的技能目录。
现有工具技能保留在各自目录；SeekGoal CLI 套件统一使用 `seekgoal-` 前缀。

## 安装与使用

使用 [Skills CLI](https://github.com/vercel-labs/skills) 浏览并安装技能：

```sh
npx skills add hongmengchen/skills --list
npx skills add hongmengchen/skills
```

安装时按提示选择技能和目标 harness。默认安装到当前项目；添加 `--global` 可安装到
用户目录。也可以按目标 harness 的约定手动安装技能目录，并保留其中的相对路径和配套文件。
支持的目标及安装路径参见 [Skills CLI 文档](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)。

## SeekGoal CLI

一次安装完整套件，之后每次只需引用 **seekgoal-use**。入口会按目标读取配套技能，
不用手动选择多个 skill。只安装入口不会自动安装它的依赖。

| Skill | 职责 |
| --- | --- |
| [seekgoal-use](skills/seekgoal-use/SKILL.md) | 背景、连接、身份、能力发现与技能路由 |
| [seekgoal-feedback](skills/seekgoal-feedback/SKILL.md) | 客户反馈与跟进 |
| [seekgoal-remote-machine](skills/seekgoal-remote-machine/SKILL.md) | 远端机器诊断与维护 |
| [seekgoal-ui-design](skills/seekgoal-ui-design/SKILL.md) | SeekGoal 界面设计 |
| [seekgoal-worklog](skills/seekgoal-worklog/SKILL.md) | 工作动态、项目近况与助手代记 |
| [seekgoal-task](skills/seekgoal-task/SKILL.md) | 任务管理、进度、归档、讨论和结果 |
| [seekgoal-execute](skills/seekgoal-execute/SKILL.md) | 派发、观察、继续、重试、取消和评审 |
| [seekgoal-deliver](skills/seekgoal-deliver/SKILL.md) | 交付、MR、CI、冲突与合并 |
| [seekgoal-workspace](skills/seekgoal-workspace/SKILL.md) | 工作区、版本、脑图、参考与 Provider 配置 |
| [seekgoal-resource](skills/seekgoal-resource/SKILL.md) | Agent、Harness 绑定、仓库和远端分支清理 |
| [seekgoal-knowledge](skills/seekgoal-knowledge/SKILL.md) | 知识、标签、公司技能版本与工作区启用 |
| [seekgoal-best-practices](skills/seekgoal-best-practices/SKILL.md) | 公司技术栈与仓库技术图谱 |
| [seekgoal-develop](skills/seekgoal-develop/SKILL.md) | 跨机器开发轮次与提示词计划 |
| [seekgoal-test](skills/seekgoal-test/SKILL.md) | 测试环境/账号、验收轮次与反馈 |
| [seekgoal-machine](skills/seekgoal-machine/SKILL.md) | 本机安装、注册、运行维护与升级 |

先查看可安装技能：

```sh
npx skills add hongmengchen/skills --list
```

为当前用户安装完整套件，并按提示选择目标 harness：

```sh
npx skills add hongmengchen/skills --skill 'seekgoal-*' --global
```

安装 skill 不会安装 SeekGoal CLI 或授予平台权限。
后续更新再次执行上面的安装命令，只选择 `seekgoal-*`，不会顺带更新其他工具技能。

旧 `seekgoal`、`seekgoal-orchestrator` 不会自动改名；确认新套件可用后，
按安装器帮助移除旧的全局技能，避免旧指引继续触发。

## SeekGoal 源头与发布规则

公司 SeekGoal 仓库默认分支的 `.agents/skills` 与 `.agents/seekgoal-cli-skills.json` 是 SeekGoal 系列技能的唯一维护源。个人仓库的 `skills/seekgoal-*` 是通过 skills.sh 安装后生成的分发副本。其他技能仍在本仓库维护。

PowerShell 7 中执行以下命令，使用已配置的 GitLab SSH 权限检出默认分支，通过 skills.sh 安装清单内全部技能，再更新分发副本和来源版本记录。

```powershell
pwsh -File ./scripts/install-seekgoal-skills.ps1
npm run build
```

同步后检查差异并提交发布。源头删除文件时脚本会停止并列出差异，避免覆盖或删除本地独有文件。临时目录会在命令完成时显示，确认不再需要时可自行清理。

公司仓库中使用 `go -C go run ./cmd/skill-docs` 更新命令参考，并通过 `go -C go test ./cmd/skill-docs` 与 `go -C go run ./cmd/skill-docs --check` 验证。

## 仓库检查

CI 在 Windows 和 Linux 上运行同步脚本测试、技能结构检查和隔离安装检查，
技能 Markdown 的修改也会触发。结构检查验证技能清单、YAML 元数据、名称和本地相对链接。
安装检查从当前工作区复制 `seekgoal-*` 到临时项目，核对清单、文件内容和相对链接；
不会安装到全局目录。测试固定使用 `skills@1.10.1`，不发送安装统计。

本地需要 Python 3.12、Node.js 22.20 以上和 PowerShell 7：

```sh
python -m pip install PyYAML==6.0.3
python scripts/test-check-skills.py
python scripts/check-skills.py
pwsh -File scripts/test-sync-seekgoal-skills.ps1
python scripts/test-install-skills.py
```

安装检查需要访问 npm registry；它测试当前工作区，发布后的公开地址仍需按下节检查。

需要在提交前自动运行结构检查时，先安装上述 Python 依赖，再在仓库中运行 `npm ci`。
这会安装 Husky 并启用 `.husky/pre-commit`；钩子检查当前工作区中的技能文件，
包括尚未暂存的修改。完整同步和安装检查仍由 CI 执行。

## 发布后的安装与索引

发布后，从公开 GitHub 地址在独立临时目录运行 skills.sh 的项目级安装，
仅选择 `seekgoal-*`，验证完整套件与相对链接；完成后删除整个临时安装目录。
不要加 `--global`，也不要在本分发仓库内安装，因此不会改变用户全局技能或留下安装锁。

保持 skills CLI 默认的匿名安装统计开启，正常安装可供 skills.sh 发现这套公开技能；
索引采集和展示时间由平台决定，不能以安装成功声称索引已展示。
参见 [Skills CLI 的统计说明](https://skills.sh/docs/cli#telemetry)。

## 技能目录网站

技能位于 `skills/`，网站源码位于 `src/`。构建时读取 `metadata.category`
生成分类索引，静态产物写入不纳入版本控制的 `dist/`。运行 `npm install` 后，使用 `npm run dev`
本地预览，或运行 `npm run build` 构建。
Pages 的发布源需在仓库 Settings → Pages 中选择 **GitHub Actions**。

## 参与和许可

欢迎通过 Issue 或 Pull Request 反馈和改进，提交前请阅读 [贡献指南](CONTRIBUTING.md)。
安全问题请参见 [安全政策](SECURITY.md)。本仓库采用 [MIT License](LICENSE)。
