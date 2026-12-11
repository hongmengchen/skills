---
name: seekgoal-execute
description: >-
  使用 SeekGoal CLI 派发 Task 的规划、提示词细化或实施 Action，查询与等待执行，
  继续会话、重试准备、取消执行及提交评审。由 seekgoal-use 按需加载；交付另用 seekgoal-deliver。
metadata:
  category: seekgoal
---

# 执行与评审

先应用 `seekgoal-use`。完整参数见 [命令参考](references/commands.md)。
本地操作员可按用户授权派发；Daemon 内执行 Agent 负责执行及 Thread 汇报，
不得借操作员身份给自己的结果做交付或合并。

## 准备与派发

1. 读取 Task 和 Thread。需求、验收命令、上下文及仓库范围必须足够独立执行。
2. 用 `seekgoal-resource` 查 Agent、Machine、在线 Harness 和本工作区绑定。
   不猜 ID，不将离线 Harness 当成可立即执行。
3. 选择 `IMPLEMENT`、`PLAN` 或 `REFINE_PROMPT`。规划成功不代表代码已实现。
4. 对同一次派发生成并保存 UUID 请求 ID；网络不确定时重用它。

```sh
seekgoal task run <taskId> --purpose IMPLEMENT --agent <agentId> --harness <harnessId> --prompt "本轮目标与验收要求" --request-id <uuid> --json
seekgoal action list --task <taskId> --json
seekgoal action get <actionId> --json
seekgoal action watch <actionId> --interval 5s --timeout 10m --json
```

`--model` 仅覆盖这次执行；默认仍由绑定/运行时提供。保留默认 sandbox，
不要为了让失败的命令通过而自行使用 `--no-sandbox`。
Repository 执行需要 Daemon 管理 checkout，绑定目录限制以当前 Service 为准。
仓库项目背景维护是隐藏的内部 Task，采用只读上下文且不运行初始化脚本；
CLI 未提供维护入口时，明确应由 Repository 页面启动。

## 等待与恢复

| `action watch` 退出码 | 含义与下一步 |
| --- | --- |
| 0 | Action SUCCESS；检查 resultMessage 和验证证据，再决定评审与交付 |
| 3 | FAILED/CANCELLED/TIMEOUT；读失败原因，处理后决定是否再执行 |
| 4 | 本次观察超时；继续观察同一个 Action，不重复派发 |
| 5 | WAITING_FOR_INPUT；查看问题并报告需要人类处理的内容 |

观察等待可重复，但保持对用户新指令的响应。不要把一次观察超时当作 Action 超时。
`watch` 的 JSON 是状态摘要，非零退出也可能有有效报告。

## 继续、准备失败与取消

```sh
seekgoal action continue <actionId> --message "下一轮具体反馈" --json
seekgoal action retry-preparation <actionId> --dry-run --json
seekgoal action cancel <actionId> --as human --dry-run --json
```

- `continue` 创建新 Action，继承源执行的工作区、Provider、环境与目录快照，
  可用 `--model` 调整本轮模型。若需要新的 Provider/环境快照，重新派发 Task，
  不把 continuation 当成重新取配置。
- 准备失败先查失败原因；只有在原因为准备阶段且具备重试条件时使用 retry-preparation。
  可用参数和确认要求查帮助。
- 取消会终止工作。明确使用 Human 身份，核对当前 Action 后，在已有取消授权范围内
  加 `--yes`。取消不代表已回滚文件；继续查看结果与工作目录状态。
- continuation 或重试响应丢失，先查 Task Actions，不能用新请求连发。

## 评审

```sh
seekgoal task review <taskId> --action-id <actionId> --decision CHANGES_REQUESTED --comment "需要修正的具体事项" --json
```

评审针对明确的 Action；先核对其是否仍为当前执行、结果和验证是否完整。
`APPROVED` 表示明确的验收决定，不能仅因 Action SUCCESS 就自动通过。
修改请求可能触发后续执行；读取返回的 Action 并继续跟踪。
需要交付时读 `seekgoal-deliver`，区分 Action、Task、MR 和部署状态。
