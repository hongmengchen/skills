# 贡献指南

欢迎通过 Issue 反馈问题或提出建议，也欢迎提交 Pull Request。

- 每个技能使用 `skills/<name>/` 独立目录，并在 `SKILL.md` 的 frontmatter 中提供 `name`、`description` 和 `metadata.category`；引用的资源随技能一起提交。
- 技能应描述可执行的任务和适用条件；涉及特定工具或 harness 的限制时，请明确说明，不要假定所有运行环境相同。
- 修改 SeekGoal 技能时，先在其源仓库维护，再按 [README](README.md#seekgoal-源头与发布规则) 同步到这里。
- 提交前检查敏感信息和相对链接；运行 `npm run build` 检查网站和目录索引。修改同步脚本时运行 `pwsh -File ./scripts/test-sync-seekgoal-skills.ps1`。
- 提交 Pull Request 时说明改动及验证方式。贡献内容按本仓库 [MIT License](LICENSE) 发布。

安全问题请按照 [安全政策](SECURITY.md) 私下报告。
