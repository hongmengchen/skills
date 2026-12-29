# 跨客户端实时同步与通知

适用于派工、审批、后台任务完成等场景。服务端告诉相关浏览器「有变化」，浏览器通过现有接口读取最新状态。页面按数据差异更新，通知中心按用户是否需要采取行动决定提醒。

## 使用示例

### 工单改派

甲、乙都打开了工作台。管理员将工单 42 从甲改派给乙，随后又改了备注。

| 操作 | 甲的工作台 | 乙的工作台 | 乙收到的提醒 |
| --- | --- | --- | --- |
| 首次打开 | 工单 42 待处理 | 无此工单 | 建立基准，不弹历史提醒 |
| 改派给乙 | 移除该待办 | 新增待办，轮次为 7 | 「工单 42 已分配给你」，点击打开详情 |
| 修改备注或重复同步 | 保持原状 | 更新有变化的字段 | 无 |
| 撤回后再次派给乙 | 保持原状 | 新一轮待办，轮次为 8 | 再提醒一次 |

即使乙的待办总数恰好没变，也要识别新接手的工单。已读只清除未读标记，待办随实际办理状态变化。

### 后台导入

用户提交导入后切到其他页面。任务从 40% 进展到 60% 时，只更新正在展示的进度。任务失败且需要处理时，用本次执行的 `runId` 和结果类型标识提醒，点击可看失败原因。重试产生新的 `runId`，同一次执行的重复信号只提醒一次。

如果业务要求每次失败都能查到，即使几秒后重试成功，也要保存每次执行的结果。只查询当前状态会漏掉中间的失败。

## 参考技术栈

写操作已有 HTTP 接口、浏览器只需接收服务端变更时，适合采用 SSE（Server-Sent Events，服务器发送事件）。

| 环节 | 一种实现 | 关键职责 |
| --- | --- | --- |
| 业务写入 | PostgreSQL + Prisma | 在同一事务内保存变更并调用 [pg_notify](https://www.postgresql.org/docs/current/sql-notify.html) |
| 服务端分发 | Node.js + pg + Fastify | 每个 API 实例监听变更，按会话鉴权并维护 SSE 连接 |
| 浏览器订阅 | 原生 [EventSource](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) | 接收单向事件，断线后重连 |
| 局部刷新 | React + [TanStack Query](https://tanstack.com/query/v5/docs/framework/react/guides/query-invalidation) | 合并请求，标记相关缓存过期，后台更新正在使用的数据 |
| 提醒与去重 | Sonner、Notifications API、Web Locks、localStorage | 站内提示、桌面通知、同账号多标签页去重 |

已有事件总线、WebSocket 或其他查询缓存时可直接复用。低频变化且能接受几十秒延迟的页面，优先用写入后更新、重新聚焦核对和低频轮询。

## 整体架构

```mermaid
flowchart TD
    A["其他客户端或后台任务"] --> B["同一事务写入数据并登记变更"]
    B -->|提交后 NOTIFY| C["各 API 实例 LISTEN"]
    C --> D["校验会话、租户和办理资格"]
    D -->|SSE 只发 sync| E["浏览器 EventSource"]
    E --> F["合并同一范围的刷新请求"]
    G["重连、恢复可见、兜底轮询"] -.-> F
    F -->|按当前身份请求| H["详情、列表、待办 API"]
    H --> I["更新查询缓存"]
    I --> J["局部更新页面，保留输入"]
    I --> K["比较待办轮次和已读状态"]
    K --> L["铃铛、未读角标"]
    K -->|新事项且允许提醒| M["跨标签页去重后显示站内或桌面提醒"]
```

## 核心实现

### 1. 业务变更与信号一起提交

下列 TypeScript 片段中，`assignIfChanged` 代表项目已有的授权和改派逻辑。它保存新旧负责人及版本，只有实际发生改派时才返回变更。

```ts
await prisma.$transaction(async tx => {
  const change = await assignIfChanged(tx, actor, ticketId, assigneeId)
  if (!change) return
  const { tenantId, id, version } = change
  const signal = JSON.stringify({ kind: "ticket", tenantId, id, version })
  await tx.$executeRaw`SELECT pg_notify('work_changed', ${signal})`
})
```

事务回滚时信号也会取消。只传分发所需的标识，避免在数据库通道中放入正文、姓名或凭据。

每个 API 实例用一个专用数据库会话执行 [LISTEN work_changed](https://www.postgresql.org/docs/current/sql-listen.html)，向本实例的浏览器连接分发信号。监听生效或恢复后，主动让在线客户端核对一次最新状态。若数据库连接池只在事务期间保持连接，另为监听使用直连或会话池。

### 2. 按权限推送轻量信号

- 在同源 `GET /api/realtime/events` 上验证登录会话，从服务端身份确定订阅范围。变更到达时复核当前权限，不能依赖客户端提交的用户 ID。
- 改派时按该次变更找到新旧负责人。原负责人需要清除旧待办，只收到同步信号。后续详情请求按最新权限判定，失权后清除旧内容。
- 响应使用 `Content-Type: text/event-stream` 和 `Cache-Control: no-store, no-transform`。关闭代理缓冲，逐帧发送。首连和重连成功后都发一次 `sync`，客户端断开时释放订阅。

```ts
// 每次按场景选一帧发送。空行表示一帧结束。
const frames = {
  sync: "data: sync\n\n",       // 连接就绪，或有相关变更
  heartbeat: ": heartbeat\n\n", // 空闲保活，不触发取数
  reset: "data: reset\n\n",     // 会话失效，随后关闭连接
}

// 处理一次已校验格式和来源的业务变更，按会话复核后再发给各标签页。
if (await canReceiveChange(session, change)) {
  for (const stream of session.streams) stream.write(frames.sync)
}
```

### 3. 合并信号，按范围刷新

同一页面的组件共用一条连接。示例中 `client` 是 TanStack Query v5 的 `QueryClient`，工单详情、列表、待办的查询键都以 `[tenantId, userId, "work"]` 开头，后面再加资源类型、ID 或筛选条件。只收到 `sync` 时按这个范围更新，无法从信号推断某一条记录。

```ts
// 放在会话层的 React 组件中。会话重验成功后递增 sessionVersion，recheckSession 保持引用稳定。
useEffect(() => {
  if (!tenantId || !userId || typeof EventSource === "undefined") return
  const stream = new EventSource("/api/realtime/events")
  const scope = { queryKey: [tenantId, userId, "work"] }
  let timer: ReturnType<typeof setTimeout> | undefined
  let dirty = false

  function flush() {
    timer = undefined
    if (!dirty || client.isFetching(scope)) return
    if (client.isMutating({ mutationKey: scope.queryKey })) return
    dirty = false
    void client.invalidateQueries(scope, { cancelRefetch: false })
  }
  function schedule() {
    if (dirty && timer === undefined) timer = setTimeout(flush, 80)
  }
  const offReads = client.getQueryCache().subscribe(schedule)
  const offWrites = client.getMutationCache().subscribe(schedule)
  function stop() {
    stream.onmessage = null
    stream.close()
    offReads()
    offWrites()
    clearTimeout(timer)
    dirty = false
  }
  stream.onmessage = ({ data }) => {
    if (data === "sync") {
      dirty = true
      schedule()
    } else if (data === "reset") {
      stop()
      recheckSession()
    }
  }
  return stop
}, [client, tenantId, userId, sessionVersion, recheckSession])
```

- 给写入操作设置相同前缀的 `mutationKey`。信号到达时若旧请求仍在执行，保留待刷新标记，等请求完成后再读一次。仅设置 `cancelRefetch: false` 可能复用变更前的结果。
- 缩小频繁更新的查询范围，避免慢列表阻塞详情。保留旧内容、滚动位置与编辑草稿。编辑版本落后时提示冲突，保存前再次校验版本。
- 示例只展示刷新调度。会话切换时应停流、取消旧请求、隔离或清除旧缓存，忽略旧连接的迟到回调。网络恢复策略见下表。

### 4. 根据业务轮次生成提醒

服务端为每次交接提供稳定的轮次键，例如 `ticket:42:assign:7`。改备注沿用原键，重新派工生成新键。避免使用会随普通编辑变化的 `updatedAt`。

```ts
// 仅传入同一账号、同一范围下成功取得的完整待办快照。
function arrivals(previous: Set<string> | undefined, current: Set<string>) {
  if (!previous) return []
  return [...current].filter(key => !previous.has(key))
}
```

1. 首次读取用来建立基准并展示未读数。后续用新增键筛选仍有效、未读、未忽略且用户允许提醒的事项。请求失败或分页未收齐时保留上次基准。数据量大时由服务端提供变更游标。
2. 前台显示可直达详情的站内提示。后台标签页恢复时，重新确认事项仍然有效。用户主动开启并授予[桌面通知权限](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API/Using_the_Notifications_API)后才发送桌面通知，默认隐藏敏感正文。
3. 同源多标签页可用 [Web Locks](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API) 串行执行「读取已提醒键 → 判断 → 展示 → 记录」。按租户、账号、提醒渠道和轮次隔离，用 `localStorage` 只保存必要的键并定期清理。跨设备已读或严格去重由服务端维护。

## 运行建议

以下参数用于起步，按允许延迟、接口成本和代理超时调整。

| 场景 | 建议 |
| --- | --- |
| 短时间连续变更 | 前台用 80 ms 固定窗口合并，持续有事件时仍定期刷新 |
| 连接空闲 | 约 20 秒发一次注释心跳，间隔小于代理空闲超时 |
| 连接异常 | 原生 EventSource 正在重连时避免再开连接。异常进入 CLOSED 且会话有效时可按 5、10、20、30 秒退避并加随机抖动。主动关闭或失权后停止重试 |
| 漏信号或恢复可见 | 重连后主动核对。重要数据可每 30～60 秒核对过期的活跃查询，复用现有轮询，避免重复请求 |
| 需要离线追溯 | 短暂出现又消失的待办会被快照遗漏。需保留每次变化时，在事务中写入持久化事件表或收件箱，按游标补读并幂等处理 |
| 关闭页面后仍需提醒 | 单独评估 [Web Push 与 Service Worker](https://developer.mozilla.org/en-US/docs/Web/API/Push_API)，同时保留可查询的站内记录 |

## 如何验收

在隔离环境分别登录操作人和接收人，再为接收人开一个标签页。通过实际反向代理观察事件流，确认接收端收到新的 `sync`，并在下一次轮询前完成更新。记录从保存响应到接收端界面可见变化的耗时，可先用 2 秒作为验收目标。

- 改派后原待办消失，新待办出现。无关账号收不到该次变更信号，事务回滚不产生提醒。
- 普通编辑、重复信号和多标签页不会重复弹窗。撤回再派给同一人会产生新提醒，待办总数不变时也能识别。
- 断网期间修改，恢复后能看到最新状态。旧请求延迟返回、切换账号或撤销权限后，不会显示错误数据。
- 接收端没有整页重载，输入、焦点和滚动位置保持稳定。空闲时只有心跳和必要的兜底请求。
