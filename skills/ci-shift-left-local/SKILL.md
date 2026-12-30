---
name: ci-shift-left-local
description: >-
  当代码在本地能正常提交或推送、但 CI 流水线频繁挂在静态检查、契约校验或单元测试 job，
  或者团队希望把高频 CI 失败前移到本地快速拦截、设计 Git 钩子与本地快测分层体系时使用。
metadata:
  category: naming
---

# CI 检查左移与本地快测分层（Shift-Left Local CI）

## 核心思想

**把「秒级能暴露的高频失败」全部前移到本地，把「分钟级的全量/集成兜底」留给 CI。**

CI 频繁变红，本质上不是开发者不愿意测，而是**本地检查与 CI 门禁之间存在断层**：
- 本地钩子太轻（只跑格式或类型检查），漏掉了 CI 必跑的静态契约检查和关联单测；
- 本地全量单测太慢（例如单核串行、无增量选测），导致平时不愿主动跑，只能把 CI 当远程测试机，白白消耗排队与重跑时间。

解决原则：**宁可用 15–30 秒在本地拦下 90% 的真实错误，也不要因为「要么 0 测试、要么全量跑 5 分钟」而把红单推到 CI。**

---

## 第一步：先做「本地 vs CI」缺口对照

动手优化前，先对比项目的 Git 钩子配置与 CI 配置文件（如 `.gitlab-ci.yml` / `.github/workflows/*.yml`），逐项列出 **CI 必跑但本地没跑** 的检查，并按耗时和命中率分类：

| CI Job / 检查类别 | 典型内容 | 单次耗时量级 | 是否应前移到本地推送前 |
| --- | --- | --- | --- |
| 静态规范与契约检查 | 格式、lint、路径大小写、i18n/规则校验、OpenAPI/Schema 快照一致性 | 2–15 秒 | **必须前移**（性价比最高，零痛感） |
| 类型检查 | `tsc` / `mypy` / `go vet` | 5–20 秒 | **必须前移** |
| 变更关联单测 | 仅执行受本次改动直接影响的单元测试 | 10–30 秒 | **推荐前移**（挡住绝大多数断言破坏） |
| 全包 / 全仓单元测试 | 跑完整个仓库数百个测试文件 | 1–5 分钟 | **合并前手动/交付命令运行**，不塞进每次提交 |
| 数据库集成 / 浏览器 E2E / 镜像构建 | 依赖容器、隔离库、真实浏览器 | 5–20 分钟 | **留在 CI 或按需手动触发**，不进常规钩子 |

---

## 第二步：建立三层本地防线

把检查清晰拆成三层，每层守住明确的耗时预算，避免「钩子太慢被 `--no-verify` 绕过」：

1. **提交时（`pre-commit`，目标 < 10 秒）**
   - 仅针对暂存文件（staged files）跑格式化与 lint（如 `lint-staged`），不跑重型构建和全量测试。
2. **推送前（`pre-push` 或一键快检命令，目标 15–45 秒）**
   - **全部秒级静态与契约检查**：补齐所有与 CI `check:static` / 契约校验对齐的轻量脚本，消灭低级红单；
   - **受影响包类型检查**；
   - **变更关联单测（`test:changed`）**：按相对目标分支（如 `origin/main` / `origin/master`）的变更文件，利用测试框架的依赖图反查只跑直接关联单测。
3. **合并 / 交付前（`verify:delivery`，目标等价 CI 基础流水线）**
   - 一键复现 CI 核心门禁（完整静态检查 + 全量单测 + 生产构建），作为大改动或提 MR/PR 前的最终本地预演。

---

## 第三步：三个最有效的本地提速杠杆

1. **用依赖图增量选测替代「一改源码就全量跑」**
   - 不要把「精确选测」局限于纯测试文件改动；改了业务源码时，优先调用测试框架内置的变更反查能力（如 Vitest `--changed <base>` / `--related <files>`、Jest `--changedSince`、Pytest `pytest-testmon`、Go 按受影响包 `./pkg/...`）。
   - 明确声明其边界：增量选测追求**快速发现 90%+ 直接回归**，不替代合并前的全量单测与 CI 最终兜底。
2. **排查并解除本地无谓的并发瓶颈**
   - 检查测试配置中是否存在历史遗留的本地并发锁死（例如本地硬编码 `maxWorkers: 1`、`--runInBand`）。
   - 核实是否真有共享端口、共享临时目录或固定数据库冲突；若测试本身已隔离，改为按 CPU/环境变量配置并发（如 `TEST_WORKERS`），往往可直接提速 2–4 倍。
3. **让自动化流程（人工习惯 + Agent 规则）复用同一入口**
   - 提供统一的根级命令（如 `pnpm test:changed`、`pnpm verify:delivery`），让人类开发、Git 钩子与 Coding Agent 在提交/推送前调用同一个入口，避免规则漂移。

---

## 落地示例（TypeScript Monorepo + Vitest + GitLab CI）

### 场景与诊断

某 Monorepo 项目本地 `pre-push` 只跑了 `lint + typecheck`，但 CI 经常挂在三处：
1. 改了接口没重新导出 OpenAPI 快照，挂在 `api:check`；
2. 改了组件文案或 Props，没跑本地前端单测，挂在 CI 的 `check:unit-fe`；
3. 本地 `packages/web/vitest.config.ts` 写死了 `maxWorkers: process.env.CI ? 2 : 1`，250+ 单测本地单核跑要 3 分钟，大家平时直接跳过。

### 改造方案

**1. 补齐秒级静态/契约检查，收拢进 `check:fast`**

```json
{
  "scripts": {
    "check:static": "pnpm check:paths && pnpm check:i18n && pnpm api:check && pnpm format:check && pnpm lint",
    "check:fast": "pnpm check:static && pnpm typecheck",
    "test:changed": "node scripts/test-changed.mjs"
  }
}
```

**2. 新增 `scripts/test-changed.mjs`，按相对主干的变更精准快测**

```js
import { execFileSync } from "node:child_process";

const base = process.argv[2] ?? "origin/main";
const changed = execFileSync("git", ["diff", "--name-only", `${base}...HEAD`], { encoding: "utf8" })
  .split(/\r?\n/)
  .filter(Boolean);

const touched = (prefix) => changed.some((file) => file.startsWith(prefix));
const run = (args) => execFileSync("pnpm", args, { stdio: "inherit" });

// 仅对本次改动涉及的包跑依赖图关联单测，十几秒完成反馈
if (touched("packages/web/")) {
  run(["--filter", "@app/web", "exec", "vitest", "run", "--changed", base]);
}
if (touched("packages/api/")) {
  run(["--filter", "@app/api", "exec", "vitest", "run", "--changed", base]);
}
if (touched("scripts/")) {
  run(["exec", "node", "--test", "scripts/tests/*.test.mjs"]);
}
```

**3. 解除本地单核锁死（先确认单测间无共享端口/文件冲突）**

```ts
// packages/web/vitest.config.ts
const localWorkers = Number(process.env.WEB_VITEST_WORKERS || 4);

export default defineConfig({
  test: {
    maxWorkers: process.env.CI === "true" ? 2 : localWorkers,
    isolate: true,
  },
});
```

**4. 在 `pre-push` 或提交流程中串联**

```sh
# 推送前：约 20-35 秒完成静态契约 + 类型 + 关联单测
pnpm check:fast && pnpm test:changed origin/main
```

### 预期效果
- OpenAPI 漂移、格式、文案、规则索引等静态问题 **10 秒内** 在本地被拦下；
- 改坏关联组件/接口逻辑的单元测试 **20 秒内** 报错并就地修复；
- 无需改动或削弱 CI 全量门禁，CI 一次绿灯率显著提升。

---

## 常见反模式与避坑

| 反模式 | 后果 | 正确做法 |
| --- | --- | --- |
| 把全量单测或浏览器 E2E 塞进 `pre-commit` | 每次提交等几分钟，开发者被迫频繁 `--no-verify` | `pre-commit` 严格 < 10 秒；慢速测试留在交付前或 CI |
| 本地只跑 `lint + typecheck`，把契约/规则静检留给 CI | 明明 3 秒能发现的问题，却要等 CI 排队 5 分钟才报错 | 所有秒级静态与契约检查全部同步到本地 `check:fast` |
| 用 `--changed` 快测通过冒充全量验收 | 动态引用、配置变更或跨包副作用可能漏检 | 明确分层：`test:changed` 用于快速迭代与推送拦截，合并前仍依赖全量验证或 CI 兜底 |
| 盲目拉满本地并发 worker | 内存爆掉或触发共享端口/文件竞争导致假失败 | 先确认测试隔离性，把默认值控制在 `2–4` 并允许环境变量覆盖 |
| 只改脚本不更新项目规范与钩子测试 | 团队成员和 Agent 仍沿用旧命令，或脚本本身在 CI 报错 | 同步更新文档、命令入口说明和对应脚本单测 |
