# Model Contracts

`ai-workspace-template` 当前把后端 DTO 视为对外 API 契约源，并自动生成 React Native 端模型与 Swift Codable。

## Source Of Truth

- 领域模型：`backend/src/main/java/com/quickstart/template/contexts/**/domain/*.java`
- API DTO：`backend/src/main/java/com/quickstart/template/contexts/**/api/dto/*.java`
- 契约规则：`contracts/model-sync.config.json`

这套规则的含义是：

- 领域模型负责聚合和持久化边界。
- DTO 负责前后端契约边界。
- 前端与 Swift 代码不手工维护接口模型，而是从 DTO 生成。

## Generated Outputs

- 契约快照：`contracts/generated/model-registry.json`
- React Native 模型：`frontend/src/shared/models/generatedContracts.js`
- Swift Codable：`frontend/ios/frontend/Generated/APIContractModels.swift`

## 当前 v2 DTO 目录

- `contexts/account/api/dto`
- `contexts/admin/api/dto`
- `contexts/analytics/api/dto`
- `contexts/entitlement/api/dto`
- `contexts/workspace/api/dto`
- `contexts/session/api/dto`
- `contexts/workflow/api/dto`
- `contexts/artifact/api/dto`
- `contexts/knowledge/api/dto`
- `contexts/integration/api/dto`

## Automation Hooks

以下入口会自动执行契约同步：

- `./scripts/sync-models.sh`
- `cd backend && mvn test|package|spring-boot:run`
- `cd backend && ./start.sh local|prod`
- `cd frontend && ./start.sh ...`
- `./scripts/bootstrap.sh`

## Team Rule

每次后端实体或 DTO 发生变更时，按下面顺序处理：

1. 先更新对应 DTO。
2. 运行 `./scripts/sync-models.sh`。
3. 检查生成后的 JS/Swift 模型是否符合预期。
4. 再执行后端/前端验证。

## Current Guard Rails

`contracts/model-sync.config.json` 当前显式声明的 entity 对应关系是：

- `User` -> `UserDTO`

这代表：

- `User` 仍然保留了“实体字段必须与 DTO 对齐”的显式守卫。
- 其他 v2 上下文当前仍以 DTO 生成链为主，后续可逐步补充更多 entity pairing。
- 新增的 `workflow intent` 与 `entitlement` DTO 也已经进入生成链，因此移动端和 Swift 端会同步拿到：
  - intent analyze 的决策结构
  - entitlement status 结构
  - 扩展后的 run / run event 任务态字段
