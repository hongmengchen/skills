---
name: seekgoal-deliver
description: >-
  使用 SeekGoal CLI 检查交付条件，按工作区或旧工作树模式提交、推送、创建 MR、
  修复冲突或 CI 并跟踪合并。由 seekgoal-use 加载，覆盖 task delivery/mr/conflict 和 action ops。
metadata:
  category: seekgoal
---

# 交付与合并

先应用 `seekgoal-use`。完整参数见 [命令参考](references/commands.md)。
交付是本地 Human 操作员请求、Daemon/Service 执行的受控操作。执行 Agent 不自行
commit、push、建 MR 或合并，不从本地 checkout 绕过交付记录。

## 先判定交付模式

```sh
seekgoal task get <taskId> --json
seekgoal task delivery-preflight <taskId> --json
```

检查最新 IMPLEMENT Action、SUCCESS、关联结果、验证证据、内容与准备修订，
以及不存在活动中的交付操作。自动交付要求配置并实际运行 verification command。
预检只是当前状态建议；Service 会重新验证。遇到 409 或阻塞先读原因，不能绕过。

按预检返回的 `delivery mode` 和下一步选择下列一种流程。不要因 Action.branch 为 null
直接判为失败；工作区上下文模式本来就可能无固定 Task branch。

## 工作区上下文交付

```sh
seekgoal task delivery list <taskId> --json
seekgoal task delivery start <taskId> --action <actionId> --repository <repositoryId> --snapshot <snapshotId> --yes --wait --json
```

先审阅可交付仓库、changed files、快照与阻塞原因。多仓库时逐个明确选择；
`--snapshot` 绑定已检查的 checkout。该流程交付报告的整个工作树，包含遗留的无关改动，
因此先确认变更范围。Daemon 合成提交并驱动 COMMIT → PUSH → MR。
该模式不使用旧 `action ops commit-and-push`，不启用旧自动交付。

超时或暂停先 `delivery list` 读取原记录，再按返回原因选择：

```sh
seekgoal task delivery retry <taskId> <deliveryId> --yes --wait --json
seekgoal task delivery repair-conflicts <taskId> <deliveryId> --yes --wait --json
seekgoal task delivery repair-ci <taskId> <deliveryId> --yes --wait --json
```

`start` 支持请求 ID，不指定时按 task/action/repository 派生稳定键。
修复会在原会话创建新 Action；服务确认 FIXED 后再继续交付，不手工伪造状态。

## 旧 Task 工作树交付

```sh
seekgoal action ops <actionId> --list --json
seekgoal action ops <actionId> commit-and-push --yes --wait --json
seekgoal task mr create <taskId> --action <actionId> --json
```

要求受控 Task branch、匹配的修订和验证。`action ops` 也支持帮助列出的单步操作，
需要只提交或只推送时按当前帮助使用，避免重复执行已经完成的步骤。

旧流程基线检查与冲突恢复：

```sh
seekgoal task conflict check <taskId> --wait --json
seekgoal task conflict sync <taskId> --yes --wait --json
seekgoal task conflict resolve <taskId> --yes --wait --json
seekgoal task mr create <taskId> --action <resolveActionId> --json
```

无冲突时用 sync，有冲突时用 resolve；旧 resolve 只支持 Codex。
成功后按新 resolve Action 重建/重绑 MR。工作区模式的冲突用 delivery repair-conflicts，
不要混用两种流程。

## 跟踪与合并

```sh
seekgoal task mr list <taskId> --json
seekgoal task mr refresh <mergeRequestId> --json
seekgoal task mr merge <taskId> --yes --wait --json
```

创建和刷新 MR 不代表用户已授权合并。已获合并授权时执行，不重复索取同一授权。
Service 会重新核对分支、head commit、冲突、可合并状态和该 head 的绿色 pipeline；
GitLab 的审批与保护规则仍适用。不以其他提交或合成的 merged-results pipeline 冒充证据。

| 场景 | 退出码 |
| --- | --- |
| 预检阻塞 | 6 |
| 旧 conflict check 有冲突 | 7 |
| MR 当前不能合并 | 8 |
| 缺少命令需要的 `--yes` | 10 |
| 工作区交付等待 | 0 已交付；4 观察超时；5 暂停；6 无可交付内容 |
| MR merge `--wait` | 0 合并且目标分支 CI 通过；3 已合并但 CI 失败；4 CI 观察超时；5 CI 等待人工任务 |

退出码按具体命令解读，不能当作全 CLI 通用状态。特别是合并后 CI 失败或观察超时，
先读 MR 是否已经 merged，不再次提交合并请求。

部署由仓库自己的 CI/GitOps 决定；合并和绿色 CI 不足以证明线上已生效。
按授权检查实际部署与功能，再由 Human 向 Thread 记录线上验证结论。
