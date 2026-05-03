# 术语表

- `contexts`
  后端业务上下文目录，当前默认包括 `account / workspace / session / workflow / artifact / knowledge / integration / analytics / admin`。
- `platform`
  后端通用层，承载 config / security / provider。
- `shared`
  通用 DTO 与共享导出层。
- `workspace`
  用户的工作台容器，当前默认每个用户自动拥有一个 personal workspace。
- `session`
  交互会话容器，run 以 session 为归属。
- `run`
  一次 workflow 执行实例。
- `event`
  run 执行过程中的状态、日志、输出增量记录。
- `artifact`
  上传文件、生成结果与可回溯的产物元数据。
- `integration`
  一组 capability/provider 的配置状态与健康状态视图。
- `analytics`
  平台统一埋点入口与事件投递能力。
- `admin/debug`
  给内部调试面和未来 Web 控制台使用的后端聚合接口层。
- `feature`
  前端能力模块出口，当前默认包括 `auth / workspace / assistant / workflow / artifact / knowledge / integrations / settings`。
