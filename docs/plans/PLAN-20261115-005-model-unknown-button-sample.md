# 阶段二：Button 实现样板与真实消费闭环

- 创建时间：2026-11-15 21:28（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，具体模型 ID 未知。
- 范围：`WORKTREE`；基准 `32056397d10d456bc05e3d7de0213fa6277c0b67`，用户 AGENTS.md/GOAL.md 保持未跟踪。
- 状态：已完成（2026-11-15 21:33）。来源：用户的两组件样板与分阶段提交授权。见[结果](PLAN-20261115-005-model-unknown-button-sample-OUTCOME.md)。

## 目标与范围

交付传统 React Button、独立 types/CSS/入口/meta、独立使用例子，建立真实打包安装、类型、SSR/hydration、浏览器行为与生产体积测量链路。使用现有 L0，不开发 Markdown adapter、Input 或高层区块。Browser 检查按 playwright-cli skill 的测试指南执行可复现 Playwright 测试。

## 实施步骤

1. Button 原生语义与渐进绘制 props；复用共享类型/类名工具；样式变量根重置、主题 fallback、状态覆盖和 reduced motion。
2. 增加 exports 和元数据，编译并验证无其他视觉依赖。
3. pnpm pack 到生成目录，临时外部 consumer 安装压缩包及明确依赖；禁止源码 alias。验证入口/types/CSS、SSR/hydration。
4. 用安装后的产物构建浏览器 fixture 和 Button 单入口体积产物；React 排除后的完整 JS+CSS gzip 目标 ≤3 KiB，真实应用另记录 React 基线。
5. Playwright 覆盖按钮类型/原生表单、ref、键盘、禁用/loading、主题与局部状态；写结果、更新索引和交接，单独提交。

## 验收、风险与复核

`<Button onClick={...}>` 可直接工作，无 Provider；loading 不触发重复操作、保持可访问名称；CSS 不污染普通 button。通过安装包而非源码测试。每个重要断言对应使用风险，不写镜像实现的测试。

风险：库构建通过但真实消费不解析 `.js` 扩展或 CSS 丢失；以外部 pack 安装和生产 bundle 验证。字体/配色仍需产品实测，当前只验证约定状态和代表主题，不宣称全部 WCAG 组合认证。回退仅涉及本阶段文件。

2026-11-15 21:28 实施前复核：保留原生 type/form/onClick/ref，避免 React 事件被 JSON 限制；native spread 后固定受组件拥有的 class/state 属性。公开 vars 和主题 vars 分开；不为 Spinner 图形拉入其他组件。开发工具不进入库运行时。

21:33：本机 macOS 12 不在当前 Playwright 自带 Chromium 安装支持范围，采用已安装 Google Chrome 150.0.7871.125 运行全部浏览器测试；不降低验收为仅类型检查。默认 loading 图形改为覆盖定位以保留宽度；显式 loadingLabel 改变文字时按正常内容排版，调用方可设 minWidth。
