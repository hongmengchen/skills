---
name: naming-gitlab-ci
description: 设计、审查或重命名 GitLab CI 的 stage 划分与 job 命名时使用；覆盖分层前缀、门禁与分片命名、保留字避坑及安全重命名清单。
metadata:
  category: naming
---

# GitLab CI 阶段与任务命名

## 划分 Stage

- 使用短小写名词或动词，让 `stages:` 顺序读起来像流水线故事，例如 `prepare → check → build → test → deploy`。
- stage 表达真实的顺序边界；能并行的 job 放在同一 stage。
- 不要为单个 job 或纯汇总门禁新建 stage（如仅为聚合结果增加 `verify` 或 `post-test`），避免无意义地拉宽管道图。
- 在大量使用 `needs:` 的 DAG 流水线中，stage 主要承担管道图的泳道分组职责；显式声明 `stages:`，避免隐式落入默认 `test`。

## 选择 Job 名称

- 优先沿用所在仓库或同组织既有风格；同一仓库只选一种分隔风格，不为统一格式顺手重命名无关旧任务。
- 没有既有约定时，推荐使用全小写的冒号分层风格 `category:target`（必要时 `category:target:variant`）。GitLab 管道图同一 stage 内按字母序排列，短前缀能自动聚类同类任务。
- 控制前缀长度，避免长共享前缀把区分词挤出卡片视野（GitLab 没有独立的 `display_name`，job 名就是 UI 标题）。
- 统一动宾顺序，避免在同一 stage 混用 `build-service` 与 `application-build`。
- 按交付意图区分动词：`package:*`（制品打包）、`publish:*`（包/CLI/SDK 发布）、`deploy:*`（环境部署或发布前门禁）。
- 汇总/门禁 job 显式带 `gate` 后缀，区分“执行检查”与“聚合校验前置结果”。
- 分片任务使用原生 `parallel:`（自动渲染为 `name 1/N .. N/N` 并折叠为一组）；不要手工拼编号后缀。
- 手动维护或基础设施类任务使用独立前缀（如 `ci-image:*`），避免混入业务构建/测试的视觉分组。
- 隐藏模板用 `.` 开头并区分用途，如 `.base-*`（可继承骨架）、`.rules-*`（规则集合）。
- 禁用 GitLab 保留关键字（`image`、`services`、`stages`、`variables`、`cache`、`include`、`before_script`、`after_script`、`pages:deploy`）及 emoji（会污染 `CI_JOB_NAME`、日志检索和 API 查询）。

## 示例

| 场景 | 避免 | 建议 | 说明 |
| --- | --- | --- | --- |
| 静态检查／类型检查／单测 | `engineering-static-checks` | `check:static`、`check:typecheck`、`check:unit` | 前缀短，卡片不截断，自动聚类 |
| 前端单测分片（3 份） | `frontend-test-1` .. `3` | `check:unit-fe` + `parallel: 3` | 原生折叠为 `check:unit-fe 1/3..3/3` |
| 阶段汇总或发布前门禁 | `checks`、`database-integration` | `check:gate`、`test:db-gate`、`deploy:migration-gate` | 一眼看出是门禁而非业务执行 |
| 应用与制品构建 | `application-build`、`build-service` | `build:app`、`build:service`、`package:chart` | 动宾顺序一致，语义清晰 |
| 部署与包发布 | `bump-canary`、`deploy-pages` | `deploy:canary-backend`、`deploy:canary-pages`、`publish:cli` | 区分部署与发布动词，补齐环境 |
| 手动维护 CI 镜像 | `check-ci-browser`（混在 `test`） | `ci-image:build`、`ci-image:check` | 独立前缀归拢维护任务 |

## 审计与安全重命名

- 审计默认只读；只在用户授权范围内执行重命名。
- 区分 GitLab job 名与内部标识：保留缓存角色变量、脚本文件名和日志/报告文件名，避免破坏既有缓存路径或外部引用。
- 同步修改主 `.gitlab-ci.yml` 及所有 `include:` 文件中的 job 定义与 `needs:` 引用。
- 全仓检索 `job.name`、策略测试和提示文案，同步更新对 GitLab API 返回名称的断言；解析顶层 YAML job 名时不要用 `[^:]*` 截断冒号。
- 修改测试或文档后运行仓库格式化与相关策略单测（job 名变短可能改变代码换行）。
- 按需更新现行文档与 MR 模板；历史归档记录保持原状。
- 合并前提醒检查 GitLab 分支保护、必需检查或外部告警中是否硬编码了旧 job 名。
- 推送 MR 后在真实 GitLab 流水线核对解析结果、`parallel:` 折叠与 `needs:` 拓扑。
