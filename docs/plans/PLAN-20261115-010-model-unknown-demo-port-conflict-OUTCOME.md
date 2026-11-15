# 示例端口冲突修复结果

- 创建时间：2026-11-15 22:34（Asia/Shanghai）。
- 执行模型：Codex，环境说明基于 GPT-6，具体模型 ID 未知。
- 验证版本：WORKTREE，基准 `082e104cf82ab20ae35e6ffcd605d0b1a697f4f6`；最终版本以包含本结果的提交为准。
- 相关改动：`scripts/serve-fixture.mjs`、`package.json`、`tests/tooling/serve-fixture.test.mjs`、`README.md`、`examples/basic/README.md`、本计划及结果和计划索引。已有 `AGENTS.md`、`GOAL.md` 未跟踪内容保留原样。
- 计划：`docs/plans/PLAN-20261115-010-model-unknown-demo-port-conflict.md`。

## 完成情况

`package.json:16` 的 demo 命令启用端口回退。`scripts/serve-fixture.mjs:4` 接受并校验 `--port=<数字>`；`:25` 处理监听错误，端口占用时最多回退一次，由系统分配空闲端口；`:37` 输出实际地址。Playwright 正式配置保持固定端口、严格启动，不自动连接占用者。

## 验证与复审

- `pnpm test:tools`：12 项全部通过，新增真实子进程测试覆盖正常启动/实际地址/SIGTERM 关闭、占用回退且原服务正常、严格模式非零退出及可读提示、非法端口拒绝。
- 实际执行 `pnpm demo`：构建、真实 tgz 安装、消费类型、SSR 和体积检查通过；4173 被 PID 49481 占用时自动在 64206 启动，输出对应按钮/表单地址。
- 对新端口和原 4173 分别请求 `/button`、`/input`、两份 JS 和两份 CSS，12 个请求全部 200 且内容非空。
- 验证完成后通过 Ctrl+C 主动停止本次 demo；64206 已释放，原 PID 49481 在 4173 继续运行。手工中断不作为自然退出成功断言；服务自身的 SIGTERM 正常退出由工具测试验证。
- `git diff --check` 通过。重新检查端口解析、最多一次回退、严格模式、实际地址、关闭及原服务隔离；未发现本次范围内待修复逻辑问题。本次未重跑组件浏览器测试，组件源码及正式 Playwright 配置未改变，原 13 项结果见阶段 009。

无实质计划偏差，无遗留问题。自动分配端口每次可能不同，应以终端输出为准。
