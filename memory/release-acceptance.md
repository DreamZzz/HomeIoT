# 发布验收清单

## 1. 静态质量门

- `cd backend && mvn test -q`
- `cd backend && mvn package -Dmaven.test.skip=true`
- `cd frontend && npm run lint`
- `cd frontend && npm test -- --runInBand`
- `node scripts/generate-contract-models.mjs --check`

## 2. API Smoke 门

- 启动 `backend/start.sh local`
- 执行 `./ops/scripts/smoke-api.sh`
- smoke 成功标准至少包含：
  - `captcha`
  - `demo-login`
  - `workspace`
  - `entitlements`
  - `session`
  - `intent analyze`
  - `run`
  - `run stream`
  - `artifact list + artifact content`
  - `knowledge query`
  - `integrations`
  - `admin/debug` 聚合接口

## 3. App 主链路门

- iOS 模拟器可正常启动到登录页
- 测试模式免密登录可进入工作台
- 工作台可查看最近会话 / 最近 run / integrations
- 会话页可创建 run
- 会话页在模糊输入时可给出一次澄清确认，而不是直接创建错误 workflowType
- Run 详情页可看到事件流、摘要、产物卡片，以及 `executionMode / taskState / phase / requestId`
- 知识库页面可导入文本并发起 query
- 产物页可正常加载
- 不能出现阻塞性红屏或无法恢复的 401 登录态错乱

## 4. 人工发布门

- 确认本次涉及的环境变量已同步到 `memory/deployment.md`
- 确认本次涉及的 API contract 已同步到 `memory/api-contracts.md`
- 如果改动包含 provider/fallback 语义，确认 `integrations` guidance 文案已同步更新
- 如果改动包含 admin/debug 或 analytics，确认 release note 说明本次默认行为与开关条件
- 如果改动包含 intent / entitlement / async task，确认 release note 说明哪些 workflow 会消耗额度，哪些 run 可能进入 queued/polling 状态

## 备注

- `analytics` 与 `admin/debug` 失败不能阻断主链路；如果 vendor sink 或 secret 配置有问题，必须以 guidance、warn 或 fallback 形式暴露，而不是让登录、run、knowledge 直接失败。
- `intent` 与 `entitlement` 失败也不能以通用 500 的形式暴露；要么返回清晰的 `CLARIFY` 决策，要么返回可解释的业务阻断响应。
