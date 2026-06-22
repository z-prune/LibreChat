# Cerebrum

> OpenWolf's learning memory. Updated automatically as the AI learns from interactions.
> Do not edit manually unless correcting an error.
> Last updated: 2026-06-17

## User Preferences

<!-- How the user likes things done. Code style, tools, patterns, communication. -->

## Key Learnings

- **Project:** LibreChat
- **Description:** <p align="center">

- **2026-06-17:** LibreChat `Connected to MongoDB` followed by `not authorized on <db> to execute find: roles` means credentials/authSource worked, but the Mongo user still lacks privileges on the target application DB.

- **2026-06-17:** LibreChat Feishu SSO button visibility is controlled by `/api/config.feishuLoginEnabled`; it is true only when `FEISHU_SSO_ENABLED=true`, `FEISHU_SSO_GATEWAY_BASE_URL` is set, and `FEISHU_SSO_LOGIN_URL` is set. If deployed with the upstream `registry.librechat.ai/...` image instead of a custom build, the custom Feishu frontend/backend code may be absent.

- **2026-06-17:** Feishu SSO successful callbacks should land on LibreChat's chat route `/c/new`; keep `FEISHU_SSO_SUCCESS_REDIRECT` aligned in runtime env because explicit env values override the code default.

- **2026-06-17:** LibreChat K8s `Nginx 503` with `@keyv/redis client error: read ECONNRESET` should be diagnosed from Redis first, not Feishu SSO; `USE_REDIS_CLUSTER=true` is only for real Redis Cluster endpoints, and Sentinel/master-replica needs a stable single master/proxy endpoint or custom Sentinel support.

- **2026-06-17:** For a real Redis Cluster with 3 masters and 3 replicas exposed as 10.88.0.189-191 on ports 7100/7101, configure LibreChat with `USE_REDIS_CLUSTER=true` and a comma-separated `REDIS_URI` listing all six `redis://host:port` startup nodes; omit `REDIS_USERNAME` unless Redis ACL has a non-default username.

- **2026-06-17:** Goer Feishu SSO login entry must use `/auth/lark/goeroptics/ssoToken`; pointing `FEISHU_SSO_LOGIN_URL` at the gateway root produces a 401 login-session-timeout response before LibreChat callback runs.

- **2026-06-17 (corrected 2026-06-18):** Goer "飞书集成登录" is a CUSTOM enterprise gateway SSO, NOT Feishu Open Platform OAuth. LibreChat only redirects `/login` → `http://gateway.gitp.goeroptics.com/auth/lark/goeroptics/ssoToken?appId=xxx`; the gateway handles identity and calls back `http://<app-host>/auth/feishu/callback` with a token. LibreChat consumes gateway endpoints only (`ssoToken` entry, `/system/userApi/checkLogin`, `/system/userApi/getLoginUser`, `gitpToken` callback). LibreChat callback accepts `bpmToken`/`ssoToken`/`gitpToken`/legacy `code`. Per docs/飞书集成登录.md, each NEW appId must register the ssoToken address into its 安全权限 and have `contact:user.employee_id:readonly`.

- **2026-06-18:** Goer Feishu SSO callback must handle both GET and POST `/auth/feishu/callback`, read `bpmToken`/`ssoToken`/`gitpToken`/`code` from query or body, call `/system/userApi/getLoginUser`, and upsert LibreChat users by the unique `userCode`/`userNo` identifiers before falling back to email.

## Do-Not-Repeat

<!-- Mistakes made and corrected. Each entry prevents the same mistake recurring. -->
<!-- Format: [YYYY-MM-DD] Description of what went wrong and what to do instead. -->

- [2026-06-18] Do not treat `[Feishu SSO] Redirecting to gateway login` as proof that LibreChat callback ran; that log is only the first-hop `/auth/feishu` controller. Callback execution is proven by `[Feishu SSO] Callback request payload` or later callback logs.

- [2026-06-18] Do not describe Goer Feishu SSO as Feishu Open Platform OAuth or attribute errors to "Feishu API". It is a custom enterprise gateway SSO. A `重定向 URL 有误 / 20029` error appears AFTER LibreChat's 302 to the gateway, so it is a gateway/appId 安全权限 config issue (per-appId redirect whitelist), not LibreChat code. The differentiator vs working apps is the appId's 安全权限 registration and/or the gateway's per-appId allowed callback domain.

## Decision Log

<!-- Significant technical decisions with rationale. Why X was chosen over Y. -->



- **2026-06-18:** `@librechat/api` runtime is loaded from `packages/api/dist`; after editing `packages/api/src/auth/feishu.ts`, rebuild `packages/api` or Docker images can continue serving stale Feishu callback logic such as `Missing authentication parameter: bpmToken or code`.
