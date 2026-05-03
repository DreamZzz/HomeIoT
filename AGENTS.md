# ai-workspace-template AGENTS

## Repository map

- `frontend/`: React Native mobile scaffold. `src/app` 负责壳层，`src/features` 负责业务能力出口，`src/shared` 负责通用 API 与共享导出。
- `backend/`: Spring Boot API scaffold. `contexts` 放业务上下文；`platform` 放安全、配置、provider；`shared` 放共享 DTO。
- `ops/`: 部署与运行时脚本、systemd、Nginx、Elasticsearch Compose、接口 smoke。
- `memory/`: 稳定知识，不放一次性调试日志。

## Collaboration model

- 主 agent 负责架构、API 合同、模块边界、最终集成。
- `frontend_worker` 负责移动端壳层、feature export、导航、运行时配置与前端测试。
- `backend_worker` 负责 provider、模块化 API、认证、持久层与后端测试。
- `ops_worker` 负责 `ops/`、环境变量、发布与回滚说明。
- `test_guard` 负责验证矩阵、测试缺口和最小 smoke。

## Coordination rules

- 新业务优先加模块，不要直接把通用能力改回样板业务私有实现。
- 任何影响 API contract、环境变量、provider 切换条件的改动，都要同时更新 `memory/api-contracts.md` 或 `memory/deployment.md`。
- `frontend/start.sh` 和 `backend/start.sh` 是默认入口；不要私造第二套常用运行命令而不落文档。

## Validation commands

- `cd backend && mvn package -Dmaven.test.skip=true`
- `cd frontend && npm run lint`
- `cd frontend && npm test -- --runInBand`
- `./ops/scripts/smoke-api.sh`
