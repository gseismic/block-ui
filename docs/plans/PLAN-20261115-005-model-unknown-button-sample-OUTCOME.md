# Button 样板阶段结果

- 创建时间：2026-11-15 21:33（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，具体模型 ID 未知。
- 范围：`WORKTREE`；基准 `32056397d10d456bc05e3d7de0213fa6277c0b67`。新增 Button、外部消费验证脚本、浏览器测试、独立例子及阶段文档，修改包入口/README/交接/索引。
- 对应[计划](PLAN-20261115-005-model-unknown-button-sample.md)，已完成，待阶段提交，未推送。

## 实现与验证

Button 使用原生 button、children/onClick/type/form/ref，有限 variant/tone/size 和本地 CSS 忙碌图形。disabled/loading 抑制原生激活；默认 loading 保留可访问名称与宽度；显式 loadingLabel 按新内容排版。实例变量重置，公开 style 保留正常 CSS 行为；不导入任何其他视觉组件或 Markdown 模块。

`pnpm check` 通过：严格类型、实际架构（1 组件/7 模块/5 边）、4 项工具测试、构建/导出。最终改动后重新构建并执行 `pnpm verify:consumer && pnpm test:browser`，真实 pack 安装、消费类型（含拒绝错误 envelope/变体/ref）、SSR、hydration、4 项 Chrome 浏览器测试通过。公开示例单独运行通过。`git diff --check` 通过。

浏览器测试覆盖原生表单、Enter/Space、ref/focus-visible、disabled/loading/恢复、reduced motion、可访问名称、默认忙碌宽度、浅深主题、局部 hover、禁用默认色、实例变量不继承污染及普通元素隔离。环境 Node 24.14.1、React 19.3.1、TS 5.9.3、Playwright 1.65.1、系统 Chrome 150.0.7871.125。

完整单 Button 闭包：JS+CSS 分别 minify，再 gzip level 9 求和 **1,711 bytes**，门槛 3,072 bytes，React/ReactDOM peer 外置；元文件图确认来自安装包 dist，无源码别名/全库 registry。真实浏览器应用 gzip 基线 68,958 bytes，加入 Button 为 70,695 bytes，增量 1,737 bytes；此增量不替代完整闭包门槛。报告生成在 `.artifacts/consumer-result.json`，由脚本可重建。

## 修正和边界

初次浏览器测试因验证服务器 favicon 404 被控制台检查检出，增加该固定路由 204 后全部通过；这是验证夹具问题，已修复，无需长期缺陷记录。Playwright 内置 Chromium 在 macOS 12 不可安装，使用本机已有 Chrome 完成实际浏览器验收，未改系统。

未验证其他浏览器、React 18、完整 RSC 支持、全部主题色组合的 WCAG 合规；不作相关承诺。尚无 Input，下一阶段验证第二个组件和导入隔离，随后完善给其他 Agent 的扩展指南及最终交接。
