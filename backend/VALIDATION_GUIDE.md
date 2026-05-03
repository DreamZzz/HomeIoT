# Backend Validation Guide

## 本地最小验证

```bash
cd backend
./start.sh local
```

另开终端：

```bash
./ops/scripts/smoke-api.sh
```

本地 `local` profile 现在默认打开 `admin debug bypass`，因此 smoke 会一并验证 `/api/v1/admin/*`。
如果你是在 `dev/prod` 风格环境做回归，请额外提供 `APP_ADMIN_SECRET`：

```bash
APP_ADMIN_SECRET=your-secret ./ops/scripts/smoke-api.sh https://api.example.com your-secret
```

## provider 验证建议

- 存储：切 `APP_ARTIFACT_STORAGE_PROVIDER=oss` 后，验证 artifact 仍可列出、读取 `content`，并在 `/api/v1/integrations` 与 `/api/v1/admin/integrations/status` 看到正确 guidance。
- 邮件：切 `APP_AUTH_PASSWORD_RESET_PROVIDER=mail` 后，验证找回密码验证码投递。
- 短信：切 `APP_AUTH_SMS_PROVIDER=aliyun` 后，验证短信登录验证码投递。
- AI：切 `APP_AI_TEXT_PROVIDER=openai-compatible` 后，验证 run 输出来自真实模型。
- Workflow：切 `APP_WORKFLOW_RUNTIME_MODE=queue` 后，验证 run 仍能异步推进到完成态。
- Intent：验证 `POST /api/v1/workflows/intents/analyze` 能返回 `PROCEED / CLARIFY`，并在模糊输入时推荐更合适的 `workflowType`。
- Entitlement：通过调小 `APP_ENTITLEMENT_FREE_DAILY_QUOTA` 验证 `GET /api/v1/entitlements/me`、run 创建阻断、credits 放行三种状态。
- Knowledge：切 `APP_KNOWLEDGE_RETRIEVAL_PROVIDER=pgvector` 后，验证 query 结果仍返回引用。
- Analytics：切 `APP_ANALYTICS_PROVIDER=http` 后，验证 `/api/v1/analytics/events` 仍返回 `202 accepted`，且 provider 失败不会阻断主链路。

## 回归接口

- `GET /api/v1/auth/captcha`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/demo-login`
- `POST /api/v1/analytics/events`
- `POST /api/v1/analytics/events/batch`
- `GET /api/v1/workspaces/me`
- `GET /api/v1/entitlements/me`
- `POST /api/v1/sessions`
- `POST /api/v1/workflows/intents/analyze`
- `POST /api/v1/runs`
- `GET /api/v1/runs/{runId}`
- `GET /api/v1/runs/{runId}/stream`
- `GET /api/v1/artifacts`
- `GET /api/v1/artifacts/{artifactId}/content`
- `POST /api/v1/knowledge/query`
- `GET /api/v1/integrations`
- `GET /api/v1/admin/system/summary`
- `GET /api/v1/admin/integrations/status`
- `GET /api/v1/admin/workflows/recent-runs`
- `GET /api/v1/admin/knowledge/sources`
- `GET /api/v1/admin/artifacts/recent`
