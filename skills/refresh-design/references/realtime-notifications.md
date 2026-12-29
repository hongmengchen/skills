# 跨客户端实时同步与通知

适用于派工、审批、后台任务和在线状态。按用户需要的结果组合以下做法。

| 用户需要 | 数据依据 | 信号遗漏时 |
| --- | --- | --- |
| 看见最新状态 | 有权限校验的业务查询，变更信号只提示重新读取 | 订阅就绪时核对快照，平时低频复查 |
| 追溯每次变化 | 持久化事件或日志，按游标读取 | 从已处理的位置补齐 |
| 知道哪些事与自己有关 | 按接收人保存的通知、未读数和处理状态 | 重新读取个人摘要和历史 |
| 现在就被提醒 | 新事项、个人偏好、当前窗口和设备权限 | 以通知中心为准，避免批量重播旧提醒 |

设计刷新和故障恢复时看第 1～4 节，设计通知中心看第 5 节，处理设备在线状态看第 6 节。文末给出验收场景和指标。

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

如果每次失败都需要追溯，即使几秒后重试成功，也要保存每次执行的结果。只查询当前状态会漏掉中间的失败。

## 参考技术栈

写操作已有 HTTP 接口、浏览器只需接收服务端变更时，适合采用 SSE（Server-Sent Events，服务器发送事件）。

| 环节 | 一种实现 | 关键职责 |
| --- | --- | --- |
| 业务写入 | PostgreSQL + Prisma | 业务数据、必要的个人通知和 [pg_notify](https://www.postgresql.org/docs/current/sql-notify.html) 同事务提交 |
| 在线状态（可选） | Redis + Pub/Sub | 带有效期的状态快照供查询，摘要变化时才发信号 |
| 服务端分发 | Node.js + pg + Fastify | 每个 API 实例共享上游订阅，按会话分发 SSE 事件 |
| 浏览器订阅 | 原生 [EventSource](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) | 接收单向事件，断线后重连 |
| 局部刷新 | React + [TanStack Query](https://tanstack.com/query/v5/docs/framework/react/guides/query-invalidation) | 合并请求，标记相关缓存过期，后台更新正在使用的数据 |
| 提醒与去重 | Sonner、Notifications API、Web Locks、localStorage | 站内提示、桌面通知、同账号多标签页去重 |

已有事件总线、WebSocket 或其他查询缓存时可直接复用。低频变化且能接受几十秒延迟的页面，优先用写入后更新、重新聚焦核对和低频轮询。

## 整体架构

```mermaid
flowchart TD
    A["网页、命令行、后台任务、集成回调"] --> B["同一事务写业务和必要的个人通知"]
    B -->|提交后 NOTIFY| C["每个 API 实例在进程内共享订阅"]
    P["设备上报并续期"] --> R["在线快照"]
    R -->|摘要变化时发布| C
    C --> D["按租户、接收人和访问权限分发"]
    D -->|SSE 就绪状态或变更提示| E["当前会话的刷新调度器"]
    G["本地写入确认、断线恢复、兜底轮询"] --> E
    E -->|合并受影响的查询| H["按当前权限读取业务数据或个人摘要"]
    H --> I["局部更新，保留输入和阅读位置"]
    H --> J["通知列表与未读数"]
    J -->|新事项且允许提醒| K["多标签页协调，选择站内或桌面提醒"]
```

## 核心实现

### 1. 业务变更与信号一起提交

下列 TypeScript 片段中，`assignIfChanged` 代表项目已有的授权和改派逻辑。它保存新旧负责人及版本，只有实际发生改派时才返回变更。

```ts
await prisma.$transaction(async tx => {
  const change = await assignIfChanged(tx, actor, ticketId, assigneeId)
  if (!change) return
  const { tenantId, id, version } = change
  // 关闭上一轮待办，按接收人和新轮次幂等写入通知。
  await updateAssignmentInbox(tx, change)
  const signal = JSON.stringify({ kind: "ticket", tenantId, id, version })
  await tx.$executeRaw`SELECT pg_notify('work_changed', ${signal})`
})
```

事务回滚时信号也会取消。按 `tenantId + id + version` 找回该次交接的接收人，避免连续改派时只查到最后一位。只传分发所需的标识，避免在通道中放入正文、姓名或凭据。

逐个检查网页之外的写入路径，尤其是批量导入、定时作业和外部回调。合并同一批的刷新信号时，仍要保留业务要求可追溯的每一条记录。

每个 API 实例按需用一个专用数据库会话执行 [LISTEN work_changed](https://www.postgresql.org/docs/current/sql-listen.html)，向本实例的浏览器连接分发信号。监听生效或恢复后，主动让在线客户端核对一次最新状态。若数据库连接池只在事务期间保持连接，另为监听使用直连或会话池。在线状态可另共用一个订阅。最后一位订阅者离开时释放闲置连接。

### 2. 按权限推送轻量信号

- 在同源 `GET /api/realtime/events` 上验证登录会话，从服务端身份确定订阅范围。变更到达时复核当前权限，不能依赖客户端提交的用户 ID。
- 改派时按该次变更找到新旧负责人。原负责人需要清除旧待办，只收到同步信号。后续详情请求按最新权限判定，失权后清除旧内容。
- 响应使用 `Content-Type: text/event-stream` 和 `Cache-Control: no-store, no-transform`。关闭代理缓冲，逐帧发送。长连接定期复核身份，失权后停止分发。浏览器断开时释放订阅。

单一数据源可以用下列三种帧。先确保订阅已生效，再在首连和重连时发送一次 `sync`。这次核对能补上首次查询与订阅生效之间的变更，包含已经删除的记录。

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

### 3. 按来源决定哪些查询可以降频

浏览器仍能收到心跳时，API 实例可能已经失去数据库监听。服务端定期检查数据库会话是否仍在监听目标通道、在线状态订阅是否可用，在就绪、失效和恢复时发送各来源状态。下面两条示例表示业务监听正常，在线状态暂时不可用，随后收到工单变更。

```text
data: {"type":"ready","database":true,"presence":false}

data: {"type":"change","resource":"ticket","id":"42","operation":"assigned"}

```

只有接收方有权知道对象标识时才发 `id`。对于刚失去权限的旧负责人，只提示核对本人待办。先验证所有写入路径都有对应的变更信号，再为该资源登记所依赖的来源和兜底周期。

```ts
type Health = { database: boolean, presence: boolean }
type Policy = { needs: (keyof Health)[], checkMs: number }
const policies = new Map<string, Policy>([
  ["tickets", { needs: ["database"], checkMs: 120_000 }],
  ["inbox",   { needs: ["database"], checkMs: 60_000 }],
  ["devices", { needs: ["database", "presence"], checkMs: 30_000 }],
])

function interval(key: string, baseMs: number, health: Health) {
  const policy = policies.get(key)
  if (baseMs <= 0 || !policy || !policy.needs.every(s => health[s])) return baseMs
  return Math.max(baseMs, policy.checkMs)
}
```

- 例中工单查询从每 30 秒一次改为每 120 秒一次。设备列表同时依赖设备资料和在线状态，仍按原来的 5 秒查询。在线状态订阅恢复时立即核对设备列表，随后改为 30 秒，工单无须重查。
- 原周期由业务状态决定，`0` 表示按需读取。仅对可降频的常规轮询使用此函数。短时进度、暂停、离线和限流沿用原规则。复用已有定时器。
- 连接中断或健康信息过期时将相关来源标为不可用。重连后按新就绪的来源合并核对一次，重复报告相同健康状态时不取数。初次就绪也要核对。

### 4. 合并信号，按范围刷新

同一标签页的组件按登录身份共用一条连接。下例用 TanStack Query v5 的 `QueryClient` 处理第 2 节的 `sync` 帧。工单详情、列表、待办的查询键都以 `[tenantId, userId, "work"]` 开头，后面再加资源类型、ID 或筛选条件。`sync` 没有对象标识，因此按此前缀更新。

```ts
// 放在会话层的 React 组件中。会话重验成功后递增 sessionVersion，recheckSession 保持引用稳定。
useEffect(() => {
  if (!tenantId || !userId || typeof EventSource === "undefined") return
  const stream = new EventSource("/api/realtime/events")
  const scope = { queryKey: [tenantId, userId, "work"] }
  let timer: ReturnType<typeof setTimeout> | undefined
  let dirty = false
  let nextRead = 0

  function flush() {
    timer = undefined
    if (!dirty || client.isFetching(scope)) return
    if (client.isMutating({ mutationKey: scope.queryKey })) return
    dirty = false
    nextRead = Date.now() + 1_000
    void client.invalidateQueries(scope, { cancelRefetch: false })
  }
  function schedule() {
    if (!dirty || timer !== undefined) return
    timer = setTimeout(flush, Math.max(80, nextRead - Date.now()))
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
- 缩小频繁更新的查询范围，避免慢列表阻塞详情。写入成功后取消旧读取或用版本号丢弃过时结果。保留滚动位置和编辑草稿，保存时校验版本并提示冲突。
- 示例只展示前台刷新调度。会话切换时应停流、取消旧请求、隔离或清除旧缓存，忽略旧连接的迟到回调。应区分临时网络错误和明确失权，后者立即移除受限内容。

带资源类型的信号与本地写入共用一份查询映射。先按身份隔离，再按受影响的范围判断。写入 ID 可由发起页按次生成，服务端随信号带回，仅用于识别重复更新。

| 变化 | 要核对的查询 | 容易遗漏的情况 |
| --- | --- | --- |
| 工单 42 从甲改派给乙 | 各自有权查看的详情、待办、列表和计数 | 涉及分组、筛选或分页时同时处理移出与移入，旧分组未知时让同类列表缓存过期 |
| 本页保存备注 | 写入结果覆盖的详情及相关列表 | 按写入 ID 只跳过本页已确认并更新的查询。信号先到、同账号另一窗口、额外的通知变更仍要处理 |
| 用户暂停列表更新 | 标记列表有变化，恢复时核对 | 保留手动刷新和写后确认，独立的全局未读数继续更新 |

未挂载的查询只标记过期。正在阅读时更新已有行的字段，新增或重排先提示数量，用户确认后应用已取回的顺序。

### 5. 根据业务轮次生成提醒

服务端为每次交接提供稳定的轮次键，例如 `ticket:42:assign:7`。改备注沿用原键，重新派工生成新键。避免使用会随普通编辑变化的 `updatedAt`。只在页面打开时提醒且能取得完整待办时，可以比较两次成功的快照。

```ts
// 仅传入同一账号、同一范围下成功取得的完整待办快照。
function arrivals(previous: Set<string> | undefined, current: Set<string>) {
  if (!previous) return []
  return [...current].filter(key => !previous.has(key))
}
```

首次只建立基准。失败或分页未收齐时保留上次基准。若要在离线后补看、跨设备同步已读或追溯中间状态，需持久保存个人通知。

#### 个人通知中心

- 按租户、接收人、业务类型、对象和轮次建立唯一约束。只给有资格的接收人建记录，用户自己修改普通字段时无需提醒本人，其他设备仍要同步。标题和跳转目标按当前权限返回，个人偏好与群聊推送分别设置。
- 将全局未读数、最近几条和读取边界放入摘要。历史列表按需分页，不能用首页条数推算总数。若要求每条都处理，按游标补读完整增量，最近几条只用于预览。
- 阅读时间 `readAt` 与业务处理时间 `resolvedAt` 各自维护。未读看前者，待处理看事项是否需要行动且尚未解决。只有业务状态变化才结束对应轮次。

| 乙的操作或业务变化 | 未读 | 待处理 | 主动提醒 |
| --- | --- | --- | --- |
| 接到第 7 轮派工 | 是 | 是 | 按偏好提醒一次 |
| 在另一台设备打开通知 | 否 | 是 | 无 |
| 完成工单或被撤回 | 否，保留之前的阅读结果 | 否 | 无 |
| 再次接到第 8 轮派工 | 新记录未读 | 是 | 可再次提醒 |

#### 「全部已读」的范围

乙看到的摘要截至第 105 条，点击后第 106 条到达。若通知按提交顺序编号，客户端提交 `{"through":"105"}`。服务端按当前租户、登录账号和约定范围，仅将编号不超过 105 的未读记录标为已读，通知该账号的其他窗口核对摘要。第 106 条保持未读。

若编号分配与提交可能乱序，仅凭最大编号会误标迟交的通知。需要严格限定已展示范围时，使用明确的 ID 集合或服务端快照令牌。筛选页应明确只处理筛选结果，或隐藏全局操作。

#### 多窗口只提醒一次

1. 新指派、需答复或可处理的失败优先提醒。普通编辑静默同步，成功消息可仅入列表。首次登录展示已有未读，重连后核对增量，积压多条时合并提示。展示前再核对账号、权限、未读、处理状态和偏好。
2. 前台优先显示可直达详情的站内提示。仅在用户开启并授予[桌面通知权限](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API/Using_the_Notifications_API)时，后台页才为此保留监听。收到个人信号后短暂等待前台处理，再核对个人摘要。桌面预览默认隐藏正文，声音默认关闭，可单独开启。
3. 同源窗口用 [Web Locks](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API) 串行检查并登记已认领的提醒。站内和桌面共用「租户、账号、通知 ID」去重，`localStorage` 只保留有限数量的 ID。锁或存储不可用时退回单窗口去重。跨设备的已读和严格去重交给服务端。

### 6. 过滤心跳，确认真正的离线

维护设备状态时，分开记录连接是否健康、设备最后上报和业务最后活跃时间。设备续期不代表用户刚有操作。

- 报告到达先续期，仅比较界面关心的字段，例如在线状态、运行任务和可用能力。忽略每次都变的采集时间。即使任务数没变，能力变化也要让相关视图更新。
- 静默掉线没有最后一条消息。可按到期时间查找候选设备，多个实例用设备 ID 和心跳版本做条件更新，只有成功的实例继续。在发出告警的事务中锁定设备并复核最新心跳，若已续期则跳过。
- 列表展示离线与发出告警分别判断。例如仅在运行中任务受影响时提醒相关负责人，同一轮掉线合并提醒，重连后解除。

## 运行建议

以下参数用于起步，按允许延迟、接口成本和代理超时调整。

| 场景 | 建议 |
| --- | --- |
| 短时间连续变更 | 固定窗口合并，例如 80 毫秒。同一资源持续变更时将事件触发的读取限制在每秒一次，保留末次补读 |
| 连接空闲 | 每 20 秒发送心跳，间隔小于代理空闲超时。注释帧只保活，浏览器要判断静默断流时改发可观察的心跳事件，例如 45 秒未收到任何事件才重连 |
| 连接异常 | 原生 EventSource 正在重连时避免再开连接。自行管理重试时只保留一个重试计时器，采用退避和抖动，遵守服务端等待时间。主动关闭或失权后停止重试 |
| 故障排查 | 分别观察上游订阅、浏览器收帧、查询发起和画面更新。用同一次变更的标识串起耗时，不记录正文和凭据 |
| 关闭页面后仍需提醒 | 单独评估 [Web Push 与 Service Worker](https://developer.mozilla.org/en-US/docs/Web/API/Push_API)，同时保留可查询的站内记录 |

## 如何验收

在隔离环境通过实际代理登录两个账号，接收端开两个同源标签页。验证跨设备已读时再加一个独立浏览器上下文。先确认更新发生在下一轮轮询前，再按业务目标约定延迟和请求预算。

| 场景 | 操作和预期 |
| --- | --- |
| 写入覆盖 | 让写入和订阅落在不同服务实例。分别从页面、后台任务或回调写入。回滚无提醒，无关账号收不到个人信号 |
| 请求竞态 | 延迟旧查询，期间改派并移动分组。旧响应不能覆盖新状态，列表移入移出正确。输入、焦点、滚动和展开状态保留 |
| 部分故障 | 保持 SSE 连通，分别断开数据库监听、在线状态订阅。只有依赖故障来源的查询恢复原频率。断线期间删除记录，恢复后应消失 |
| 通知边界 | 让待办总数不变但换一条工单。验证重复信号、撤回再派、双窗口前后台切换、已读后仍待处理、全部已读时并发新增、撤权或切换账号 |
| 心跳与到期 | 连续 10 次同状态上报不额外查列表。仅改变一项可见能力应刷新。在过期处理前重连，无误报 |

### 验收指标

分开记录以下四项，注明测试环境、样本量、失败和超时次数。数值只是示例，请按业务要求设定预算。

- **单次更新**按接收端显示变化的时间与写入成功响应时间之差计算。用同一时钟分别统计列表更新、通知到达和跨端已读的 P95，例如不超过 2 秒。有采集或批量上报时，另测从源头变化到界面更新的总耗时。各段 P95 不能直接相加。
- **断线恢复**从网络恢复开始计时，直到离线期间的变化全部可见，例如不超过 5 秒。上游订阅的恢复耗时单独统计。
- **空闲请求量**按每页每分钟统计。前台稳定后连续观察数分钟，计入全局未读摘要。例如 5 分钟内 18 次业务请求，平均每分钟 3.6 次。后台请求、重连和心跳另计。
- **突发写入**可用 8 路并发提交 100 次变更。统计每页实际查询次数和末次提交后数据追平的时间，核对最终行、总数和未读数，单列结果。
