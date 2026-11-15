# 示例首页与测试页分离结果

- 创建时间：2026-11-15 22:47（Asia/Shanghai）。
- 执行模型：Codex，环境说明基于 GPT-6，具体模型 ID 未知。
- 验证版本：WORKTREE，基准提交 `585d0a8736b41d592b64d4129d98ce7f11d903ca`；最终提交以包含本结果的提交为准。
- 范围：`scripts/verify-consumer.mjs`、`scripts/serve-fixture.mjs`、三个既有浏览器测试入口、新增 `tests/browser/demo-home.spec.ts`、服务工具测试、README 与示例索引、本计划和结果及计划索引。既有 `AGENTS.md`、`GOAL.md` 保持未跟踪、未修改。
- 计划：`docs/plans/PLAN-20261115-011-model-unknown-demo-home.md`。

## 完成情况

`scripts/verify-consumer.mjs:45` 将 SSR 消费夹具写入 `fixture.html`；`:56` 复用索引结构生成在线和离线首页，链接分别指向在线路由和相邻 HTML。`scripts/serve-fixture.mjs:12` 显式提供 `/fixture`，`:39` 优先输出示例入口并标明自动化测试页用途。

首页和 `/index.html` 只显示两个使用场景入口与说明，测试内容保留在独立路径。已有按钮、输入和视觉回归改从 `/fixture` 访问，见 `tests/browser/button.spec.ts:8`、`tests/browser/input.spec.ts:8`、`tests/browser/visual-regressions.spec.ts:4`。没有修改组件代码或增加运行时依赖。

## 验证与自查

- `pnpm check`：类型、架构、92 项设计目录、文档链接、12 项工具测试和构建通过。
- `pnpm verify:consumer`：真实 tgz 外部安装、消费类型、SSR、独立示例/离线 HTML 生成及导入隔离通过。JS+CSS gzip：Button 1,727 bytes、Input 1,103 bytes、组合 2,276 bytes。
- `pnpm exec playwright test --config=.artifacts/playwright-demo-home.config.ts`：15 项全部通过，包含新增的根路径、`/index.html` 导航/交互与 390px 无横向溢出检查，以及原有组件和断网 HTML 回归。默认 4173 已被已有服务占用，临时配置只将 baseURL 指到当前 64793 并禁用额外服务启动，原正式配置和所有用户服务不修改。
- 实际浏览当前 `http://127.0.0.1:64793/`，1280×900 与 390×844 截图已检查，控制台无错误。截图为 `.artifacts/demo-home-desktop.png`、`.artifacts/demo-home-mobile.png`，属于忽略的本地产物。
- 自查确认在线/离线链接分开、测试路径和生成文件匹配，完整夹具覆盖保留，`git diff --check` 通过。无本阶段遗留问题。

## 后续范围与计划偏差

用户已停止旧 64164 服务并提供新 64793 地址；本阶段使用现有新服务完成验证，没有重启或终止进程。用户随后明确要求两个独立示例页增加样式并分栏分组，且首页只承担未来大量组件的链接导航；此为下一阶段单独计划，不混入已验证的入口修复提交。
