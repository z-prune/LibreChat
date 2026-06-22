# 飞书 SSO 与系统界面无感集成方案

## 目标

让已接入企业飞书 SSO 网关的系统 A / 系统 B 与 AgentWeb（LibreChat）协同打开时，用户不再重复输入账号密码。AgentWeb 不直接持有飞书 `app_secret`，只复用企业 SSO 网关完成认证后的 `bpmToken`，再签发 AgentWeb 自己的登录会话。

## 核心结论

- **共同身份源**：系统 A、系统 B、AgentWeb 都应接入同一个企业 SSO 网关，而不是互相传递各自系统的登录 Cookie。
- **AgentWeb 登录入口**：未登录时跳 `/auth/feishu?redirect=...`；网关已有 SSO 会话时会直接回调 `/auth/feishu/callback?bpmToken=...`。
- **AgentWeb 自有会话**：回调成功后，AgentWeb 通过 LibreChat 现有 `refreshToken` / `token_provider=librechat` Cookie 维持会话，不复用系统 A/B 的 Cookie。
- **业务参数非身份凭据**：`skillId`、`conversationId`、`redirect` 等只作为业务上下文传递，不能作为用户身份依据。
- **无感体验优先级**：同站反向代理 > 顶层跳转 > 新窗口；iframe 嵌入需额外处理第三方 Cookie 限制。

## 推荐集成方式

### 方式一：同站反向代理嵌入（推荐）

系统 A/B 通过同一个主站域名反向代理 AgentWeb，例如：

```text
https://portal.example.com/agentweb  ->  http://agentweb:3080/
```

优点：

- AgentWeb Cookie 与门户处于同站上下文，浏览器不容易拦截。
- iframe、页面内嵌、普通跳转都更稳定。
- 统一网关、统一域名、统一审计，适合企业内网门户。

注意：

- 反向代理需要保留 `Set-Cookie`、`Location`、`X-Forwarded-*` 等头。
- `DOMAIN_SERVER` 应配置成用户浏览器可访问的外部地址，例如 `https://portal.example.com/agentweb` 或 AgentWeb 独立域名。
- 如果使用路径前缀代理，需要同步校验前端构建、静态资源路径和回调 URL。

### 方式二：顶层跳转打开 AgentWeb（兼容性最好）

系统 A/B 在当前页或新页打开：

```text
https://agentweb.example.com/auth/feishu?redirect=/c/new?skillId=xxx
```

流程：

1. 用户已在系统 A/B 登录，并且企业 SSO 网关已有会话。
2. 浏览器打开 AgentWeb `/auth/feishu`。
3. AgentWeb 跳企业 SSO 网关。
4. 网关发现用户已登录，直接带 `bpmToken` 回调 AgentWeb。
5. AgentWeb 创建或更新本地用户，签发自己的 Cookie。
6. AgentWeb 303 跳到 `redirect` 指定的业务页。

优点：浏览器兼容性最好，不受 iframe 第三方 Cookie 策略影响。

### 方式三：iframe 内嵌 AgentWeb（需谨慎）

系统 A/B 页面内嵌：

```html
<iframe src="https://agentweb.example.com/c/new?skillId=xxx"></iframe>
```

如果用户未登录，iframe 内部会触发 AgentWeb 登录流程，但现代浏览器可能拦截第三方 Cookie 或限制跨站跳转，导致登录后仍无法保持会话。

建议：

- 优先改为同站反向代理后再 iframe。
- 如果必须跨站 iframe，需要评估 `SameSite=None; Secure`、浏览器策略、企业安全策略和 CSP / X-Frame-Options。
- 失败兜底：iframe 内显示“在新窗口打开 AgentWeb”，用顶层跳转完成登录。

## 时序图

```mermaid
sequenceDiagram
    autonumber
    actor U as 用户
    participant A as 系统A/系统B
    participant B as 浏览器
    participant GW as 企业SSO网关
    participant AW as AgentWeb(LibreChat)

    U->>A: 在系统A/B中点击打开AgentWeb
    A-->>B: 打开AgentWeb链接(redirect/skillId/conversationId)
    B->>AW: GET /auth/feishu?redirect=...
    AW-->>B: 302 跳转企业SSO网关(redirect_uri=/auth/feishu/callback)
    B->>GW: 发起SSO认证

    alt 网关已有SSO会话
        GW-->>B: 302 回调 /auth/feishu/callback?bpmToken=...
    else 网关无会话
        GW-->>B: 展示登录/扫码/认证页
        U->>GW: 完成企业SSO登录
        GW-->>B: 302 回调 /auth/feishu/callback?bpmToken=...
    end

    B->>AW: GET /auth/feishu/callback?bpmToken=...
    AW->>GW: GET /system/userApi/getLoginUser
    GW-->>AW: 返回用户信息(userCode/emaila/enabled等)
    AW->>AW: 匹配或创建本地用户
    AW->>AW: 签发LibreChat登录Cookie
    AW-->>B: 303 跳转 redirect 或默认首页
    B-->>U: 显示AgentWeb业务页面
```

## AgentWeb 侧配置

```env
FEISHU_SSO_ENABLED=true
FEISHU_SSO_GATEWAY_BASE_URL=http://gateway.gitp.goeroptics.com
FEISHU_SSO_LOGIN_URL=http://gateway.gitp.goeroptics.com/auth/lark/goeroptics/ssoToken
FEISHU_SSO_CALLBACK_URL=https://agentweb.example.com/auth/feishu/callback
FEISHU_SSO_AUTH_HEADER_PREFIX=Goertek
FEISHU_SSO_BUTTON_LABEL=飞书 SSO 登录
FEISHU_SSO_AUTO_REDIRECT=false
FEISHU_SSO_SUCCESS_REDIRECT=/c/new
```

说明：

- `FEISHU_SSO_GATEWAY_BASE_URL` 用于后端调用 `getLoginUser` / `checkLogin`。
- `FEISHU_SSO_LOGIN_URL` 用于登录页按钮跳转到企业 SSO 网关。
- `FEISHU_SSO_CALLBACK_URL` 必须是网关可回调、浏览器可访问的 AgentWeb 地址。
- 飞书开放平台中 `FEISHU_SSO_APP_ID` 对应应用的重定向 URL 不是 AgentWeb 地址，而是企业网关地址：`http://gateway.gitp.goeroptics.com/auth/lark/goeroptics/ssoToken`。
- 企业 SSO 网关中还需要把该 `appId` 映射到 AgentWeb 回调：`http://lcctest.gitp.goeroptics.com/auth/feishu/callback`。
- `FEISHU_SSO_AUTO_REDIRECT=true` 适合只允许企业 SSO 登录的部署；如果还保留邮箱/其他登录方式，建议保持 `false`。

## 安全边界

- AgentWeb 只信任企业 SSO 网关回调 token 换回来的用户信息，不信任系统 A/B 直接传来的用户名、邮箱或工号。
- `redirect` 只允许相对业务路径，不能是外部 URL，也不能跳回 `/login` 或 `/auth/*`，避免开放重定向和登录循环。
- `skillId`、`conversationId` 等参数到达 AgentWeb 后仍需按当前登录用户做权限校验。
- 系统 A/B 与 AgentWeb 的会话生命周期彼此独立；退出登录是否联动，需要另行设计统一登出。

## 验收清单

- [ ] 系统 A/B 已登录用户打开 AgentWeb 时，无需再次输入账号密码。
- [ ] 首次进入 AgentWeb 时能自动创建本地用户，后续按 `userCode` / 飞书平台 ID / 邮箱 / 工号匹配。
- [ ] 企业网关返回 `enabled=0` 时，AgentWeb 拒绝登录。
- [ ] iframe 场景在目标浏览器中验证 Cookie 是否可用；不可用时改同站反代或顶层跳转。
- [ ] `redirect` 中携带的 `skillId` / `conversationId` 能到达业务页，但不能绕过权限校验。
