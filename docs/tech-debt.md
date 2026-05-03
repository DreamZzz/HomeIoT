# 技术债务登记

本文档追踪已知的技术债务，用于迭代规划和优先级排序。每个条目标注严重程度、影响范围和建议修复时机。

**严重程度**:
- 🔴 **P0** — 阻塞发布或存在安全/数据风险，必须在下个迭代修复
- 🟡 **P1** — 影响开发效率或代码质量，建议在 2-3 个迭代内修复
- 🟢 **P2** — 改进项，不阻塞当前工作，择机修复

---

## 🔴 P0 — 阻塞项

_当前无已知 P0 项。_

---

## 🟡 P1 — 应尽快修复

### T-001: 测试覆盖率偏低

| 属性 | 内容 |
|------|------|
| **发现日期** | 2026-04-28 |
| **影响范围** | 全局 |
| **当前状态** | ~35 个测试类，集中在 application 层；api 层和 infrastructure 层测试缺失 |
| **风险** | 重构时缺少安全网，regression 靠手工 smoke 发现 |
| **建议** | 1) 补 workflow runtime 集成测试；2) 补 artifact/knowledge API 层测试；3) 设定覆盖率底线 (如 60% 行覆盖) |

### T-002: CI/CD 流水线缺失

| 属性 | 内容 |
|------|------|
| **发现日期** | 2026-04-28 |
| **影响范围** | 全局 |
| **当前状态** | TASKS.md 列为待做项，尚无任何 CI 配置 |
| **风险** | 合并前无自动验证，全靠本地运行；无法保证 PR 质量 |
| **建议** | 在 GitHub 创建 `.github/workflows/ci.yml`，至少包含 mvn test + npm lint + npm test |

### T-003: 前端业务组件测试缺失

| 属性 | 内容 |
|------|------|
| **发现日期** | 2026-04-28 |
| **影响范围** | frontend/features/* |
| **当前状态** | 仅有 Jest 框架搭建，无 screens/hooks 测试 |
| **风险** | UI regression 靠人工点击发现，React Navigation 升级等操作风险高 |
| **建议** | 至少为核心链路 (LoginScreen, WorkspaceHomeScreen, SessionDetailScreen) 补 smoke 级 render 测试 |

### T-004: Workflow runtime 集成测试缺失

| 属性 | 内容 |
|------|------|
| **发现日期** | 2026-04-28 |
| **影响范围** | contexts/workflow |
| **当前状态** | 有 WorkflowTemplateRegistryTest、WorkflowTaskProcessorTest 等单元测试，缺少 `POST /api/v1/runs → COMPLETED` 完整链路测试 |
| **风险** | workflow 是核心差异化能力，async 路径的 bug 容易在 smoke 阶段才暴露 |
| **建议** | 补一个 `@SpringBootTest` 级别的集成测试，覆盖 intent → run → event → stream → artifact 完整链路 |

---

## 🟢 P2 — 改进项

### T-005: Android 平台未验证

| 属性 | 内容 |
|------|------|
| **发现日期** | 2026-04-28 |
| **影响范围** | frontend/android/ |
| **当前状态** | package.json 有 android 脚本但未实际验证；配置以 iOS 为主 |
| **建议** | 在 CI 中加入 Android build 验证，或显式声明当前仅支持 iOS |

### T-006: Redis/MQ 不可用时无本地缓存 fallback

| 属性 | 内容 |
|------|------|
| **发现日期** | 2026-04-28 |
| **影响范围** | platform/ |
| **当前状态** | Redis/RabbitMQ 未配置时直接不可用，显示为 disabled |
| **建议** | 对高频读取数据 (如 workspace config) 考虑 ConcurrentHashMap 作为无 Redis 时的本地缓存 |

### T-007: 日志/追踪体系不完整

| 属性 | 内容 |
|------|------|
| **发现日期** | 2026-04-28 |
| **影响范围** | 全局 |
| **当前状态** | X-Request-ID 已贯通 API 和 analytics，但无集中日志聚合、无 tracing、无 metrics |
| **建议** | 模板层面可考虑接入 OpenTelemetry agent，不侵入代码 |

### T-008: 缺少 swagger/OpenAPI 文档访问说明

| 属性 | 内容 |
|------|------|
| **发现日期** | 2026-04-28 |
| **影响范围** | docs/ |
| **当前状态** | springdoc 已集成，`app.docs.enabled: true` 时 Swagger UI 可用，但文档中未说明访问方式 |
| **建议** | 在 README 或 docs 中补充 Swagger UI 地址和访问方式 |

### T-009: 配置项分散在多个文件

| 属性 | 内容 |
|------|------|
| **发现日期** | 2026-04-28 |
| **影响范围** | memory/deployment.md, memory/api-contracts.md, docs/provider-matrix.md |
| **当前状态** | 环境变量在三处文档中重复出现，存在不一致风险 |
| **建议** | provider-matrix.md 作为唯一真相源，deployment.md 和 api-contracts.md 引用它 |

---

## 已修复

_从本列表移除的条目应在此记录，保留追溯。_

---

## 维护约定

- 新发现问题先评估严重程度，添加到此文档
- 修复后移动到「已修复」区域，标注修复日期和关联 PR/commit
- 每次 milestone 规划时 review 本表，将 P1 项提升到迭代计划
- `docs/architecture.md` 的重大变更应触发本表的 review
