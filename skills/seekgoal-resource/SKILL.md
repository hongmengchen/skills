---
name: seekgoal-resource
description: >-
  使用 SeekGoal CLI 查询机器/Harness，创建与维护 Agent、工作区 Harness 绑定、
  公司 Repository、仓库级凭据、开发基线及安全的远端分支清理。由 seekgoal-use 加载。
metadata:
  category: seekgoal
---

# 执行资源

先应用 `seekgoal-use`。完整参数见 [命令参考](references/commands.md)。
Agent 与 Repository 管理使用 Human；Harness 实时状态用于发现执行资源，
不是直接给任意进程发送指令的接口。

## 发现与绑定

```sh
seekgoal harness list --machines --json
seekgoal harness list --json
seekgoal harness realtime <harnessId> --json
seekgoal agent list --json
seekgoal agent get <agentId> --json
seekgoal agent harness list <agentId> --json
seekgoal agent create --name "执行代理" --json
seekgoal agent harness add <agentId> --harness <harnessId> --workspace <workspaceId> --json
```

Agent、Harness、Machine 与模型分别是不同资源。先核对 Machine、在线状态、Harness
类型和 Workspace 绑定，再选择执行。DeepSeek 原生历史可读不代表能运行 Action。
更新 Agent 名称用 agent update；更新绑定目录、默认模型与备注用 agent harness update，
二者不可混用。`remove` 用 bindingId，不把 harnessId 当绑定 ID。

`--cwd` 是目标机器目录，不是本机目录；仓库执行由 Daemon 创建 checkout，
不要随意设置 cwd 以绕开它的限制。删除 Agent 或绑定前检查仍被使用的资源，
保留服务拒绝原因，确认后使用帮助要求的 `--yes`。

## 公司仓库

```sh
seekgoal repository list --json
seekgoal repository create --remote-url <cloneUrl> --gitlab-token-env <LOCAL_TOKEN_ENV> --json
seekgoal repository update <repositoryId> --base-branch <branch> --dry-run --json
```

真实名称从 GitLab 获取，可设置显示名；不要求用户手填“真实名称”。
Repository 不属于单个 Workspace；工作区选用仓库用 `seekgoal-workspace`。
GitLab 登录 OAuth 仅用于登录与项目发现，执行、push、MR 使用单独验证的仓库级 token。
凭据来自 `--gitlab-token-env` 或 `--gitlab-token-stdin`，不进参数明文或报告。
`update` 可更新显示名、远端地址、基线、分支清理设置或轮换 token，具体查帮助。
`delete` 先核对引用和服务检查，不强制删除关联资源。

仓库技术栈的 list/set/map 由 `seekgoal-best-practices` 负责。
项目背景 `.seekgoal/SEEKGOAL.md` 的维护由仓库页面启动内部维护 Task；没有相应
CLI 命令时明确说明边界，不另建普通周期任务假装完成。

## 远端分支清理

先用 `repository branch scan` 读取候选、保护状态和服务判定，再按帮助调用
`repository branch clean` 的 dry-run、目标及确认参数。仅清理 GitLab 确认已合入基线、
无打开 MR 且没有运行中 Task 使用的分支；默认、保护和开发基线分支仍不可删。
扫描不代表永久获得删除资格；服务必须重新检查。

远端分支清理不会清理本地工作树或删除 Task。当前 CLI 没有暴露的本地清理能力，
不要用 `git clean/reset` 或递归删目录替代。
