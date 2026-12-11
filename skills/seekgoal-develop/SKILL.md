---
name: seekgoal-develop
description: >-
  使用 SeekGoal CLI 将自包含的 JSON 开发计划发布为工作区开发轮次，为不同机器分配
  提示词、顺序和优先级。由 seekgoal-use 加载；适用于 dev plan apply，而非直接派发 Task Action。
metadata:
  category: seekgoal
---

# 跨机器开发计划

先应用 `seekgoal-use`。完整参数与输入示例见 [命令参考](references/commands.md)。
该功能使用已登录 Human，将机器分配与提示词保存到开发轮次；
发布计划不等于启动 SeekGoal Task 的 Action。

## 准备与发布

先用 `seekgoal harness list --machines --json` 查询真实 machineId，并确认工作区。
创建 UTF-8 JSON 文件，不在 prompt 中放入凭据；每项提示词包含目标、上下文和验收要求。

```json
{
  "key": "round-01",
  "title": "第一轮开发",
  "tasks": [
    {
      "key": "A1",
      "machineId": "<machineId>",
      "order": 1,
      "priority": "P1",
      "title": "完成一个可验收切片",
      "prompt": "目标、范围、已有决定、参考文件和验收步骤。"
    }
  ]
}
```

```sh
seekgoal dev plan apply --ws <workspaceId> --file ./round-01.json --json
```

`--file -` 读 stdin；不支持通用 `@file` 或假设存在 `--dry-run`。
key 由字母/数字开头，后续可有字母、数字、点、下划线和连字符；任务 key 不能重复。
优先级为 P0/P1/P2；输入应与帮助中的 schema 一致，不加入自创字段。

保留 round key 和 task key，更新同一轮次时复用它们；改 key 表示不同条目，
不要以换 key 的方式重试不确定的网络结果。先查平台实际记录或返回页面。
输入文件不是“删除未列出条目”的承诺，更新/保留行为以返回结果为准。

核对响应中的轮次、页面、任务、机器分配、顺序、优先级和状态，再向用户报告。
只在用户要求执行 Task 时另加载 `seekgoal-execute`；跨设备复制提示词用入口的 prompt 命令。
