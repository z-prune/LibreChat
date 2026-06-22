# Memory

> Chronological action log. Hooks and AI append to this file automatically.
> Old sessions are consolidated by the daemon weekly.

## Session: 2026-06-17 11:39

| Time | Action | File(s) | Outcome | ~Tokens |
|------|--------|---------|---------|--------|
| 13:51 | Reviewed staged OpenWolf setup and prepared commit | .wolf/*, CLAUDE.md, .gitignore | excluded local .webui_secret_key from commit | ~0 |
| 13:58 | Diagnosed MongoDB authorization error from startup log | MONGO_URI, .wolf/buglog.json | auth succeeds but lccuser lacks lcctest read privilege | ~500 |
| 15:02 | Diagnosed missing Feishu SSO button on deployed /login via /api/config, FEISHU_SSO env, and image freshness checks | api/server/routes/config.js; packages/api/src/auth/feishu.ts; deploy-compose.yml | likely deployment env/image mismatch; local runtime advertises feishuLoginEnabled=true | ~1800 |
| 15:15 | Changed Feishu SSO callback success fallback to the chat route and updated examples/tests | packages/api/src/auth/feishu.ts; packages/api/src/auth/feishu.spec.ts; .env.example; 飞书SSO与系统界面集成方案.md; .env | default callback redirect is now /c/new; targeted Jest and packages/api build passed | ~1600 |
| 17:36 | Diagnosed K8s Nginx 503 after Feishu env as Redis topology/connectivity failure, not Feishu-specific | packages/api/src/cache/cacheConfig.ts; packages/api/src/cache/redisClients.ts; .env.example | USE_REDIS_CLUSTER only fits real Redis Cluster; ECONNRESET points to Redis endpoint/auth/TLS/topology mismatch | ~1800 |
| 17:43 | Answered exact Redis Cluster env mapping for 3 hosts x 2 ports and warned to omit empty REDIS_USERNAME | packages/api/src/cache/cacheConfig.ts; packages/api/src/cache/redisClients.ts | recommend comma-list all six redis://host:port nodes plus password Secret and USE_REDIS_CLUSTER=true | ~1200 |
| 18:04 | fixed Feishu SSO gateway root login URL fallback and verified targeted tests | packages/api/src/auth/feishu.ts, packages/api/src/auth/feishu.spec.ts, .env.example, 飞书SSO与系统界面集成方案.md | passes targeted Jest and diff check | ~1500 |
| 18:05 | re-ran Feishu SSO targeted Jest and diff whitespace checks after final URL-order tweak | packages/api/src/auth/feishu.ts, packages/api/src/auth/feishu.spec.ts | 17 tests passed; git diff --check clean except CRLF warnings | ~500 |
| 18:53 | investigated post-build @keyv/redis ECONNRESET report against current SSO diff | packages/api/src/auth/feishu.ts, packages/api/src/cache/redisClients.ts, .dockerignore, Dockerfile.dev | Redis error source is runtime Redis client, not touched by SSO URL fix | ~900 |
| 19:04 | diagnosed Feishu 20029 redirect URL error and added ssoToken/gitpToken callback aliases | packages/api/src/auth/feishu.ts, packages/api/src/auth/feishu.spec.ts, feishu-callback-对接说明.md, 飞书SSO与系统界面集成方案.md | targeted Jest 18 passed; config requires Feishu app whitelist gateway ssoToken and gateway appId mapping to LibreChat callback | ~1400 |
| 08:28 | added sanitized Feishu callback payload logging for container console diagnostics | packages/api/src/auth/feishu.ts, packages/api/src/auth/feishu.spec.ts | logs method/path/params/query/body with token fields redacted; targeted Jest 18 passed and diff check clean except CRLF warnings | ~900 |
| 08:51 | fixed Feishu SSO callback provisioning by query/body token support and userCode/userNo upsert | packages/api/src/auth/feishu.ts, api/server/routes/feishu.js, packages/data-schemas/src/schema/user.ts, packages/api/src/auth/feishu.spec.ts | GET/POST callback reads token from query/body, fetches getLoginUser, upserts by userCode/userNo; targeted Jest 21 passed and data-schemas build passed | ~1800 |
| 09:24 | rebuilt packages/api after deployed callback response proved stale dist/image | packages/api/dist/index.cjs, .wolf/buglog.json | dist now contains gitpToken/ssoToken support and callback payload logging; deployment must rebuild/pull new image | ~700 |

## Session: 2026-06-18 10:03

| Time | Action | File(s) | Outcome | ~Tokens |
|------|--------|---------|---------|--------|
| 10:03 | 复现 20029 重定向URL有误 定位为飞书白名单/网关配置 非LibreChat代码 | buglog.json | bug-006 occurrences+1 | ~6k |
| 10:15 | 用户纠正:SSO是自建网关非飞书官方API LibreChat只对接网关 20029发生在跳网关之后非本项目代码 | docs/飞书集成登录.md | 修正理解 | ~4k |
| 10:25 | 确诊:能用应用appId=cli_aa843f75bb235cef LibreChat appId=cli_aaa6417370f85ccd 不同 后者安全权限未配致20029 非代码问题 | docs/飞书集成登录.md | 确诊 给出管理员配置步骤 | ~3k |
| 10:35 | curl直打回调验证:payload/received日志正常 镜像新 假token致GatewayLookupFailed为预期 真实流程无回调日志=网关送错首页web.gitp 需改网关appId业务首页为lcctest回调 | packages/api/src/auth/feishu.ts | 回调端点确认正常 卡点在网关 | ~5k |

## Session: 2026-06-18 16:52

| Time | Action | File(s) | Outcome | ~Tokens |
|------|--------|---------|---------|--------|
| 16:59 | Edited packages/api/src/auth/feishu.ts | sanitizeFeishuLogPayload() → payload() | ~158 |
| 16:59 | Edited packages/api/src/auth/feishu.ts | reduced (-15 lines) | ~46 |
| 16:59 | Edited packages/api/src/auth/feishu.ts | removed 51 lines | ~10 |
| 17:00 | Edited packages/api/src/auth/feishu.spec.ts | 10→10 lines | ~104 |
| 17:01 | unredact feishu callback log + diagnose missing callback | feishu.ts, feishu.spec.ts, buglog.json | done, tests 21/21, rebuilt dist | ~6k |
| 17:01 | Session end: 4 writes across 2 files (feishu.ts, feishu.spec.ts) | 4 reads | ~646 tok |
| 17:05 | Session end: 4 writes across 2 files (feishu.ts, feishu.spec.ts) | 4 reads | ~646 tok |

## Session: 2026-06-18 17:06

| Time | Action | File(s) | Outcome | ~Tokens |
|------|--------|---------|---------|--------|

## Session: 2026-06-22 08:29

| Time | Action | File(s) | Outcome | ~Tokens |
|------|--------|---------|---------|--------|
