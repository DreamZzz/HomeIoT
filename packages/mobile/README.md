# Frontend Guide

## 结构

- `src/app`: app shell、provider、navigation、runtime config
- `src/features`: auth / workspace / assistant / workflow / artifact / knowledge / integrations / settings
- `src/shared`: shared api client、generated models、通用导出
- `src/components`: 当前只保留跨壳层通用的 `ErrorBoundary`

## 常用命令

```bash
npm install
npm run lint
npm test -- --runInBand
./start.sh local
./start.sh remote
```

## 设计原则

- 新功能从 `features` 暴露，不再通过 legacy `screens/services/context` 兼容层接入。
- API 统一走 feature facade 或 `src/shared/api/client.js`。
- 当前默认用户链路是 `登录 -> 工作台 -> 会话 -> run -> 产物/知识/集成`。
- 未配置真实 provider 时，页面会明确提示当前处于 Demo / Mock 模式。
