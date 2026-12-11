---
name: seekgoal-test
description: >-
  使用 SeekGoal CLI 维护测试环境与账号、导入导出测试资料、创建和关闭验收轮次、
  记录反馈并选择由 Human 或 SeekGoal 处理。由 seekgoal-use 加载；特别注意 JSON 与导出包含密码。
metadata:
  category: seekgoal
---

# 测试环境与验收反馈

先应用 `seekgoal-use`。完整参数及导入格式见 [命令参考](references/commands.md)。
明确环境、工作区、轮次和处理者；反馈不总是 Task。

## 环境与账号

```sh
seekgoal test env list --ws <workspaceId>
seekgoal test env get <environmentIdOrName> --ws <workspaceId>
seekgoal test env create --ws <workspaceId> --name "演示环境" --address <url>
```

env 支持 list/get/create/update/delete/import/export；get/export 可用环境 ID 或名称，
名称应在明确工作区内解析，存在歧义时选实际 ID。账号支持 add/update/delete，
用 environmentId 和 accountId，区别账号显示名、登录名、角色和状态。

**此处不能机械地给每条命令加 `--json`。** 环境详情与写操作的 JSON 可能含密码；
`get --passwords` 会显示密码，export 默认也包含密码。默认用脱敏文本读取，
确需结构化处理时只在本地提取非秘密字段，不把原始响应回显到聊天或日志。
密码使用 `--password-stdin`；不要用 `--password <secret>` 把值放到进程参数或历史中。
需要供测试工具登录时，按授权在本地传递，不向用户展示秘密。

## 导入导出

```sh
seekgoal test env export <environmentIdOrName> --ws <workspaceId> --no-passwords --output ./environment.json
seekgoal test env import ./environment.json --ws <workspaceId> --dry-run
```

跨设备确需携带密码时，去掉 `--no-passwords` 并写入受限本地文件，
不提交 Git，不输出文件正文；在授权的传递完成后按约定处理文件。
export 不指定 output 会写 stdout，避免用于含密码资料。
import 创建环境后逐个创建账号，失败可能已部分成功；先读已建环境和账号，
修复具体失败项，不整份盲目重导。dry-run 不证明全部账号已被验证。

## 验收轮次与反馈

```sh
seekgoal test round list --ws <workspaceId> --json
seekgoal test round create --ws <workspaceId> --title "第一轮验收" --goal "设备、版本与检查范围" --json
seekgoal test round get <roundId> --json
seekgoal test round feedback create <roundId> --title "复现的问题" --owner human --json
seekgoal test round feedback list <roundId> --json
```

round 可 update/close/reopen/delete；版本引用已有 Workspace Version。
goal 记录范围和步骤，conclusion 记录结论。close 只关轮次，不改变反馈和 Task 状态。

反馈的 `--owner human` 不建 Task，状态由人类工作进展维护。
`--owner seekgoal` 会创建实施 Task，Task 状态驱动反馈状态；只有用户要求交给 SeekGoal
处理时才选择它。建 Task 也不代表 Action 已派发，检查响应后按需加载 execute。
feedback update/delete 使用 roundId 与 feedbackId；缺陷详情、重现、关联任务等字段按帮助填写。
删除测试账号、环境、反馈或轮次前核对对象与授权，遵守各命令的确认要求。
