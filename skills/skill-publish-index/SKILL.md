---
name: skill-publish-index
description: 发布 skill 后，通过 skills.sh 在临时目录安装并清理，以触发索引收录。适用于用户要求发布 skill 或验证其 skills.sh 索引时。
metadata:
  category: skills
---

# 发布后的索引安装

1. 确认目标 skill 已发布到公开仓库的默认分支，核对仓库地址和 skill 名称；发布操作遵循用户授权和仓库约定。
2. 创建独立的本机临时目录，在该目录中运行 `npx --yes skills add <owner>/<repo> --skill <skill-name> --agent codex --copy --yes`。保持 skills.sh 遥测启用，以便发送安装事件；不要安装到全局目录。
3. 确认安装成功，核对安装的 skill 与已发布内容一致。安装失败时保留错误信息，不声称已触发索引。
4. 完成或失败后清理本次创建的临时目录；删除前核对其绝对路径和归属。报告发布、安装和清理结果；索引可能延迟，未查证时不要声称已收录。
