# 实施结果：Icon 宿主图形与名称

- 创建时间：2026-11-16 01:59（Asia/Shanghai）。
- 执行模型：Codex，基于 GPT-6；完整模型 ID 未提供。
- 对应计划：`docs/plans/PLAN-20261116-003-model-unknown-icon.md`。
- 版本：`WORKTREE`，基准 `3fd29de5106c4b82b8e013670ffcb580aa428ee0`；Icon 五文件、公开导出、独立示例、消费/测试接线和说明随功能单独提交。用户的 Markdown 备忘录、TODO、AGENTS.md/GOAL.md 保留且不纳入。最终提交 hash 从 Git 查询。

## 完成情况

C005 Icon 接收非交互 children，不捆图标库；根 span 的 label/装饰语义、数值边界与样式映射见 `packages/core/src/typography/icon/Icon.tsx:6`。内部图形 aria-hidden，命名根提供单一 img 名称；label 留白视为装饰。标准属性/ref、必需 children、受约束的名称入口和 IconStyle 见同目录 `types.ts:9`；CSS 只约束自身和直接 SVG/img，见 `style.css:2`。

size 默认 16，非正/非有限回退；color 默认继承，strokeWidth=0 有效、负数/非有限忽略。直接 SVG 根接受指定描边，路径自己的显式描边保留。标准 style 可覆盖尺寸/颜色，实例变量不从父区域泄漏。

五组例子在 `examples/basic/008-icon.tsx:57`，涵盖图文状态、命名图形、尺寸/描边、按钮组合和主题，宽屏左代码右 UI、窄屏上下；在线/离线目录均已接线。

## Review、修复与计划偏差

1. 首次创建目录因磁盘空间不足失败；确认来源后清理本轮两个可重建的临时消费目录，未触碰其他源码/用户文件，随后恢复实施。
2. 消费类型反例确认 TypeScript 对未知连字符 JSX 属性的宽容会放过被 Omit 的 aria-label。增加显式 never，连同 aria-labelledby/aria-hidden 一起约束，正反例重新通过。
3. 默认 `pnpm verify` 的前两阶段通过，但 4173 已被另一服务占用，浏览器阶段未运行。保留原服务，使用本轮自己的 53999 和忽略目录中的临时配置，覆盖全部检查；没有将默认命令误报为通过。
4. 首轮全量浏览器 57/61。实际 DOM 确认新夹具的 icon-reset/icon-dark 与 IconButton 重复；留白测试的 JSX 字面量反斜线 n 也并非换行，且原生对照 SVG 未声明装饰。改用独立 graphic 前缀、正确 JS 空白串和装饰对照，保留原断言含义，未削弱产品要求。
5. 同轮复核修正第一组可见代码与实际反馈状态的差异，补齐收藏状态声明。重建后完整回归 61 项通过，最终复审覆盖实现、类型、CSS、依赖/体积、全部例子与接线；没有待修复逻辑问题，该轮未再修改实现。

## 最终验证

- `pnpm check`：严格类型、8 组件/35 模块/47 条源码依赖、92 目录/92 API/117 条设计边、12 项工具测试和 ESM/types/CSS 构建均通过。
- `pnpm verify:consumer`：真实 tgz 仓库外安装、类型正反例/独立示例编译、SSR/hydration、闭包隔离、共享实现/CSS 唯一和实际应用测量通过。
- `pnpm exec playwright test --config=.artifacts/playwright-current.config.ts`：**61 项全通过**；该临时配置继承根配置，只改自己的服务地址、相对测试目录及关闭自动启服。三步覆盖 pnpm verify 的完整检查集合。
- Icon 新增五项浏览器与一项离线验证，覆盖名称、title/alt 隔离、字符串转义、ref、异常尺寸、SVG 尺寸/描边、0 描边、实例/主题、原生键盘和按钮名称；五组在 1280/390px 分别验证操作和代码/UI，无页面横向溢出。
- 八件离线 HTML 可操作、无 HTTP 请求；通过 playwright-cli 实际查看桌面/窄屏与归档操作，截图在 `.artifacts/icon-final-{desktop,mobile}.png`，均为忽略产物。

React peer 外置、minify 后 gzip level 9：Icon JS 681/423 bytes（minified/gzip），CSS 564/260 bytes，完整 **683 bytes**，低于 3,072 门槛；其余七件单入口体积不变，八件组合 5,751 bytes，tgz 14,006 bytes。

本功能无已确认遗留缺陷，未实现图标下载/解析或交互状态机。当前仅实测当前 React19/Chrome 环境；跨浏览器/读屏器和原 Markdown/真实 IME 边界未扩大。八件实现、45 组示例，其余 84 项仍为规格，核心持续目标尚未完成，提交后继续。
