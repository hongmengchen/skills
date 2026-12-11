---
name: seekgoal-best-practices
description: >-
  使用 SeekGoal CLI 查询和维护公司技术栈目录，理解 ADOPTED/TRIAL/DEPRECATED，
  管理仓库采用的技术及实际版本。由 seekgoal-use 加载；对应 best-practice 和 repository technology。
metadata:
  category: seekgoal
---

# 公司技术栈

先应用 `seekgoal-use`。完整字段、分类、标签与清空选项见
[命令参考](references/commands.md)。使用已登录 Human 身份操作公司目录。

## 选择与查询

```sh
seekgoal best-practice list --json
seekgoal best-practice list --category frontend --query "关键词" --json
seekgoal best-practice get <practiceId> --json
seekgoal repository technology list <repositoryId> --json
seekgoal repository technology map --json
```

先查询再选依赖。优先选择目的匹配的 ADOPTED 条目；TRIAL 需要明确的试用决定，
DEPRECATED 不用于新工作。技术栈是公司共享约定，不根据一次临时需求任意替换。
目录 version 表示推荐/上游版本，仓库关联记录实际采用版本，两者不能混写。

## 维护条目

```sh
seekgoal best-practice create --name "技术名称" --category TOOLING --purpose "使用目的" --summary "一句话说明" --json
seekgoal best-practice update <practiceId> --description-file ./guidance.md --json
seekgoal best-practice archive <practiceId> --json
seekgoal best-practice restore <practiceId> --json
```

字段包括分类、用途、采用状态、摘要、Markdown 说明、官网/文档、版本、图标、品牌色、
能力项和共享标签；按帮助使用重复参数及 clear 标志。使用真实名称和已核实的官网资料，
不编造最新版本。archive/restore 是可恢复的目录状态变化，不能当作删掉已使用技术。

update 读取 updatedAt 做并发检查，409 后重读并应用需要的变化。仅改用户指定字段，
保留现有标签、能力项与说明。已授权的维护可直接完成，不因为 Human 认证再索取一次授权。

## 仓库技术图谱

```sh
seekgoal repository technology set <repositoryId> --practice <practiceId> --version <practiceId>=<actualVersion> --json
```

set 替换全集：先读取已有集合，保留其他实践，再写回；`--clear` 移除所有关联。
同一 practice 可记录真实安装版本，不将目录推荐版本当作已安装事实。
只在用户要求更改关联时写入，查询技术图谱本身不意味着授权改动公司约定。
