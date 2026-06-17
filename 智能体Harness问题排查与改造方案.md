# 智能体 Harness 问题排查与改造方案

## 结论

当前自定义智能体在输出文件时出现未完整输出、图表不展示，不应归因于单个智能体提示词。问题本质是 Harness 对“文件 / 图表 / 预览”这类产物缺少强约束生命周期：没有分块写入、提交、读回校验、渲染探测和中断恢复，因此模型输出、工具调用、Code API、前端预览任一环节出错时，系统仍可能把回答呈现为完成。

## 代码证据

- `packages/api/src/agents/tools.ts` 的 `create_file` 要求 `content` 是完整文件内容，实际是让模型一次性把完整文件放进 tool arguments，容易受输出 token、JSON 参数、请求大小和工具超时影响。
- `packages/api/src/agents/handlers.ts` 的沙箱写入只返回摘要、diff 和 `bytes_written`，缺少写后读回、hash 或尾部 sentinel 校验。
- `packages/api/src/agents/handlers.ts` 对单次 authoring 内容有 `MAX_AUTHORING_BYTES` 限制，超过后直接失败，没有 chunked write + commit 的恢复路径。
- `api/server/services/Files/Code/process.js` 写沙箱和下载 Code API 输出文件都使用 15s HTTP 超时，大文件或慢沙箱可能导致归档/写入失败。
- `api/server/services/Files/Code/process.js` 对 Office/CSV/PPTX 等预览先保存 `status: pending`，再后台 finalize；最终回答不等待预览完成。
- `client/src/components/Chat/Messages/Content/MarkdownComponents.tsx` 已支持 Mermaid markdown fence，说明“图表不展示”不是前端完全无能力。
- `client/src/components/Chat/Messages/Content/Parts/Attachment.tsx` 的 Mermaid 附件要求 `file.text`；`client/src/utils/artifacts.ts` 对 HTML/React/Mermaid/Office artifact 也要求真实 `text`，否则不注册渲染。
- `client/src/components/Chat/Messages/Content/Parts/attachmentTypes.ts` 的图片渲染要求 `filename + filepath + width + height`，缺尺寸会退回普通文件。

## 根因拆解

### 1. 文件输出没有产物状态机

当前流程近似是：模型生成完整内容 -> `create_file` 一次写入 -> 返回 `bytes_written` -> 最终回答。这里缺少：

- begin / append / commit / verify / publish 阶段。
- 写入后的 read-back/hash 校验。
- 失败后的自动续写或重试。
- 最终回答前的完成性 gate。

### 2. 截断原因没有成为用户可见状态

前端和 schema 已有 `finish_reason`、`unfinished`、继续生成入口，但主 Agent 路径没有稳定保存 provider 的 `length` / `max_output_tokens` / `incomplete` 原因。因此输出被模型长度限制截断时，UI 可能无法明确提示“未完成”。

### 3. 图表渲染依赖未标准化

Mermaid、HTML、SVG、图片、Office 预览各自依赖不同字段：`text`、`textFormat`、MIME、扩展名、尺寸、preview status。Harness 没有统一产物 manifest，导致模型即使“生成了图表内容”，也不一定进入可渲染路径。

### 4. 预览后台化但完成态过早

Code API 文件归档与预览 finalize 可以异步进行。附件先出现，但图表/Office 预览仍是 pending 或 failed；如果 SSE 已关闭，只能依赖轮询。缺少显式状态时，用户感知就是“不展示”。

## 对标 Codex / Claude Code 的 Harness 思路

Codex 和 Claude Code 都不是只靠提示词约束智能体，而是把能力拆成多层 Harness：

- 项目规则：`AGENTS.md` / `CLAUDE.md` 提供仓库级上下文。
- 配置边界：模型、沙箱、网络、审批、权限独立配置。
- 工具协议：工具调用由宿主管理，不让模型直接假装完成。
- 生命周期钩子：在工具调用前后、最终回答前执行检查。
- 产物持久化：文件、预览、运行状态可以独立于聊天流恢复。

LibreChat 当前文件产物链路应补齐这些宿主层能力，而不是继续增加“请完整输出”的提示词。

## 改造路线

### P0：阻止假完成

1. 对 `create_file` / `edit_file` 写入后立即 read-back 校验：比较字节数、sha256、完整内容。
2. 工具返回 artifact 增加 `bytes_verified`、`sha256`、`verification: read_back`。
3. 校验失败时工具调用返回 error，让模型继续修复，不能进入完成态。
4. 保存并前端展示非正常停止原因：`length`、`max_output_tokens`、`max_tool_calls`、`content_filter`、`timeout`、`aborted`。
5. preview pending/failed 必须在 UI 明确展示，并提供重试入口。

### P1：文件产物协议化

引入以下工具协议：

```text
begin_artifact -> append_chunk -> commit_artifact -> verify_artifact -> publish_artifact
```

要求：

- 大文件必须分块写入，不再依赖单次 tool args。
- `commit_artifact` 生成 manifest：`artifact_id`、`path`、`size`、`sha256`、`mime`、`textFormat`、`previewStatus`、`renderable`。
- `publish_artifact` 前必须完成 verify。
- 最终回答前检查本轮承诺的 artifact 是否全部 committed + verified。

### P1：图表类型标准化

- Mermaid：优先 `.mmd` 或 Markdown `mermaid` fence，并保证后端填充 `text`。
- SVG：作为 `image/svg+xml` 或 HTML artifact，必须填充 `text`。
- PNG/JPG：必须补齐 `width`、`height`、`filepath`。
- HTML/React：必须走 artifact MIME，并设置可信 `textFormat`。
- Office/CSV/XLSX：允许 pending，但要暴露 `pending`、`ready`、`failed` 和重试。

### P2：持久化 Agent Harness 状态机

- `Run`、`ToolCall`、`Artifact`、`Preview` 分别落库，SSE 只做实时投递。
- Pod 重启、页面刷新、SSE 断连后可以恢复 artifact 状态。
- 同名文件复用时使用 revision，避免旧预览覆盖新预览。
- “继续生成”从最后一个 committed chunk 或 failed step 续，不是重新开始。

## 验收用例

- 设置较小 `max_output_tokens` 生成长 HTML，必须标记 incomplete，并出现继续入口。
- 生成 5MB Markdown/HTML，必须分块写入，commit 后 sha256 匹配。
- 生成 Mermaid、SVG、PNG、XLSX，分别确认 inline、panel、预览状态正确。
- 模拟 Code API `/download` 超时，UI 必须显示 fallback/pending/failed，而不是静默不展示。
- 中途刷新或断开 SSE，重新进入会话后 artifact 状态必须可恢复。

## 本次先落地的最小修复

第一步先实现 P0 的“沙箱文本写入后读回校验”。这能直接降低文件未完整写入却被报告成功的风险，并为后续 chunked artifact 协议打基础。
