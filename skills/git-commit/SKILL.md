---
name: git-commit
description: 编写或检查 Git 提交信息时使用，根据项目规范和历史风格提炼变更。
metadata:
  category: git
---

# Git 提交信息

- 先检查实际变更、仓库规范和近期提交；为即将创建的提交拟写信息时，以暂存的变更为准。语言使用中文或英文，以项目规范及历史风格为准。
- 仓库没有指定格式时，可使用 `type(scope): 简述`，scope 可省略；type 选择 `feat`、`fix`、`test`、`docs`、`refactor`、`perf`、`style`、`chore` 或 `ci` 等合适类型。
- 简述具体改动及结果，保持简洁；必要时在正文补充原因或影响。
- 编写提交信息不等于授权提交、推送或部署。
