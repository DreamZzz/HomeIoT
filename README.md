# ai-workspace-template

一个面向 React Native + Spring Boot 的 AI 工作台脚手架，当前默认交付 v2 的“平台内核 + 移动端工作台壳”。

这是从 `quick-start-end2end-template` 的 v2 重构结果中拆分出来的新主仓，后续围绕 `workspace / entitlement / session / workflow / artifact / knowledge / integration / analytics / admin` 这条平台主线继续演进。

## v2 核心能力

- `account`
  认证、验证码、短信/邮件找回密码、测试模式登录。
- `workspace`
  默认个人 workspace 自动创建，后续可扩展到多人协作。
- `session`
  会话容器、消息上下文与最近交互记录。
- `workflow`
  intent analyze、run、event、异步任务状态、流式结果、取消/重试。
- `entitlement`
  workspace 级免费日额度、credits 与运行阻断语义。
- `artifact`
  生成结果与文件元数据。
- `knowledge`
  知识检索与回答聚合。
- `integration`
  capability/provider 状态矩阵与接入指引。
- `analytics`
  统一埋点入口、事件投递 provider 与“失败不阻断主链路”语义。
- `admin`
  backend-only 的调试/聚合接口，给后续 Web 控制台预留后端基础。

## 仓库结构

```text
ai-workspace-template/
├── backend/                 # Spring Boot API
│   ├── sql/                 # bootstrap / demo seed
│   ├── src/main/java/com/quickstart/template/
│   │   ├── contexts/        # account / workspace / entitlement / session / workflow / artifact / knowledge / integration / analytics / admin
│   │   ├── platform/        # config / security / provider
│   │   └── shared/          # shared dto
│   └── start.sh             # 本地启动入口
├── frontend/                # React Native App
│   ├── src/app/             # app shell / providers / runtime config / navigation
│   ├── src/features/        # auth / workspace / assistant / workflow / artifact / knowledge / integrations / settings
│   ├── src/shared/          # shared api / analytics / generated models
│   └── start.sh             # local / remote / device / metro 入口
├── ops/                     # 部署 / smoke / Nginx / systemd
├── scripts/                 # bootstrap / env-check / sync-models
├── docs/                    # 架构与契约说明
├── memory/                  # 稳定项目知识
└── .codex/                  # 仓库级 agents 与 prompts
```

## 默认接口面

- `POST /api/v1/auth/demo-login`
- `GET /api/v1/auth/captcha`
- `GET /api/v1/workspaces/me`
- `GET /api/v1/entitlements/me`
- `GET /api/v1/sessions`
- `POST /api/v1/sessions`
- `POST /api/v1/workflows/intents/analyze`
- `GET /api/v1/runs`
- `POST /api/v1/runs`
- `GET /api/v1/runs/{runId}/stream`
- `GET /api/v1/artifacts`
- `GET /api/v1/artifacts/{artifactId}/content`
- `POST /api/v1/knowledge/query`
- `GET /api/v1/integrations`
- `POST /api/v1/analytics/events`
- `POST /api/v1/analytics/events/batch`
- `GET /api/v1/admin/system/summary`
- `GET /api/v1/admin/integrations/status`
- `GET /api/v1/admin/workflows/recent-runs`

当前 `workflow-runtime` 的运行模式是：`持久化事件 + in-process async`。

当前内置 workflow template：

- `assistant-chat`
- `knowledge-query`
- `artifact-processing`
- `async-artifact-generation`

## Provider / Integration 默认值

- `artifact-storage` 默认 `local`
- `ai-text` 默认 `mock`
- `workflow-runtime` 默认 `in-process`
- `entitlement-billing` 默认 `builtin`
- `async-task-runtime` 默认 `in-process`
- `knowledge-retrieval` 默认 `database`
- `vector-store` 默认 `pgvector`
- `analytics` 默认 `log`
- `admin-debug` 在 `local` profile 下默认 bypass 开启，方便本地联调
- `Redis` / `RabbitMQ` 未配置时不阻止后端启动，但会在 `/api/v1/integrations` 中显示为 `disabled/unconfigured`

## 接口契约同步

后端 DTO 是 API 契约源，生成脚本会同步输出：

- `contracts/generated/model-registry.json`
- `frontend/src/shared/models/generatedContracts.js`
- `frontend/ios/frontend/Generated/APIContractModels.swift`

手动同步命令：

```bash
./scripts/sync-models.sh
```

详细规则见 [docs/model-contracts.md](/Users/qiang/ai-workspace-template/docs/model-contracts.md)。

拆仓背景和 GitHub 迁移步骤见 [docs/repo-split.md](/Users/qiang/ai-workspace-template/docs/repo-split.md)。

## 快速开始

### 1. 环境检查

```bash
./scripts/check-env.sh
```

### 2. 准备数据库

```sql
CREATE DATABASE quickstart_template_db;
```

```bash
psql -d quickstart_template_db -f backend/sql/bootstrap.sql
psql -d quickstart_template_db -f backend/sql/seed-demo.sql
```

### 3. 后端环境变量

- 后端参考 `backend/.env.example`
- 本地未提供 `.env` 时会使用 `application.properties` 默认值

### 4. 启动后端

```bash
cd backend
./start.sh local
```

### 5. 跑 API smoke

```bash
cd ..
./ops/scripts/smoke-api.sh
```

### 6. 启动移动端

```bash
cd frontend
./start.sh local
```

`frontend/start.sh local` 会完成 3 件事：

- 写入 `runtime.generated.js`
- 启动本地 API 代理 `127.0.0.1:18080 -> 127.0.0.1:8080`
- 启动 Metro 并拉起 iOS 模拟器 Debug App

## Demo 访问方式

- API 侧可以直接调用 `POST /api/v1/auth/demo-login`
- 移动端登录页提供测试模式免密登录
- 如需验证密码登录，执行 `backend/sql/seed-demo.sql` 后可使用 `demo_admin / QuickStart123!`

## 默认验收链路

- `captcha`
- `demo-login`
- `workspace`
- `entitlements`
- `session`
- `intent analyze`
- `run`
- `run stream`
- `artifacts`
- `artifact content`
- `knowledge`
- `integrations`
- `admin/debug`

## 验证命令

```bash
cd backend && mvn package -Dmaven.test.skip=true
cd frontend && npm run lint
cd frontend && npm test -- --runInBand
cd .. && ./ops/scripts/smoke-api.sh
```
