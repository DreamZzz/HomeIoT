# 接口约定

## 总体原则

- v2 默认契约统一走 `/api/v1/*`。
- 前端统一通过 feature API facade 或 `frontend/src/shared/api/client.js` 访问后端。
- DTO 是对外契约源，前端模型与 Swift Codable 由脚本生成，不手工维护接口模型。
- XHR 与 SSE 都会注入 `X-Request-ID`，用于串联请求日志、workflow event 与 analytics event。

## 已实测可用的主路径

- `POST /api/v1/auth/demo-login`
- `GET /api/v1/auth/captcha`
- `GET /api/v1/workspaces/me`
- `GET /api/v1/entitlements/me`
- `GET /api/v1/sessions`
- `GET /api/v1/sessions/{sessionId}`
- `POST /api/v1/sessions`
- `POST /api/v1/workflows/intents/analyze`
- `GET /api/v1/runs`
- `GET /api/v1/runs/{runId}`
- `POST /api/v1/runs`
- `GET /api/v1/runs/{runId}/stream`
- `POST /api/v1/runs/{runId}/actions`
- `GET /api/v1/artifacts`
- `GET /api/v1/artifacts/{artifactId}`
- `GET /api/v1/artifacts/{artifactId}/content`
- `GET /api/v1/knowledge/sources`
- `POST /api/v1/knowledge/sources`
- `POST /api/v1/knowledge/query`
- `GET /api/v1/integrations`
- `POST /api/v1/analytics/events`
- `POST /api/v1/analytics/events/batch`
- `GET /api/v1/admin/system/summary`
- `GET /api/v1/admin/integrations/status`
- `GET /api/v1/admin/workflows/recent-runs`
- `GET /api/v1/admin/knowledge/sources`
- `GET /api/v1/admin/artifacts/recent`

## 认证与调用方式

- 公开接口：
  - `/api/v1/auth/captcha`
  - `/api/v1/auth/register`
  - `/api/v1/auth/login`
  - `/api/v1/auth/demo-login`
  - 短信登录与找回密码相关路径
- 受保护接口：
  - `/api/v1/workspaces/**`
  - `/api/v1/entitlements/**`
  - `/api/v1/sessions/**`
  - `/api/v1/runs/**`
  - `/api/v1/artifacts/**`
  - `/api/v1/knowledge/**`
  - `/api/v1/integrations`
  - `/api/v1/analytics/**`
  - `/api/v1/admin/**`
- 登录成功返回 `AuthResponse`，后续统一使用 `Authorization: Bearer <token>`。
- admin/debug 接口除了 Bearer token，还要求：
  - `X-Admin-Secret: <secret>`，或
  - 当前环境是 `local/dev` 且 `admin debug bypass` 已启用。

## v2 主链路约束

- `workspace`
  当前默认是“每个用户一个 personal workspace”模型。
  - 当前实现已拆成 provisioning/query/mapper/policy 四层，但对外仍只暴露 `GET /api/v1/workspaces/me`。
  - personal workspace 的 slug、name、description 由 workspace policy 统一生成，不再散落在 service 内联逻辑里。
- `session`
  run 的归属容器，创建 run 前必须先拿到 `sessionId`。
  - 当前实现已拆成 command/query/entry-appender/policy 四层，但对外接口仍保持：
    - `GET /api/v1/sessions`
    - `GET /api/v1/sessions/{sessionId}`
    - `POST /api/v1/sessions`
  - session 标题默认优先使用显式 `title`，否则从 `initialMessage` 生成。
  - `lastEntryPreview` 统一由 preview policy 生成，workflow 追加 assistant 回复时也会复用同一规则。
- `workflow-runtime`
  当前实现方式是“持久化事件 + in-process async”。
- `workflow-intent`
  创建 run 前先走 `POST /api/v1/workflows/intents/analyze`。
  - 当前返回：
    - `decision`
    - `normalizedInput`
    - `normalizedText`
    - `suggestedWorkflowType`
    - `clarificationQuestion`
    - `requiresConfirmation`
    - `allowed`
    - `blockingReason`
- `run`
  `POST /api/v1/runs` 先返回 `RUNNING`，随后由异步执行推进到 `COMPLETED`、`FAILED` 或 `CANCELLED`。
  - 当前内置模板为 `assistant-chat`、`artifact-processing`、`knowledge-query`、`async-artifact-generation`。
  - 当客户端传入空白或未知 `workflowType` 时，后端会归一化为 `assistant-chat`，避免“记录的类型”和“实际执行的模板”不一致。
  - 当前输入载荷至少支持 `text / message / inputText / query / content` 这些键，后端会统一归一化为 `text` 后再执行。
  - `RunDTO` 当前新增：
    - `executionMode`
    - `taskState`
    - `requestId`
    - `phase`
    - `blockingReason`
  - 当 run 被额度阻断时，`POST /api/v1/runs` 返回 `402 Payment Required`，响应体会携带 workspace 当前额度快照，而不是通用 500/403。
- `entitlement`
  `GET /api/v1/entitlements/me` 返回当前 personal workspace 的额度状态。
  - 当前返回：
    - `workspaceId`
    - `dailyQuota`
    - `usedToday`
    - `freeRemaining`
    - `creditBalance`
    - `allowed`
    - `blockingReason`
  - 当前语义是 `免费日额度 + credits`。`assistant-chat` 与 `async-artifact-generation` 会消耗额度，直到免费额度和 credits 都耗尽时才真正阻断。
- `artifact`
  run 完成后可在 `/api/v1/artifacts` 查询生成结果。
  - artifact DTO 在保留 `artifactType / url / content` 兼容语义的前提下，新增了 `storageProvider` 和 `contentMode`。
  - `content` 现在表示“可直接展示的文本内容或预览内容”；当 artifact 走远端存储时，完整正文通过 `GET /api/v1/artifacts/{artifactId}/content` 读取。
  - `app.artifact.storage.provider=oss` 但 OSS 未配置完整时，运行时会回退到 `local` provider，以保证 workflow 产物链不断裂。
- `knowledge`
  - `GET /api/v1/knowledge/sources` 返回当前用户 personal workspace 下的资料源。
  - `POST /api/v1/knowledge/sources` 当前会走 ingest pipeline：资料落库、chunk 生成、再把 source 状态推进到 `READY`。
  - `POST /api/v1/knowledge/query` 现在通过 retrieval registry 选择 provider，默认使用 `database`。
  - 当 `app.knowledge.retrieval.provider` 指向未知或当前不可用的 provider 时，运行时会回退到 `database`，保证知识问答主链不断裂。
- `analytics`
  - `POST /api/v1/analytics/events` 接收单条事件；`POST /api/v1/analytics/events/batch` 接收批量事件。
  - 当前 provider 支持 `log / noop / http`。
  - analytics sender 失败只写 warn，不应阻断登录、会话、run、artifact、knowledge 等主链路。
  - 当前前端已统一接入的最小平台事件集：
    - `auth_login`
    - `workspace_open`
    - `session_create`
    - `intent_clarify`
    - `intent_proceed`
    - `run_create`
    - `run_queued`
    - `run_task_completed`
    - `run_quota_blocked`
    - `run_complete`
    - `run_fail`
    - `artifact_open`
    - `knowledge_query`
- `admin/debug`
  - 这一层是未来 Web 控制台的后端基础，现在先以 backend-only contract 交付。
  - `GET /api/v1/admin/system/summary` 返回系统聚合摘要。
  - `GET /api/v1/admin/integrations/status` 返回 capability 状态快照。
  - `GET /api/v1/admin/workflows/recent-runs`、`/knowledge/sources`、`/artifacts/recent` 提供控制台最近数据面板基础接口。

## Provider / Integration 约束

`/api/v1/integrations` 返回的核心字段是：

- `capability`
- `providerName`
- `mode`
- `configured`
- `healthy`
- `guidance`

当前默认约束：

- `artifact-storage` 默认 `local`
- `workflow-runtime` 默认 `in-process`
- `async-task-runtime` 默认 `in-process`
- `entitlement-billing` 默认 `builtin`
- `ai-text` 默认 `mock`
- `knowledge-retrieval` 默认 `database`
- `vector-store` 默认 `pgvector`
- `analytics` 默认 `log`
- `Redis` 和 `RabbitMQ` 未配置时会显示为 `disabled/unconfigured`

当前 `/api/v1/integrations` 的状态由 integration contributor registry 聚合，不再由单个 service 分支拼装。

- `configured=false, healthy=true`
  表示“声明的真实 provider 未配好或不可用，但运行时已经回退到可工作的默认实现”。
  - 例如：`artifact-storage=oss` 但 OSS 凭据缺失时，active provider 会显示 `local`，同时 guidance 会提示已回退。
  - 例如：`knowledge-retrieval=pgvector` 但当前实现不可用时，active provider 会显示 `database`，同时 guidance 会提示已回退。
  - 例如：`analytics=http` 但 endpoint 未配置时，provider 仍会吞掉失败，guidance 会提示当前只做本地/日志级观测。
  - 例如：`entitlement-billing` 当前没有外部 vendor 依赖，因此默认表现为 `configured=true, healthy=true`。
- `configured=false, healthy=false`
  表示该能力当前未启用或没有可工作的实际后端，如未配置的 Redis/RabbitMQ、显式开启但未配齐凭据的真实短信/邮件/AI provider。
