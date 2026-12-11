---
name: seekgoal-workspace
description: >-
  使用 SeekGoal CLI 管理工作区、版本、参考链接、脑图、仓库选择、项目说明、候选模型、
  环境变量和公司/工作区 Provider 配置。由 seekgoal-use 加载；工作区技能选择另用 seekgoal-knowledge。
metadata:
  category: seekgoal
---

# 工作区与配置

先应用 `seekgoal-use`。参数、别名和字段见 [命令参考](references/commands.md)。
维护操作使用已登录 Human；公司 Provider 基线和工作区覆盖是不同范围，先确认目标。

## 工作区与版本

```sh
seekgoal ws list --json
seekgoal ws get <workspaceId> --json
seekgoal ws create --name "工作区名称" --json
seekgoal ws rename <workspaceId> "新名称" --json
seekgoal ws versions list --ws <workspaceId> --json
seekgoal ws versions create --ws <workspaceId> --name "v1" --json
```

- `ws update` 修改基本资料、默认仓库和 sandbox 默认设置。只改用户要求的字段，
  不因排障而关闭 sandbox。`config set --workspace` 只保存本机 CLI 默认值。
- Version 的 get/update/release/unrelease/delete 使用 versionId。日期为 YYYY-MM-DD；
  更新用服务返回的 updatedAt 做并发检查，409 后重读并核对。
- `release` 是手动发布标记，即使仍有未完成 Task 也可能成功；它不会部署或完成任务。
  `unrelease` 清除标记，恢复按任务推导状态。删除仅适用于服务允许的空版本。
- Task 引用版本 ID，不在任务表单或描述中另造版本资源。

## 上下文

```sh
seekgoal ws context show --ws <workspaceId> --json
seekgoal ws context repositories list --ws <workspaceId> --json
seekgoal ws context repositories add <repositoryId> --ws <workspaceId> --json
seekgoal ws context models list --ws <workspaceId> --json
seekgoal ws context models add <modelId> --ws <workspaceId> --json
seekgoal ws context instructions set --ws <workspaceId> --file ./instructions.md --json
```

仓库和模型的 `set` 替换全集，空列表清空；`add/remove` 做增量操作。
仓库属于公司，工作区这里只选择可用仓库与默认项，不改变仓库所有权。
instructions 的 show/set/clear 管理工作区项目说明，不替代仓库的项目背景维护流程。

命令读取当前修订后回写，保留未修改字段；遇到并发冲突重读，不覆盖其他人的更新。
配置用于后续新建的执行快照，不修改正在运行的 Action。

## Provider 和环境

```sh
seekgoal provider show --json
seekgoal provider template set --file ./company.config.toml --json
seekgoal provider env set <NAME> --value-env <LOCAL_ENV_NAME> --json
seekgoal ws context provider show --ws <workspaceId>
seekgoal ws context provider set --ws <workspaceId> --file ./workspace.config.toml --json
seekgoal ws context env list --ws <workspaceId> --json
seekgoal ws context env set <NAME> --ws <workspaceId> --value-env <LOCAL_ENV_NAME> --json
```

公司 Provider 是基线；清空工作区 provider overlay 会恢复继承。不要为继承而把公司
秘密复制到工作区。Provider template 只放非秘密模板，秘密走 env 子命令。
值使用帮助支持的 `--value-env` 或 `--value-stdin`，不将秘密放入 `--value`、聊天或文件示例。
`env list` 只用于查看键与配置状态；只有明确的 unset 才移除变量。
`--dry-run` 对支持的命令输出脱敏预览，仍需核对其范围。

Action/机器会话创建时固定 Provider 与环境；普通 continuation 保留原快照。
更换 Provider/环境后重新派发，以获得新配置；单次模型选择用 execute 中的 `--model`。

## 参考链接与脑图

```sh
seekgoal ws reference list --ws <workspaceId> --json
seekgoal ws reference add <publicUrl> --ws <workspaceId> --title "参考资料" --json
seekgoal ws map list --ws <workspaceId> --json
seekgoal ws map show <mapId> --ws <workspaceId>
seekgoal ws map create --ws <workspaceId> --title "需求梳理" --file ./outline.md --json
```

reference 支持 update/remove/refresh，refresh 会重新获取站点图标；按帮助使用单项
或 `--all`，不误把刷新当作只读操作。不存凭据 URL、token 查询串或秘密链接。
map 用 Markdown outline，先 show 保留现有内容，update 按帮助替换文件或字段。
脑图不是 Task；记录需求不代表已经创建或派发任务。
