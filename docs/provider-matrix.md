# Provider Matrix

每个外部能力都是可替换的 provider，通过环境变量激活。业务代码只依赖接口，具体实现由 Spring `@ConditionalOnProperty` 在启动时选择。

## Provider 总表

| 能力 | 环境变量 | 默认值 | 可选值 | 不可用时行为 | 风险等级 |
| --- | --- | --- | --- | --- | --- |
| Artifact Storage | `APP_ARTIFACT_STORAGE_PROVIDER` | `local` | `oss` | `oss`→`local` 自动回落 | 低 |
| Workflow Runtime | `APP_WORKFLOW_RUNTIME_MODE` | `in-process` | `queue` | 无回落，queue 不可用则启动失败 | 中 |
| AI Text | `APP_AI_TEXT_PROVIDER` | `mock` | `openai-compatible` | 无回落，API 调用异常时 run 失败 | 中 |
| AI Image | `APP_AI_IMAGE_PROVIDER` | `disabled` | `openai-compatible` | 无回落 | 低 |
| Knowledge Retrieval | `APP_KNOWLEDGE_RETRIEVAL_PROVIDER` | `database` | `pgvector` | 任何不可用→`database` 自动回落 | 低 |
| Vector Store | `APP_VECTOR_PROVIDER` | `pgvector` | `disabled` | 作为能力位暴露，不直接参与检索 | 低 |
| SMS Auth | `APP_AUTH_SMS_PROVIDER` | `log` | `aliyun` | `aliyun` 不可用时无自动回落，抛异常 | 中 |
| Password Reset | `APP_AUTH_PASSWORD_RESET_PROVIDER` | `log` | `mail` | `mail` 不可用时无自动回落 | 中 |
| Analytics Sink | `APP_ANALYTICS_PROVIDER` | `log` | `noop`, `http` | 投递失败只写 warn，不阻断主链路 | 低 |
| Entitlement Billing | `APP_ENTITLEMENT_FREE_DAILY_QUOTA`<br>`APP_ENTITLEMENT_INITIAL_CREDIT_BALANCE` | `10`/`0` | 非负整数 | 无外部依赖，不计费则默认允许 | 低 |
| Admin Debug | `APP_ADMIN_DEBUG_ENABLED` | `false` | `true` | `local/dev` profile 可 bypass | 低 |

## Runtime Availability 矩阵

| 能力 | 生产可用条件 | 本地默认行为 | Fallback |
|------|-------------|-------------|----------|
| `artifact-storage` | OSS bucket + AK/SK 配置完整 | 本地文件系统 `./artifacts/` | `oss` → `local` |
| `workflow-runtime` | RabbitMQ 配置完整 | 进程内 async | 无 |
| `async-task-runtime` | 与 workflow-runtime 相同 | 进程内 async | 无 |
| `entitlement-billing` | 内置，无需外部依赖 | 内置 | 无 |
| `ai-text` | OpenAI 兼容 API key 配置完整 | 返回 mock 响应 | 无 |
| `knowledge-retrieval` | pgvector extension 安装 | SQL LIKE 查询 | `pgvector` → `database` |
| `vector-store` | pgvector extension 安装 | 无实际检索用途 | 无 |
| `analytics` | HTTP endpoint 配置完整 (http 模式) | console log 输出 | http 失败吞掉 |
| `sms` | 阿里云 SMS 签名+模板+AK/SK | console log 输出 | 无 |
| `mail` | SMTP 配置完整 | console log 输出 | 无 |
| `cache` (Redis) | Redis 实例可连 | 未配置 | 无 |
| `queue` (RabbitMQ) | RabbitMQ 实例可连 | 未配置 | 无 |

## Runtime Fallback Chain

### Artifact Storage
```
oss (aliyun) ──不可用──▶ local
                            │
                    文件存于 ./artifacts/
                    通过 /api/v1/artifacts/{id}/content 读取
```

### Knowledge Retrieval
```
pgvector ──不可用──▶ database
                        │
                SQL LIKE + basic token match
```

### Analytics
```
http ──投递失败──▶ 吞掉异常，写 warn 日志
                         │
                主链路 (login/run/knowledge) 不受影响
```

### Workflow Runtime
```
in-process async ──(默认)──▶ 持久化事件 + @Async 执行
queue ──(需 RabbitMQ)──▶ 消息驱动任务分发
         └── RabbitMQ 不可用 → 启动时 Configuration 报错
```

## Integration 状态解读

`GET /api/v1/integrations` 返回每个 capability 的二维状态：

| `configured` | `healthy` | 含义 |
|-------------|-----------|------|
| `true` | `true` | 声明的 provider 配置齐全且可用 |
| `false` | `true` | 已发生 provider fallback，当前在安全默认值上运行 |
| `false` | `false` | 能力未启用或无可用后端 |
| `true` | `false` | 配置了但运行时不可用 (异常状态，需排查) |

**常见场景**:
- `artifact-storage=oss` 但 OSS 凭据缺失 → `configured=false, healthy=true`，实际用 `local`
- `knowledge-retrieval=pgvector` 但未落地 → `configured=false, healthy=true`，实际用 `database`
- Redis/RabbitMQ 未配置 → `configured=false, healthy=false`，标记为 disabled

## 参考

- 部署与环境变量: [../memory/deployment.md](../memory/deployment.md)
- 接口约定: [../memory/api-contracts.md](../memory/api-contracts.md)
- 架构总览: [architecture.md](architecture.md)
