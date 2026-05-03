# 部署知识

## 当前 v2 拓扑

- 应用：Spring Boot，默认监听 `127.0.0.1:8080`
- 主数据库：PostgreSQL
- 默认 artifact 存储：本地文件系统
- 当前 workflow 运行时：持久化事件 + in-process async
- 可选中间件：Redis、RabbitMQ
- 可选外部 provider：OpenAI 兼容 API、OSS、SMTP、阿里云短信、HTTP analytics sink

## 默认入口

- `backend/start.sh`
- `frontend/start.sh`
- `ops/scripts/smoke-api.sh`

未提供 `.env` 时，后端会直接使用 `application.properties` 默认值启动。

本地通过 `backend/start.sh local` 启动时，会先用当前 `SPRING_DATASOURCE_*` 配置自动执行一次 `backend/sql/bootstrap.sql`，补齐缺失列和默认值后再拉起 Spring Boot，避免本地数据库在 v2 重构过程中出现 schema 漂移。

## 关键环境变量

### 数据与运行时

- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`
- `SPRING_DATA_REDIS_HOST`
- `SPRING_DATA_REDIS_PORT`
- `SPRING_RABBITMQ_HOST`
- `SPRING_RABBITMQ_PORT`

### 认证、调试与测试模式

- `APP_JWT_SECRET`
- `APP_DEMO_TEST_LOGIN_ENABLED`
- `APP_DEMO_TEST_LOGIN_USERNAME`
- `APP_AUTH_SMS_PROVIDER`
- `APP_AUTH_PASSWORD_RESET_PROVIDER`
- `APP_ADMIN_SECRET`
- `APP_ADMIN_DEBUG_ENABLED`
- `APP_ENTITLEMENT_FREE_DAILY_QUOTA`
- `APP_ENTITLEMENT_INITIAL_CREDIT_BALANCE`

`APP_ADMIN_SECRET` 用于保护 `/api/v1/admin/*` 聚合调试接口。
如果未配置 secret，则只有在 `local/dev` profile 且 `APP_ADMIN_DEBUG_ENABLED=true` 时允许访问。
当前仓库提供了 `application-local.properties`，因此本地 `./start.sh local` 会默认允许已登录用户访问 admin/debug API，方便后续接 Web 控制台。
前端运行时则由 `frontend/scripts/write-runtime-config.js` 生成 `runtime.generated.js`，当前会把 `analyticsProvider / analyticsEndpoint / adminDebugEnabled` 一并写入移动端壳层。

### Workflow / AI / Knowledge

- `APP_WORKFLOW_RUNTIME_MODE`
- `APP_AI_TEXT_PROVIDER`
- `APP_AI_IMAGE_PROVIDER`
- `APP_AI_OPENAI_BASE_URL`
- `APP_AI_OPENAI_API_KEY`
- `APP_KNOWLEDGE_RETRIEVAL_PROVIDER`
- `APP_VECTOR_PROVIDER`

### Workflow Intent / Async Task / Entitlement

- `APP_ENTITLEMENT_FREE_DAILY_QUOTA`
- `APP_ENTITLEMENT_INITIAL_CREDIT_BALANCE`
- `APP_WORKFLOW_RUNTIME_MODE`

当前这三组配置对应本轮新增的平台能力：

- `workflow intent router`
  创建 run 前先走 `/api/v1/workflows/intents/analyze`，返回 `PROCEED / CLARIFY` 与推荐的 `workflowType`。
- `async task runtime`
  当前默认仍是 `in-process`，但已经通过 `workflow task adapter + dispatcher` 统一了异步任务形态。
- `workspace entitlement`
  当前按 workspace 维护免费日额度与 credits，`assistant-chat` 和 `async-artifact-generation` 会消耗额度。

### Artifact / 对象存储

- `APP_ARTIFACT_STORAGE_PROVIDER`
- `ALIYUN_OSS_*`

### Analytics / Observability

- `APP_ANALYTICS_PROVIDER`
- `APP_ANALYTICS_HTTP_ENDPOINT`
- `APP_ANALYTICS_HTTP_API_KEY`

当前支持：
- `log`
- `noop`
- `http`

`http` provider 投递失败时只记 warn，不阻断登录、会话、run、knowledge 等主链路。

### CORS / 文档

- `APP_CORS_ALLOWED_ORIGINS`
- `APP_DOCS_ENABLED`

## integrations 配置语义

- `configured=true/false`
  当前声明的 provider 是否拿到了足够配置。
- `healthy=true/false`
  当前运行时是否真的可工作；如果发生 provider fallback，可能出现 `configured=false` 但 `healthy=true`。
- `mode=disabled`
  能力已声明但未启用。

当前 integration 状态由 capability contributor registry 聚合，常见情况如下：

- `artifact-storage=oss` 但 `ALIYUN_OSS_*` 未配齐
  - `providerName=local`
  - `configured=false`
  - `healthy=true`
  - guidance 会说明已回退到 local
- `APP_KNOWLEDGE_RETRIEVAL_PROVIDER=pgvector` 但当前 provider 未落地
  - `providerName=database`
  - `configured=false`
  - `healthy=true`
  - guidance 会说明已回退到 database
- `APP_ANALYTICS_PROVIDER=http` 但 `APP_ANALYTICS_HTTP_ENDPOINT` 未配置
  - `providerName=http`
  - `configured=false`
  - `healthy=true`
  - guidance 会说明当前仍会吞掉 analytics 失败，不影响主链路

## 本地推荐策略

- PostgreSQL 必配。
- Redis/RabbitMQ 可暂不接入，先用 v2 最小主链路联调。
- `APP_AI_TEXT_PROVIDER` 默认保留 `mock`。
- `APP_ARTIFACT_STORAGE_PROVIDER` 默认保留 `local`。
- `APP_KNOWLEDGE_RETRIEVAL_PROVIDER` 默认保留 `database`；如果显式切到 `pgvector` 等 provider，但运行时实现不可用，会自动回退到 `database`。
- 如果显式选择 `APP_ARTIFACT_STORAGE_PROVIDER=oss`，但 `ALIYUN_OSS_*` 未配齐，artifact 运行时会自动回退到 `local`。
- `APP_ANALYTICS_PROVIDER` 默认保留 `log`，本地无需额外 sink 就能验证事件不会阻断 UI 或 API。
- `APP_ENTITLEMENT_FREE_DAILY_QUOTA=10`、`APP_ENTITLEMENT_INITIAL_CREDIT_BALANCE=0` 是当前最小默认值；如果要在联调环境里更容易覆盖“额度耗尽 -> 阻断 -> credits 放行”场景，可以适当调小免费额度。

## 验收建议

本地最小验收链路：

`captcha -> demo-login -> workspace -> entitlements -> session -> intent analyze -> run -> run stream -> artifacts -> artifact content -> knowledge -> integrations -> admin/debug`

若 smoke 失败，优先检查：

- PostgreSQL 是否可连
- `backend/sql/bootstrap.sql` 是否已执行
- `backend/sql/seed-demo.sql` 是否已执行
- `APP_JWT_SECRET`、数据库连接参数是否被错误覆盖
- `APP_ADMIN_SECRET` / `APP_ADMIN_DEBUG_ENABLED` 是否与当前 profile 对齐
- `APP_ENTITLEMENT_FREE_DAILY_QUOTA` / `APP_ENTITLEMENT_INITIAL_CREDIT_BALANCE` 是否被意外设成极小值
- `frontend/start.sh local` 拉起后 `http://127.0.0.1:8081/status` 是否可返回 `packager-status:running`
