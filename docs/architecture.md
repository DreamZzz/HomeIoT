# 架构总览

`ai-workspace-template` v2 是一个面向 React Native + Spring Boot 的 AI 工作台平台模板。本文档面向接手项目的开发者，说明"系统长什么样、模块怎么拆、数据怎么流"。

## 拓扑总图

```
┌─────────────────────────────────────────────────────────┐
│  iOS Simulator / Physical Device                        │
│  React Native 0.84 | React 19 | React Navigation 7      │
│                                                         │
│  src/app/         壳层 (navigation, auth, config)        │
│  src/features/    9 个业务模块                            │
│  src/shared/      client, analytics, contract-models     │
└──────────────────────┬──────────────────────────────────┘
                       │ REST /api/v1/* + SSE
                       │ JWT Bearer + X-Request-ID
┌──────────────────────┴──────────────────────────────────┐
│  Spring Boot 3.3.5 | Java 17 | Maven | PostgreSQL       │
│                                                         │
│  ┌─────────────────────────────────────────────────┐    │
│  │ contexts/    10 个限界上下文 (DDD-lite)            │    │
│  │   account · workspace · entitlement · session    │    │
│  │   workflow · artifact · knowledge               │    │
│  │   integration · analytics · admin                │    │
│  └─────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────┐    │
│  │ platform/    config · security · provider        │    │
│  └─────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────┐    │
│  │ shared/      跨上下文 DTO                          │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

## 分层架构 (DDD-lite)

每个 context 内部遵循四层结构，依赖方向严格单向：**api → application → domain/infrastructure**

```
api/           REST Controller + DTO — 不包含业务逻辑
  ↓ 依赖
application/   Service, Policy, Registry — 编排与决策
  ↓ 依赖
domain/        JPA Entity + 领域字段 — 持久化边界
infrastructure/ Repository, 外部适配器实现 — 只被 domain/application 引用
```

`platform/` 和 `shared/` 是跨层共享的：platform 提供安全/配置/provider 抽象，shared 提供跨上下文 DTO。任何层都可以 import platform 和 shared，但不允许反向依赖。

## 10 个限界上下文

### 1. account — 认证与用户
- **入口**: `AuthController`
- **能力**: 密码登录、短信验证码登录、图形验证码、demo 免密登录、忘记密码/重置密码
- **关键决策**: demo 模式由 `APP_DEMO_TEST_LOGIN_ENABLED` 控制，生产环境应关闭
- **依赖**: platform/security (JWT, BCrypt)

### 2. workspace — 工作台容器
- **入口**: `WorkspaceController` (当前仅暴露 `GET /api/v1/workspaces/me`)
- **内部拆分**: provisioning → query → mapper → policy 四层
- **关键决策**: 当前是 1:1 用户-工作台模型，扩展团队协作需要改 provisioning policy

### 3. entitlement — 额度与计费
- **入口**: `EntitlementController`
- **模型**: 免费日额度 + credits 两层，先消耗免费额度再消耗 credits
- **阻断语义**: 402 Payment Required，携带额度快照，不是 500
- **关键决策**: 当前只有 `assistant-chat` 和 `async-artifact-generation` 消耗额度

### 4. session — 会话容器
- **入口**: `SessionController`
- **内部拆分**: command → query → entry-appender → policy (title + preview)
- **关键决策**: run 必须归属 session，session 标题可从 initialMessage 自动生成

### 5. workflow — 工作流引擎
- **入口**: `WorkflowController` (intent + run + stream)
- **子模块**:
  - `intent/` — 意图分析路由器，返回 PROCEED/CLARIFY
  - `runtime/` — 运行处理器，管理 run 生命周期
  - `task/` — 异步任务适配器与调度器
  - `template/` — 4 个内置模板的注册与执行
- **流程**: `intent analyze → create run → async execute → stream events → complete/fail`
- **关键决策**: 当前采用持久化事件 + in-process async，未接入消息队列

### 6. artifact — 产物存储
- **入口**: `ArtifactController`
- **双模存储**: `content` 字段存小文本，`GET .../content` 读取远端大文件
- **Provider 回落**: `oss` → `local`，保证产物链不断裂

### 7. knowledge — 知识检索
- **入口**: `KnowledgeController`
- **管道**: ingest pipeline (source → chunk → state=READY) + retrieval registry
- **Provider 回落**: 任何未知/不可用 provider → `database`

### 8. integration — 能力状态矩阵
- **入口**: `IntegrationController`
- **设计**: Contributor Registry 模式 — 每个 capability 一个 Contributor bean
- **二维状态**: `configured` (配置是否齐全) × `healthy` (运行时是否可用)

### 9. analytics — 统一埋点
- **入口**: `AnalyticsEventController` (单条 + 批量)
- **适配器**: log / noop / http
- **约束**: 投递失败只写 warn，绝不阻断主链路

### 10. admin — 调试/控制台后端
- **入口**: `AdminDebugController`
- **保护**: 双门控 — Bearer token + (Admin-Secret header 或 local/dev bypass)
- **定位**: 为未来 Web 控制台预留的后端基础

## Provider 模式（核心架构决策）

这是平台最重要的设计模式。每个外部能力通过 `app.*.provider` 环境变量选择实现，业务代码只依赖接口。

```
┌──────────────────────────────────────────────────┐
│              Business Service                     │
│  smsSender.send(phone, code)  ← 只依赖接口        │
└──────────┬──────────┬──────────┬─────────────────┘
           │          │          │
      ┌────┘     ┌────┘     ┌───┘
      ▼          ▼          ▼
  SmsSender  SmsSender  SmsSender   ← @ConditionalOnProperty
  (Interface) (Log)     (Aliyun)      自动装配
```

**设计原则**:
- 接口定义在 business package 或 platform/provider
- 实现类标注 `@ConditionalOnProperty`，由 Spring 按配置激活
- 不可用时静默 fallback 到安全默认值
- fallback 信息通过 `/api/v1/integrations` 对外可见

**当前 provider 矩阵**: 详见 [provider-matrix.md](provider-matrix.md)

## 前端架构

```
src/
├── app/                    # 壳层 — 不改业务代码
│   ├── config/
│   │   ├── api.js           # API_BASE_URL
│   │   ├── runtime.js       # 读取 runtime.generated.js
│   │   └── runtime.generated.example.js
│   ├── navigation/
│   │   └── AppNavigator.js  # 路由表
│   └── providers/
│       └── AuthContext.js   # JWT 存储 + 401 自动清退
├── features/               # 业务模块 — 按功能独立
│   └── {module}/
│       ├── api.js           # axios 调用封装
│       ├── hooks/           # use*Model 状态 hooks
│       ├── screens/         # 页面组件
│       └── components/      # 模块内组件
├── shared/                 # 跨模块共享
│   ├── api/client.js        # Axios 实例 + 拦截器
│   ├── analytics/           # 埋点 adapter (同后端 provider 模式)
│   ├── models/              # 从后端 DTO 生成的契约模型
│   └── utils/
└── components/              # ErrorBoundary 等通用组件
```

**关键设计决策**:
- 前端 analytics 采用与后端对称的 adapter 模式：LogAdapter / HttpAdapter / NoopAdapter
- `runtime.generated.js` 由 `start.sh` 写入，不进入版本控制
- 401 响应自动清除 AsyncStorage 并触发重新登录

## 主要数据流

### 认证流
```
LoginScreen → POST /api/v1/auth/demo-login → AuthResponse {token}
  → AsyncStorage.setItem('auth_token', token)
  → AuthContext 更新状态 → AppNavigator 切换到主界面
```

### 核心业务流（一次完整的用户交互）
```
captcha → demo-login → workspace/me → entitlements/me
  → sessions (创建会话)
  → workflows/intents/analyze (意图分析)
  → runs (创建运行)
  → runs/{id}/stream (SSE 事件流)
  → artifacts (查看产物)
  → knowledge/query (知识检索)
```

### 401 处理流
```
任何 API 调用 → 401 响应 → client.js 拦截器
  → clearStoredAuth() → unauthorizedHandler()
  → AuthContext 重置 → 导航回 LoginScreen
```

## 契约同步机制

后端 DTO 是 API 契约的唯一真相源。`scripts/sync-models.sh` 生成:
- `contracts/generated/model-registry.json` — 完整契约快照
- `frontend/src/shared/models/generatedContracts.js` — JS 模型
- `frontend/ios/frontend/Generated/APIContractModels.swift` — Swift Codable

Maven 的 `generate-resources` 阶段会自动触发同步，确保每次构建前后端模型一致。

## 关键架构决策记录

| 决策 | 选择 | 原因 |
|------|------|------|
| 后端分层模式 | DDD-lite (api/application/domain/infrastructure) | 比三层架构更清晰的依赖方向，比纯 DDD 更轻量 |
| 前端模块化 | Feature-based (api + hooks + screens) | 每个模块可独立理解、测试、替换 |
| API 版本策略 | `/api/v1/*` 统一前缀，无多版本共存 | 模板阶段不需要版本矩阵的复杂度 |
| Workflow 运行时 | 持久化事件 + in-process async | 模板阶段避免引入 RabbitMQ 作为硬依赖 |
| Workspace 模型 | 1:1 用户-工作台 | 满足 MVP 需求，扩展点预留 |
| Entitlement 模型 | 免费日额度 + credits | 简单、可解释，后续可替换为外部计费 |
| 契约生成方向 | 后端 DTO → 前端模型 | 后端是数据源头，单向生成避免双向不一致 |
