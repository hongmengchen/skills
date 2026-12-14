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

**SeekGoal 项目内的 `.agents/skills` 是唯一编辑源；本仓库只是公开分发副本。**
修改先在内部 SeekGoal 项目完成，检查命令覆盖和模拟用例并提交，再手动同步。
不要在此副本或全局安装目录直接维护 SeekGoal 技能。

在 SeekGoal 仓库的 `go` 目录生成、验证命令参考：

```sh
go run ./cmd/skill-docs
go test ./cmd/skill-docs
go run ./cmd/skill-docs --check
```

发布仓库维护的是普通、可审查的技能目录，**不在此仓库运行 skills.sh 安装来维护副本**。
skills.sh 的 `skills-lock.json` 用于 Agent 的安装环境；这里用 Git 提交和
`seekgoal-skills.json` 记录源版本，避免出现隐藏安装目录和两份技能。

先将源改动提交并推送到内部 SeekGoal GitLab。然后在本仓库手动同步（PowerShell 7）：

```powershell
glab auth login --hostname <company-gitlab-host>
./scripts/sync-seekgoal-skills.ps1 -GitLabHost <company-gitlab-host>
```

已有 glab 登录时无需再次登录。脚本通过 glab 的现有认证读取 GitLab，既不读取 token，
也不将其写入仓库。`-Project` 默认为 `sought/seekgoal`，`-Ref` 省略时读取远端默认分支；
如需同步已推送的开发分支或固定提交，可显式指定 `-Ref <ref>`。

脚本先把分支解析成固定 SHA，再分页读取清单内技能的全部文件并校验校验和。
只有 [seekgoal-skills.json](seekgoal-skills.json) 中批准的 11 项会被更新；
远端新增技能不会自动扩大范围，远端缺少批准技能或清单时会停止。
现有副本中已被源删除的文件会随对应技能更新一同移除，其他技能保持原样。

有本地 SeekGoal 修改时停止；其他技能的未提交修改不阻塞同步，也不会被改动。
全部下载完成后才替换目录，替换失败会回滚；回滚失败则保留备份并报告路径。
技能内容不变时不触碰文件或版本记录，不因无关的源提交制造发布变更。
旧版记录首次成功同步时会一次性补齐以下字段：

- `sourceRef`：选择的分支、标签或提交；
- `sourceRevision`：真正读取的完整源提交 SHA；
- `skills`：本仓库批准同步的技能清单；
- `skillHashes`：各技能的 SHA-256 内容摘要，覆盖按路径排序的全部文件及各文件 SHA-256。

摘要用于检测发布内容变化，与 skills.sh 安装锁的 `computedHash` 是不同字段。
脚本不会用本地 checkout 回退，必须先把这套技能的源清单与文件推送到所选远端 ref。
若套件尚未合入默认分支，可使用 `-Ref codex/seekgoal-cli-skills` 同步已发布的源分支；
合入后省略 `-Ref` 即读取默认分支。

同步只准备工作区，不自动提交或推送。核对公开 diff 后提交发布：

```sh
git diff --stat
git diff -- seekgoal-skills.json
git add -- seekgoal-skills.json skills/seekgoal-*
git commit -m "docs(skills): sync SeekGoal CLI skills"
git push
```

检查内容没有公司机器、内网地址、账号、客户资料或凭据。源提交记录不表示该分支已合入主线。
同步脚本的隔离检查可运行 `pwsh -File ./scripts/test-sync-seekgoal-skills.ps1`，不访问真实 GitLab。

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
