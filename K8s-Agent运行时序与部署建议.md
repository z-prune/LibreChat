# LibreChat K8s Agent 运行时序与部署建议

## 核心结论

- K8s 横向扩缩容不会让“每个用户固定绑定一个独立 Agent 或独立 Pod”。
- Agent 配置是 MongoDB 中的共享业务资源，访问由用户、租户和 ACL 权限控制。
- 用户每发起一次活跃 Agent 生成，会创建一个独立的 stream job、`AgentClient` 和本次运行的 Agent Graph。
- 正在执行的 Agent Graph 仍留在承载该请求的 API Pod 进程内；Redis 用于跨 Pod 的 job 元数据、事件发布、stream 恢复和 abort 协调。
- 扩容增加的是可承载的并发请求/run 能力，不是把已运行的 Agent Graph 在 Pod 之间自动迁移。

## 运行时序图

```mermaid
sequenceDiagram
    autonumber
    actor User as 用户
    participant Browser as 浏览器
    participant Ingress as Ingress / LB
    participant PodA as LibreChat API Pod A
    participant PodB as LibreChat API Pod B
    participant Jobs as GenerationJobManager
    participant Redis as Redis
    participant Mongo as MongoDB
    participant ObjectStore as 对象存储
    participant CodeAPI as Code API 沙箱
    participant MCP as MCP / Actions / Search
    participant LLM as LLM Provider

    User->>Browser: 在 Agent 对话页发送消息
    Browser->>Ingress: POST /api/agents/chat
    Ingress->>PodA: 路由到某个 API Pod
    PodA->>Jobs: createJob(streamId = conversationId, userId)

    alt 启用 USE_REDIS / USE_REDIS_STREAMS
        Jobs->>Redis: 写入 job 元数据、running 状态、stream 信息
    else 未启用 Redis stream
        Jobs->>PodA: job / stream 状态仅保存在 Pod A 进程内存
    end

    PodA-->>Browser: 返回 streamId、conversationId、status=started
    Browser->>Ingress: 订阅 SSE stream

    alt SSE 仍路由到 Pod A
        Ingress->>PodA: 连接本地 runtime
    else SSE 路由到 Pod B，且 Redis 可用
        Ingress->>PodB: 连接 stream
        PodB->>Redis: getResumeState / subscribe pubsub
        Redis-->>PodB: 回放已聚合内容并转发后续事件
    else SSE 路由到 Pod B，但 Redis 不可用
        PodB-->>Browser: 无法可靠找到 Pod A 内存中的 job
    end

    PodA->>Mongo: 读取用户、会话、Agent、ACL、Skill 状态
    PodA->>ObjectStore: 按需读取上传文件、Agent 资源文件
    PodA->>PodA: initializeClient，加载工具定义和 Agent 上下文
    PodA->>PodA: createRun(主 Agent + handoff / parallel / subagent 配置)

    PodA->>LLM: 发起模型调用

    opt 工具调用
        PodA->>MCP: 调用 MCP、Actions、Web Search 等工具
        PodA->>CodeAPI: 调用 bash / read_file / create_file / edit_file 等沙箱工具
        MCP-->>PodA: 返回工具结果
        CodeAPI-->>PodA: 返回沙箱执行结果
        PodA->>LLM: 带工具结果继续推理
    end

    loop 流式输出
        PodA->>Jobs: emitChunk(...)
        alt Redis stream 模式
            Jobs->>Redis: appendChunk / publish event
            Redis-->>PodB: 转发给跨 Pod 订阅者
        end
        PodA-->>Browser: SSE chunk（浏览器连到 Pod A 时）
        PodB-->>Browser: SSE chunk（浏览器连到 Pod B 时）
    end

    PodA->>Mongo: 保存消息、会话、usage、运行结果
    PodA->>Jobs: emitDone / completeJob
    Jobs->>Redis: 写入 finalEvent，按 TTL 或完成策略清理
    Browser-->>User: 展示最终响应
```

## 对象与状态边界

| 对象 / 状态 | 默认位置 | K8s 多 Pod 生产建议 | 说明 |
| --- | --- | --- | --- |
| Agent 定义 | MongoDB | 外置 MongoDB HA | 是共享配置，不是每用户常驻进程。 |
| 用户、会话、消息 | MongoDB | 外置 MongoDB HA | 所有 Pod 通过同一个业务库读取。 |
| 活跃 stream job 元数据 | 内存或 Redis | Redis | 多 Pod 必须启用 Redis，否则跨 Pod 订阅/恢复不可靠。 |
| 活跃 Agent Graph / AbortController | API Pod 进程内 | 仍在执行 Pod 内 | Redis 不能迁移正在运行的 Graph，只能协调事件和恢复。 |
| SSE 事件和已聚合内容 | 内存或 Redis | Redis stream/pubsub | 便于浏览器重连或连接到其他 Pod。 |
| 文件二进制内容 | local / 对象存储 | S3、Azure Blob、Firebase、CloudFront 等对象存储 | 避免多 Pod 写本地卷。 |
| RAG / 向量数据 | RAG API / vector DB | 外置 RAG API + vector DB | 按 tenant/user namespace 做隔离。 |
| 搜索索引 | MeiliSearch | 独立 MeiliSearch | 不放在 API Pod 内。 |
| Bash / 文件读写沙箱 | Code API | 独立沙箱池 | 不应在 LibreChat API Pod 内执行用户代码。 |
| MCP 连接与工具调用 | API Pod + 外部 MCP | MCP 服务独立部署 | 需要为多 Pod 和并发调用规划连接数。 |

## 部署建议

1. API Pod 保持可替换
   - 使用 Deployment + HPA 横向扩缩容 API Pod。
   - 所有 Pod 使用相同镜像、`librechat.yaml`、环境变量和 Secret。
   - `JWT_SECRET`、`JWT_REFRESH_SECRET`、`CREDS_KEY`、`CREDS_IV`、OIDC/SAML session secret 必须在所有 Pod 中保持一致。

2. Redis 作为多 Pod 必选组件
   - 设置 `USE_REDIS=true` 和 `REDIS_URI`。
   - `USE_REDIS_STREAMS` 未显式设置时会跟随 `USE_REDIS`；生产建议保持开启。
   - 多套环境共用 Redis 时设置 `REDIS_KEY_PREFIX` 或 `REDIS_KEY_PREFIX_VAR`，避免 key 冲突。
   - Redis 承载 cache、OAuth/SAML session、并发计数、resumable stream job、pub/sub 和 abort 协调。

3. 外置所有状态服务
   - MongoDB 使用副本集或托管集群，并启用认证、TLS、备份、监控。
   - 文件存储使用对象存储；不要依赖每个 Pod 本地目录。
   - MeiliSearch、RAG API、向量库、Code API、MCP Server 都应独立部署和扩容。
   - Helm 默认 PVC / `ReadWriteOnce` 更适合单副本或开发环境，多副本生产要改成对象存储或真正可共享存储。

4. 处理 SSE 和长连接
   - Ingress / LB 需要允许长时间 SSE 连接，避免过短 idle timeout。
   - 关闭会破坏流式输出的代理缓冲，确保 chunk 能及时到达浏览器。
   - 启用 Redis 后不强依赖 sticky session；但 sticky session 可以降低跨 Pod 恢复路径复杂度。
   - 不启用 Redis 时，多副本下强烈建议 sticky session，否则 stream 连接可能落到没有本地 job 的 Pod。

5. 控制并发和容量
   - 启用 `LIMIT_CONCURRENT_MESSAGES=true` 控制单用户并发生成。
   - 根据目标设置 `CONCURRENT_MESSAGE_MAX`，默认思路是限制单用户并发，而不是限制在线人数。
   - 对 LLM provider、Web Search、RAG、Code API、MCP 都要单独做配额、限流和熔断。
   - “5000 在线”不等于“5000 个并发 Agent Graph 正在执行”；后者需要专项压测。

6. 沙箱单独生产化
   - Code API 沙箱池设置 CPU、内存、磁盘、超时和并发限制。
   - 使用 NetworkPolicy 限制沙箱访问内网和元数据服务。
   - 沙箱文件生命周期、对象存储权限、审计日志要单独设计。
   - 对高风险工具调用增加审批、审计或 DLP 检查。

7. Pod 生命周期管理
   - 设置合理的 `terminationGracePeriodSeconds`，避免滚动更新或缩容直接杀掉正在执行的 run。
   - 使用 readiness probe 控制新 Pod 只有初始化完成后再接流量。
   - 使用 PodDisruptionBudget 避免维护窗口一次性驱逐过多副本。
   - 缩容时需要接受一个事实：已经在被缩容 Pod 内执行的 Agent Graph 不能自动迁移到其他 Pod。

8. Deployment Skills 和配置一致性
   - Deployment Skills 是服务启动时从部署目录加载；所有 Pod 的 skill 文件必须一致。
   - 使用 ConfigMap/镜像内置 skill 时，变更后需要滚动重启 Pod 才能保证所有副本加载同一版本。
   - 如果只改某个 Pod 的本地文件，会造成不同 Pod 可见 Skill 不一致。

## 注意事项

- 不要把“Pod 可横向扩容”理解成“完全无状态”。活跃 Graph、AbortController、部分工具连接仍在进程内。
- 不要把“Redis 支持跨 Pod stream 恢复”理解成“运行中的 Agent 可以迁移”。Redis 解决的是事件、元数据和恢复，不迁移执行栈。
- 不要按在线用户数直接估算 Agent 数。空闲用户不会占用活跃 Agent run；一个用户也可能同时打开多个活跃 run。
- 不要默认把 local 文件存储、RWO PVC、单实例 MongoDB、无 Redis 的配置用于多副本生产。
- 不要承诺默认支持 5000 并发 Agent 执行；需要按 LLM、Code API、MCP、RAG、Redis、MongoDB、Ingress 长连接做压测。
- 不要只看 API Pod CPU。Agent 压力常常转移到外部 LLM、沙箱池、对象存储、搜索/RAG 和 MCP 服务。

## 代码依据

- `api/server/controllers/agents/request.js:150`：Agent controller 使用 resumable stream，先返回 `streamId`，客户端再订阅 SSE。
- `api/server/controllers/agents/request.js:196`：新会话下预生成 `conversationId`，并让 `streamId === conversationId`。
- `api/server/controllers/agents/request.js:209`：每次生成通过 `GenerationJobManager.createJob(...)` 创建 job。
- `api/server/controllers/agents/client.js:1072`：本次运行收集主 Agent 和额外 Agent 配置。
- `api/server/controllers/agents/client.js:1125`：通过 `createRun(...)` 创建本次 Agent run。
- `api/server/controllers/agents/client.js:1154`：将本次 run 的 Graph 挂到 `GenerationJobManager`。
- `packages/api/src/stream/GenerationJobManager.ts:147`：job store 和 event transport 可以从内存替换为 Redis，以支持 horizontal scaling。
- `packages/api/src/stream/GenerationJobManager.ts:172`：runtime state 是每个 API 实例内存中的 `Map`。
- `packages/api/src/stream/GenerationJobManager.ts:174`：running jobs 是当前进程内正在生成的 job 集合。
- `packages/api/src/stream/createStreamServices.ts:53`：stream 服务会根据 `USE_REDIS_STREAMS` 自动选择 Redis 或内存实现。
- `packages/api/src/cache/cacheConfig.ts:20`：`USE_REDIS_STREAMS` 控制 resumable stream job 是否使用 Redis。
- `packages/data-schemas/src/schema/agent.ts:62`：Agent 文档有 `author`。
- `packages/data-schemas/src/schema/agent.ts:138`：Agent 以 `id + tenantId` 建唯一索引。
