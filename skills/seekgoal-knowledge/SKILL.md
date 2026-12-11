---
name: seekgoal-knowledge
description: >-
  使用 SeekGoal CLI 管理公司灵感知识、共享标签、可发布版本的 Agent Skills，
  以及工作区技能启用集合。由 seekgoal-use 加载；本机 skills.sh 安装与平台 skill 管理是两回事。
metadata:
  category: seekgoal
---

# 知识与平台技能

先应用 `seekgoal-use`。命令使用已登录 Human。
完整字段、文件输入与删除确认参数见 [命令参考](references/commands.md)。

## 灵感与标签

```sh
seekgoal knowledge list --query "关键词" --json
seekgoal knowledge get <entryId> --output ./entry.md
seekgoal knowledge create --title "知识标题" --content-file ./entry.md --json
seekgoal knowledge update <entryId> --content-file ./entry.md --json
seekgoal knowledge tag list --json
seekgoal knowledge tag create --name "标签名称" --description "使用范围" --json
seekgoal knowledge link <entryId> --tag <tagId> --related-skill <skillId> --json
```

knowledge 的 create/update 支持 Markdown 内容、摘要、来源 URL 和可复用 prompt；
根据参考使用文件或 stdin，不把 prompt 当成可自动执行的指令。
`link` 的 tag 参数使用实体 ID；部分列表筛选和 skill 创建使用标签名，必须按命令区分。
相关知识、技能和标签的集合更新语义以帮助为准，重读已有关系再提交。

知识可 archive/restore；标签可 get/update/delete。永久删标签前确认没有关联引用，
使用 `--dry-run` 预览，按帮助确认。不能删除时处理引用或保留，不绕过检查。
公司技术栈条目另由 `seekgoal-best-practices` 管理。

## 公司 Agent Skills

```sh
seekgoal skill list --json
seekgoal skill get <skillId> --version <number> --output ./SKILL.md
seekgoal skill create ./SKILL.md --tag "标签名称" --dry-run --json
seekgoal skill update <skillId> ./SKILL.md --json
seekgoal skill update <skillId> --tag "标签名称" --json
```

文件必须有 YAML frontmatter 的非空 name、description，以及 Markdown 正文。
slug 使用小写字母、数字和连字符；默认由 name 得到，可用 `--slug` 指定，
显示名可用 `--name` 覆盖。正文上限和元数据长度以帮助/校验为准。

版本内容不可变；发布内容更新创建新版本。只改 `--tag` 或 `--clear-tags` 不发布正文新版本。
update 会读取 updatedAt 做并发检查；409 后重新 get，再重新应用编辑。
CLI 当前只按 name/description 解析 frontmatter，其他自定义键不保证往返保存；
不承诺脚本、assets 或整个目录已随单个 SKILL.md 一起上传。

`skill delete <skillId> --yes` 永久删除未被历史 Task 引用的技能；服务拒绝有历史引用
时保留它。不要发明未暴露的 disable 命令；需要启停公司级技能而 CLI 不支持时说明界面入口。

## 工作区启用

```sh
seekgoal ws skills list --ws <workspaceId> --json
seekgoal ws skills set <skillId> <anotherSkillId> --ws <workspaceId> --dry-run --json
```

`set` 替换完整启用集合；省略全部 ID 会清空。先读原集合，保留用户没有要求移除的项。
已创建 Action 使用其技能快照，修改选择不会改写旧执行。

`seekgoal skill` 管理公司平台数据；`ws skills` 管理工作区选择；
`npx skills add` 管理本地编码 Agent 的技能安装。上传本文到平台不代表本机已安装它，
本机安装也不会自动创建公司技能或启用工作区技能。
