# 模板定制指南

## 什么时候加新上下文或新 feature

- 当能力会被多个业务复用时，加到 `backend/src/main/java/com/quickstart/template/contexts` 或 `frontend/src/features`。
- 当只是某个行业方案的页面组合时，优先通过 feature 组装，不要把行业私有逻辑反向压回平台内核。

## 推荐定制顺序

1. 改品牌：应用名、图标、bundle identifier、域名、默认文案。
2. 改 provider：根据环境切换 artifact / AI / 短信 / 邮件 / knowledge / analytics provider。
3. 改 workflow：新增或替换内置 workflow 模板与输入输出结构。
4. 改调试面：决定是否保留 `admin/debug`、本地 bypass 和 release 验收门。
5. 改业务壳：在移动端新增行业 feature 或替换现有工作台入口。

## 不建议的做法

- 直接删掉 provider 开关并把云厂商能力硬编码进业务层。
- 把 feature 代码重新塞回单层 `screens` 结构。
- 让某个示例业务反向污染 `contexts` 和共享契约层。
