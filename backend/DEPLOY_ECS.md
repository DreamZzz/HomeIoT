# ECS Deployment Guide

## 目标

把 AI 工作台模板后端发布到 ECS，并保留对 PostgreSQL、OSS、短信、SMTP、AI provider、Redis、RabbitMQ、analytics sink 的可选接入能力。

## 主要文件

- `ops/ecs/ai-workspace-backend.service`
- `ops/ecs/nginx.api.example.com.conf`
- `ops/ecs/nginx.api.example.com.tls.conf`
- `ops/ecs/deploy-backend.sh`

## 基础步骤

1. 准备数据库与 `.env`
2. `cd backend && mvn -DskipTests package`
3. 把 jar 放到 `/opt/ai-workspace-template/backend/current/app.jar`
4. 安装 systemd service 与 Nginx 配置
5. 执行 `./ops/scripts/smoke-api.sh`
6. 如果生产要开放 `/api/v1/admin/*`，额外准备 `APP_ADMIN_SECRET`

## 生产推荐 provider

- `APP_ARTIFACT_STORAGE_PROVIDER=oss`
- `APP_AUTH_PASSWORD_RESET_PROVIDER=mail`
- `APP_AUTH_SMS_PROVIDER=aliyun`
- `APP_AI_TEXT_PROVIDER=openai-compatible`
- `APP_KNOWLEDGE_RETRIEVAL_PROVIDER=pgvector`
- `APP_WORKFLOW_RUNTIME_MODE=queue`
- `APP_ANALYTICS_PROVIDER=http`

## 回滚原则

- OpenAI/模型服务不稳定先回退 `APP_AI_TEXT_PROVIDER=mock`
- 邮件或短信不稳定先回退 `log`
- OSS 未就绪先回退 `local`
- Redis/RabbitMQ 未准备好时先回退 `in-process`
- analytics sink 不稳定先回退 `APP_ANALYTICS_PROVIDER=log`
