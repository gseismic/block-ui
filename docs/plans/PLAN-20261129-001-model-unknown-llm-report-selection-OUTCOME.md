# LLM 报告选择与提交示例结果

- 完成于 2026-11-29 15:39（Asia/Shanghai）。执行模型为 Codex，基于 GPT-6，完整模型 ID 未提供。
- WORKTREE 基准为 `26874204a2771f7d0a7d362275cb5464921dc51c`。本次范围包含示例、在线及离线接线、浏览器用例、包版本和文档。实际实现版本为包含本结果的提交。

## 交付

按[计划](PLAN-20261129-001-model-unknown-llm-report-selection.md)完成独立示例，包版本由 v0.0.74 升至 v0.0.75。示例用 `parseDataTableData` 校验预填或替换的 JSON，表格、卡片以及单选项都使用解析后的报告。切换视图会保留选择。原生表单提交后，本地宿主回显 `{ "reportId": "monthly" }` 一类结果。重新应用 JSON 会清除上一批选择及回传结果。[示例源码](../../examples/basic/072-llm-report-selection.tsx)

运行 `pnpm demo` 后访问 `/llm-report-selection`。运行 `pnpm examples:build` 后可直接打开 `examples/html/llm-report-selection.html`，也可从离线目录进入。

## 验证

- `pnpm check` 通过类型、架构、设计、38 项工具测试与构建。
- `pnpm verify:consumer` 通过 v0.0.75 的真实包安装、严格类型检查、公开入口与依赖体积检查，并生成在线和离线示例。
- 33 项相关 Chrome 浏览器测试通过，其中 6 项针对新示例。覆盖 PC（1280×900）、手机（390×844）、PAD 竖屏（820×1180）和横屏（1180×820）的数据一致性、键盘或触摸操作、选择保留与提交。也验证了替换数据、JSON 语法和字段错误、空集合、恢复以及断网提交。[浏览器用例](../../tests/browser/llm-report-selection.spec.ts)

示例使用模拟 JSON 和本地宿主回显。三端验证基于 Chrome 的视口及触摸模拟。
