# Skills

[![skills.sh](https://skills.sh/b/hongmengchen/skills)](https://skills.sh/hongmengchen/skills)

一组可复用的 Agent Skills，帮助 AI Agent 理解工具、遵循工作流并完成实际任务。
技能以 `SKILL.md` 和配套资源组织，可用于支持 Agent Skills 的不同 harness，包括
Codex、Claude Code 等；具体加载方式和功能以各 harness 为准。

浏览[技能目录](https://skills.hmck.me/)或直接查看仓库中的技能目录。

## 安装与使用

使用 [Skills CLI](https://github.com/vercel-labs/skills) 浏览并安装技能：

```sh
npx skills add hongmengchen/skills --list
npx skills add hongmengchen/skills
```

安装时按提示选择技能和目标 harness。默认安装到当前项目；添加 `--global` 可安装到
用户目录。也可以按目标 harness 的约定手动安装技能目录，并保留其中的相对路径和配套文件。
支持的目标及安装路径参见 [Skills CLI 文档](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)。

## 仓库检查

CI 在 Windows 和 Linux 上运行技能结构检查和隔离安装检查，
技能 Markdown 的修改也会触发。结构检查验证技能目录、YAML 元数据、名称和本地相对链接。
安装检查将 `skills/` 下的全部技能安装到临时项目，核对技能列表、文件内容和相对链接，
不会安装到全局目录。测试固定使用 `skills@1.10.1`，不发送安装统计。

本地需要 Python 3.12 和 Node.js 22.20 以上。

```sh
python -m pip install PyYAML==6.0.3
python scripts/test-check-skills.py
python scripts/check-skills.py
python scripts/test-install-skills.py
```

安装检查需要访问 npm registry；它测试当前工作区，发布后的公开地址仍需按下节检查。

需要在提交前自动运行结构检查时，先安装上述 Python 依赖，再在仓库中运行 `npm ci`。
这会安装 Husky 并启用 `.husky/pre-commit`；钩子检查当前工作区中的技能文件，
包括尚未暂存的修改。CI 还会执行隔离安装检查。

## 发布后的安装与索引

发布后，从公开 GitHub 地址在独立临时目录运行 skills.sh 的项目级安装，
选择本次发布的技能及其依赖，验证文件内容和相对链接。完成后清理临时项目。
不要加 `--global`，也不要在本分发仓库内安装，因此不会改变用户全局技能或留下安装锁。

保持 skills CLI 默认的匿名安装统计开启，正常安装可供 skills.sh 发现这套公开技能；
索引采集和展示时间由平台决定，不能以安装成功声称索引已展示。
参见 [Skills CLI 的统计说明](https://skills.sh/docs/cli#telemetry)。

## 上游自动同步

部分工具类 skill（例如 `git-branch-manager-use`、`harness-sessions-use`、`skill-stats-use`）的唯一真相源位于各自工具仓库的 `skills/<name>/`，本仓库中的同名目录为自动同步的分发副本：

- 同步来源配置在 `sync-sources.json`，最近同步的仓库、提交和摘要记录在 `sync-manifest.json`。
- `.github/workflows/sync-skills.yml` 支持上游仓库 `repository_dispatch`（`skill-updated`）、每日定时拉取和手动 `workflow_dispatch`，通过校验后自动创建/更新 PR，不会绕过 CI 直推 `main`。
- 修改这类 skill 请前往对应的上游工具仓库提交；本仓库 CI 仅在 `skills/` 目录上运行校验与站点构建。
- 若需启用“合入即触发”及自动 PR 上的完整 CI 触发，请在各相关仓库配置仅限 `hongmengchen/skills` 最小权限的 Secret `SKILLS_SYNC_TOKEN`（推荐 GitHub App 或 fine-grained PAT）；未配置时上游触发器会安全跳过，由本仓库每日定时同步兜底。

## 技能目录网站

技能位于 `skills/`，网站源码位于 `src/`。构建时读取 `metadata.category`
生成分类索引，静态产物写入不纳入版本控制的 `dist/`。运行 `npm install` 后，使用 `npm run dev`
本地预览，或运行 `npm run build` 构建。
合并到 `main` 后，GitHub Actions 构建并部署到 Cloudflare Workers。

## 参与和许可

欢迎通过 Issue 或 Pull Request 反馈和改进，提交前请阅读 [贡献指南](CONTRIBUTING.md)。
安全问题请参见 [安全政策](SECURITY.md)。本仓库采用 [MIT License](LICENSE)。
