# Repo Split

## 目标

把 `quick-start-end2end-template` 中已经完成 v2 重构的代码，独立迁移为新的平台仓库 `ai-workspace-template`。

## 为什么拆仓

- v1 是 `social demo scaffold`
- v2 是 `AI workspace / workflow platform scaffold`

这两条主线的领域模型、接口面、前端壳层和运维心智已经明显分叉。继续共用一个主仓，会长期混淆“这个项目到底是什么”。

## 当前本地迁移状态

- 新仓本地目录：`/Users/qiang/ai-workspace-template`
- 迁移基线来源：`quick-start-end2end-template` 的提交 `bcff061`
- 新仓默认保留：
  - `backend/`
  - `frontend/`
  - `ops/`
  - `memory/`
  - `docs/`
  - `.codex/`
- 新仓默认只承载 v2 平台主线：
  - `account`
  - `workspace`
  - `session`
  - `workflow`
  - `artifact`
  - `knowledge`
  - `integration`

## 建议的 GitHub 迁移步骤

1. 在 GitHub 创建空仓库 `DreamZzz/ai-workspace-template`
2. 进入本地新仓目录：

```bash
cd /Users/qiang/ai-workspace-template
```

3. 初始化首个提交：

```bash
git add -A
git commit -m "Initialize v2 AI workspace platform template"
```

4. 绑定新远端并推送：

```bash
git remote add origin git@github.com:DreamZzz/ai-workspace-template.git
git push -u origin main
```

## 旧仓建议处理

- 旧仓保留为 v1 / 历史过渡仓
- 旧仓 `README.md` 增加迁移说明与新仓链接
- 如需冻结旧主线，可打一个 `v1-final` tag

## 当前已知后续事项

- 清理移动端开发态 LogBox warning
- 深挖 `SessionDetail` 中 `创建 Run` 的交互命中问题
- 在 GitHub 新仓建立 CI、Issue/PR 模板和发布流程
