---
name: seekgoal-task
description: >-
  使用 SeekGoal CLI 查询、创建、更新、移动、标记进度、归档和恢复任务，管理任务标签，
  阅读与参与 Thread，向 Human 提问或提交 Action 结果。由 seekgoal-use 按需加载。
metadata:
  category: seekgoal
---

# 任务与讨论

先应用 `seekgoal-use` 的连接、身份与授权规则。完整参数见
[命令参考](references/commands.md)。本 skill 拥有基础任务管理和讨论；派发与评审
转 `seekgoal-execute`，交付与 MR 转 `seekgoal-deliver`。

## 先读后写

```sh
seekgoal task list --ws <workspaceId> --json
seekgoal task get <taskId> --json
seekgoal thread read <taskId> --json
```

`task get` 含执行、交付、MR 和讨论摘要。按帮助使用列表的状态、分页等筛选，
不要把第一批列表当成所有任务。先检查已有需求，避免重复创建。

## 创建与维护

```sh
seekgoal task create --ws <workspaceId> --title "实现目标" --description "范围、验收条件和上下文" --json
seekgoal task update <taskId> --description "修订后的完整需求" --dry-run --json
seekgoal task tags add <taskId> <tagId> --json
seekgoal task tags remove <taskId> <tagId> --json
```

- 任务描述应自包含：目标、范围、验收条件、已有决定和参考资料。执行方看不到本次聊天。
- 需要时设置 owner、executor、parent、repository、已有的 `--planned-version-id`、
  日期、优先级、验证命令及实施方式 `AGENT/HUMAN`。具体字段及清空标志见参考。
  版本只能引用已有 Workspace Version；创建版本用 `seekgoal-workspace`。
- 用户明确表示由自己负责或正在开展该工作时，使用当前登录 Human 的 ID 设置负责人；责任人不明确时不猜测。
- `--executor` 仅分配 Agent。`--dispatch --agent ... --harness ...` 才会同时派发，
  使用前加载 execute。不要因为用户只要求记一条任务便启动执行。
- 创建的 `--request-id` 是本机幂等键；不具备跨设备服务端去重保证。
  响应不确定时先查询。当前实现的记录路径受输出分支影响，更不能只靠键假定已去重。
- 改内容可能令旧 Action 的内容修订失效；已执行后改需求，应再执行并验证后交付。
- `tags set` 替换全集，空集合会清空；增删单项优先用 add/remove。标签 ID
  通过 knowledge tag 查询，不把名称当 ID。
- `task move` 用帮助中的目标工作区参数；先核对子任务、关联版本、执行和资源限制，
  处理 Service 拒绝原因，不直接修改工作区字段绕过检查。

## 进度、归档与恢复

`task status <taskId> <STATUS>` 记录进度，可附 `--reason` 和已读取的
`--expected-status-revision`。支持的状态以帮助为准；使用 `--as human` 手工完成
没有 Agent 执行的任务时，也要提供验收依据。有 Agent 执行的任务须走评审，不能直接
设为 DONE 跳过验证与交付。

先 `task archive-preview <taskId>` 检查归档影响，再按帮助使用 `task archive`；
需要时 `task restore <taskId>`。保留 Service 对子树和运行中资源的检查。
当前 CLI 没有永久删除 Task 的命令，不要发明 `task delete`。

## 讨论、提问与结果

```sh
seekgoal thread post <taskId> --as human --human --message "补充上下文" --json
seekgoal thread post <taskId> --message "执行进展" --json
seekgoal thread post <taskId> --message "需要确认的问题" --question --json
seekgoal thread post <taskId> --message "改动、验证和剩余事项" --result --json
```

第一条供本地 Human 操作员使用，其余供拥有 Daemon 注入 Agent Key 的执行者使用。
`--question` 与 `--result` 互斥，不伪造其他执行的结果。结果必须成为关联当前 Action 的
`ACTION_RESULT` 消息；只在 Action 内留下 output 不足以交付结果。

结果图像用可重复的 `--image <localPath>`，只能与 `--result` 一起使用。
CLI 负责上传和内嵌 Markdown；不要将本机路径直接当作其他设备可访问的图片链接。
图像或消息发送结果不确定时，先读 Thread 核对，不盲目重复上传。
