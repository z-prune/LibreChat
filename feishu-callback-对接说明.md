# `/auth/feishu/callback` 回调逻辑对接说明

> 目标读者：希望复刻 SkillHub「企业 SSO 网关」登录回调的其他系统开发者。
> 本文档抽取自 `app/modules/auth/router.py` 的 `feishu_callback` 与 `app/modules/auth/sso_gateway.py`，描述完整接口契约与处理步骤，可直接照此实现。

## 1. 总览

`/auth/feishu/callback` 是**企业 SSO 网关**（`gateway.gitp.goeroptics.com`）认证完成后回调本系统的入口。本系统不直接对接飞书 Open API，不持有 `app_secret`，所有飞书 OAuth 握手由网关完成。本端只负责：

1. 拿到网关回调带来的 token（`bpmToken`）或旧式 `code`；
2. 用 token 反查网关，拿到标准化用户信息；
3. 在本地 `USER` 表匹配或创建用户；
4. 签发**本系统自己的 JWT**，写入 httponly Cookie；
5. 302 跳转到业务首页。

> 关键设计：网关 token 只用于「首次换取用户信息」，之后本系统完全用自签 JWT 维持会话，与网关解耦。

## 2. 端点契约

```
GET /auth/feishu/callback
```

| Query 参数 | 必填 | 说明 |
|------------|------|------|
| `bpmToken` / `ssoToken` / `gitpToken` | 多选一 | **网关模式**（推荐/新）。网关回调时携带的 SSO token；不同网关入口命名可能不同 |
| `userName` | 否 | 网关附带的用户名，仅作日志/审计，不参与认证判定 |
| `code` | 二选一 | **旧飞书直连模式**（兼容保留）。飞书 OAuth authorization code |
| `redirect` | 否 | 预留的回跳地址参数 |

判定规则：`bpmToken` 优先，其次 `ssoToken`、`gitpToken`，最后兼容 `code`；都没有 → `400 缺少认证参数`。

### 返回

- 成功：`303` 重定向到 `/catalog`，并 `Set-Cookie: skillhub_token=<JWT>`
- 失败：抛 `HTTPException`，状态码见第 6 节

## 3. 处理流程（网关模式）

```mermaid
sequenceDiagram
    actor U as 浏览器
    participant SH as 本系统
    participant GW as SSO 网关

    GW-->>U: 302 /auth/feishu/callback?bpmToken=xxx&userName=yyy
    U->>SH: GET /auth/feishu/callback?bpmToken=xxx
    SH->>SH: 入口审计 _log_callback_entry（写 AUDIT_LOG，user_id 空）
    SH->>GW: GET /system/userApi/getLoginUser (Header: Authorization)
    GW-->>SH: {id, name, userCode, emaila, telephone, enabled, ...}
    alt user_info 为空
        SH-->>U: 401 SSO 认证失败
    else enabled == 0
        SH-->>U: 403 账号已被禁用
    end
    SH->>SH: find_or_create_gateway_user(db, user_info)
    SH->>SH: 签发 JWT(session) + db.commit()
    SH->>SH: add_audit_log(action=sso_login)
    SH->>SH: _apply_usercode_ticket（设备码流程收尾，可选）
    SH-->>U: 303 → /catalog + Set-Cookie skillhub_token=JWT
```

### 步骤拆解（对应代码）

1. **入口审计**：无论后续成败，先写一条 `sso_callback_entry` 审计（`user_id=None`，`username="(sso_preauth)"`），记录完整请求 URL + 参数 + UA，便于追踪未创建成功的用户。
2. **换用户信息**：`get_gateway_user_info(bpmToken)` 调网关 `getLoginUser`。注意——**先完成外部 HTTP 调用，再获取 DB session**，避免 HTTP 等待期间空占连接池。
3. **禁用拦截**：`user_info["enabled"] == 0` → `403`。
4. **匹配/创建用户**：在 `async with async_session_factory()` 内调 `find_or_create_gateway_user`，失败 `500`。
5. **签发 JWT**：`create_skillhub_token(user.id, user.username, "session")`，然后 `db.commit()`。
6. **审计在 commit 之后**：`add_audit_log` 用独立 session，外键依赖用户行已提交，否则新用户未提交时会死锁。
7. **设备码收尾**（可选）：若请求带 pending ticket cookie，走 CLI 设备码登录收尾，返回成功/不匹配页面，不再跳 catalog。其他系统若无 CLI 登录场景可跳过。
8. **设置 Cookie + 跳转**：`Set-Cookie` 后 `303 → /catalog`。

## 4. 网关 HTTP 接口契约

网关基址：`settings.sso_gateway_base_url`（如 `http://gateway.gitp.goeroptics.com`）。
认证头：`Authorization: <prefix> <token>`，`prefix` 默认 `Goertek`（`settings.sso_auth_header_prefix`）。

### 4.1 验证 token（可选，callback 网关模式未强制调用，但 `/sso/callback` 用了）

```
GET /system/userApi/checkLogin
Header: Authorization: Goertek <token>
→ 返回纯文本 "true" / "false"（大小写不敏感，strip 后比较）
```

### 4.2 获取用户信息（核心）

```
GET /system/userApi/getLoginUser
Header: Authorization: Goertek <token>
→ 200 JSON:
{
  "id":        "技术平台用户ID",
  "name":      "真实姓名",
  "userCode":  "AD域账号",
  "userNo":    "工号",
  "gender":    "1=男 / 2=女",
  "emaila":    "邮箱（注意字段名拼写为 emaila）",
  "telephone": "手机号",
  "enabled":   1
}
```

超时建议 10s；异常或非 2xx → 返回 `None`，上层转 `401`。

## 5. 用户字段映射与匹配规则

### 网关响应 → 本地 USER 表

| 网关字段 | USER 字段 | 说明 |
|----------|-----------|------|
| `id` | `plat_id` | 技术平台用户ID |
| `name` | `name` | 真实姓名 |
| `userCode` | `username` | AD 域账号，最稳定主键 |
| `userNo` | `user_no` | 工号 |
| `gender` | `gender` | 仅接受 "1"/"2" |
| `emaila` | `email` | 字段名拼写为 `emaila` |
| `telephone` | `telephone` | 手机号 |
| `enabled` | `is_active` | 1=有效, 0=禁用 |

### `find_or_create_gateway_user` 匹配优先级

按顺序命中即更新资料返回，全不中则创建：

1. `username == userCode`（最稳定）
2. `plat_id == id`
3. `email == emaila`
4. `user_no == userNo`（排除 "0"）
5. **创建新用户**：
   - `username` 兜底链：`userCode` → `name` 去空格小写 → `sso_<plat_id>`
   - `email` 兜底：`<username>@goeroptics.com`
   - `hashed_password=""`（SSO 用户无本地密码）
   - Oracle 下显式取 `USER_ID_SEQ.NEXTVAL` 作为 ID（不存在则建序列），失败兜底 `MAX(ID)+1`
   - `db.flush()` 捕获 `IntegrityError`（并发竞态）→ 回滚后按 username/plat_id/email/user_no 重新查一次
   - 分配默认角色 `user`（失败非致命，仅告警）

> 匹配阶段命中时，会顺带用网关最新资料覆盖 `name/telephone/gender/user_no/email/plat_id/username`（`_update_user_from_gateway`）。

## 6. 错误码

| 状态码 | 触发条件 |
|--------|----------|
| `400` | `bpmToken` 与 `code` 均缺失 |
| `401` | `get_gateway_user_info` 返回空（token 无效/网关异常） |
| `403` | `enabled == 0` 账号禁用 |
| `500` | `find_or_create_gateway_user` 返回空（创建/匹配失败） |

> 注意：本端点对外不暴露异常堆栈，DB 异常一律 `rollback` 后重抛由全局错误处理返回通用页面。

## 7. JWT Cookie 契约

| 项 | 值 |
|----|----|
| Cookie 名 | `skillhub_token` |
| 内容 | `create_skillhub_token(user.id, user.username, "session")` 签发的 JWT |
| `max_age` | 86400（24h） |
| `httponly` | true |
| `samesite` | `settings.cookie_samesite`（默认 `lax`，仅接受 lax/strict/none） |
| `secure` | `settings.cookie_secure` |

JWT payload 含 `type` 字段区分用途：`session`（Cookie，24h）/ `api`���Bearer，长期）。回调签发的是 `session`。

## 8. 仿照实现 Checklist

照此清单即可在其他系统复刻：

- [ ] 配置网关基址、移动端地址、`appId`、认证头前缀
- [ ] 飞书开放平台内该 `appId` 的重定向 URL 必须配置为网关回调地址：`http://gateway.gitp.goeroptics.com/auth/lark/goeroptics/ssoToken`
- [ ] 企业 SSO 网关内该 `appId` 必须映射到本系统回调地址：`/auth/feishu/callback`
- [ ] 实现 `getLoginUser` 调用（先 HTTP 后取 DB 连接）
- [ ] 实现 `enabled==0 → 403` 禁用拦截
- [ ] 实现用户四级匹配 + 创建（含并发 IntegrityError 兜底）
- [ ] 创建用户时 SSO 用户 `hashed_password` 置空，分配默认角色
- [ ] 签发自系统 JWT，commit 后再写审计（避免外键死锁）
- [ ] 入口审计：无论成败先记一条 preauth 审计
- [ ] `Set-Cookie`（httponly）后 303 跳业务首页
- [ ] 全程异常不外泄堆栈

## 9. 关联端点（同一套网关认证，可参考）

| 端点 | 场景 | 与 callback 差异 |
|------|------|------------------|
| `GET /auth/sso/callback` | PC 端 `ssoToken` 回调 | 多一步 `validate_sso_token`；失败重定向登录页而非抛异常 |
| `POST /auth/sso/login` | H5/小程序内嵌 | 返回 JSON `{token, user}` 而非重定向 |
| `POST /auth/sso/exchange` | CLI 换 Bearer | 签发 `api` 类型 token |
| `GET /auth/sso/entry` | 小程序自动登录 | 从 URL 取 `gitpToken`，无 token 直接跳登录页 |
