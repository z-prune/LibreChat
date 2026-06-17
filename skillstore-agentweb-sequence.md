# SkillStore 与 AgentWeb 交互时序图

以下时序图仅保留关键链路：用户在 SkillStore 选择 Skill，浏览器跳转到 AgentWeb，并在跳转过程中完成 SSO 登录、Skill 信息上传，以及 AgentWeb 自动打开对话框等待用户交互。

```mermaid
sequenceDiagram
    autonumber
    actor User as 用户
    participant SkillStore as SkillStore
    participant Browser as 浏览器
    participant SSO as SSO 身份源
    participant AgentWeb as AgentWeb

    User->>SkillStore: 选择 Skill 并点击打开
    SkillStore->>SkillStore: 生成跳转链接和 Skill 交接信息
    SkillStore-->>Browser: 跳转到 AgentWeb（携带一次性 token / skillId）

    Browser->>AgentWeb: 打开 Skill 入口页
    AgentWeb->>AgentWeb: 校验当前登录态

    alt 用户未登录或登录态失效
        AgentWeb-->>Browser: 重定向到 SSO 登录
        Browser->>SSO: 发起 SSO 授权
        SSO-->>Browser: 返回授权结果
        Browser->>AgentWeb: 携带 SSO 回调信息返回
        AgentWeb->>AgentWeb: 建立 AgentWeb 登录会话
    else 用户已登录
        AgentWeb->>AgentWeb: 复用现有登录会话
    end

    AgentWeb->>SkillStore: 使用一次性 token 拉取 Skill 信息
    SkillStore-->>AgentWeb: 返回 Skill 元数据、说明和资源包
    AgentWeb->>AgentWeb: 上传/导入 Skill 信息并绑定到当前用户会话
    AgentWeb->>AgentWeb: 创建或打开对话，预加载 Skill 上下文
    AgentWeb-->>Browser: 自动打开对话框
    Browser-->>User: 显示等待交互的 AgentWeb 对话页
```

说明：

- `一次性 token / skillId` 用于把 SkillStore 的选择结果安全传递给 AgentWeb。
- SSO 登录可复用现有会话；只有未登录或登录态失效时才进入授权流程。
- `上传/导入 Skill 信息` 表示 AgentWeb 将 Skill 的元数据、说明和资源写入自身可用的 Skill/对话上下文。
- 对话框打开后，AgentWeb 已经准备好 Skill 上下文，等待用户继续输入。
