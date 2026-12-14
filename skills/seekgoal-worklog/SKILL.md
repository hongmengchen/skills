---
name: seekgoal-worklog
description: 在 Codex、Claude 等本地助手中，用当前登录成员的 SeekGoal CLI 记一下工作、续记进展、汇报阻塞或更新项目近况。适用于“帮我记一下”“记录今天的开发进度”及阶段性成果、阻塞、交接时的记录建议。
metadata:
  category: seekgoal
---

# 工作动态与项目近况

只使用本机已登录 Human 的 seekgoal CLI。所有写入带 --as human --assistant --json 和 --request-id。不要使用 Agent Key、后台监听、定时发布或读取无关会话。

1. 先核对本会话中的目标、实际完成的工作及验证结果。用 seekgoal --as human worklog list --mine --json 匹配已有事项。明确项目后用 --ws 过滤，核对项目、任务 ID 和现有动态。工作区不明确时保留独立记录，涉及特定项目但目标有歧义时先问清。不得根据当前目录把独立探索强行关联到项目。
2. 明确要求记录时，在指令范围内直接发布。仅发现重要成果、阻塞、阶段变化或交接时，先展示拟发布内容、关联对象和可选的项目近况修订，得到确认才写入。同一会话合并重复建议，用户拒绝后不再重复。工作动态和项目近况均为公司成员可见，不上传凭据、原始会话、客户隐私或未经确认的推断。
3. 同一事项优先 append，纠错用 update，暂停、恢复、结束用 pause、resume、finish。写入既有事项时带上读取到的 --expected-revision。状态可用 ACTIVE、UPDATE、TODO、BLOCKED、DONE，下一步用 --next。动态完成仅代表这项记录完成。只有用户明确要求时才转为任务。
4. 每个操作生成单独的 UUID，先用 --dry-run 预览确认目标与数据，再去掉该参数执行。网络超时保留原请求编号与内容重试，禁止另起编号重复写入。并发冲突时重新读取并展示差异，确认合并后用新编号提交。组合操作分别报告结果，回读核对成功项，避免整组重发。
5. 更新近况前读取当前修订，保留其他人的有效信息。整理为简短 Markdown，说明已验证结果、正在推进、阻塞和下一步，写入本地 UTF-8 临时文件。没有历史时修订号为 0。未要求更新项目近况的独立记录无需改项目。登录失效或命令不可用时保留草稿并说明未发布。

## 命令示例

以下占位符须替换为核实的值。预览不产生写入。

```sh
seekgoal --as human worklog add "体验 GPT-6.3-astra，评估复杂编码任务表现" --assistant --request-id <id1> --json --dry-run
seekgoal --as human worklog add "推进发票同步" --ws <ws> --task <task> --assistant --request-id <id2> --json --dry-run
seekgoal --as human worklog append <log> --text "接口已完成，等待联调" --next "确认财务分录" --expected-revision <rev> --assistant --request-id <id3> --json --dry-run
seekgoal --as human ws summary get --ws <ws> --json
seekgoal --as human ws summary update --ws <ws> --file summary.md --expected-revision <rev> --assistant --request-id <id4> --json --dry-run
```
