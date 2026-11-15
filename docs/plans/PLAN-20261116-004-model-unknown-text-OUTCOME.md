# 实施结果：Text 原生文字、换行与截行

- 创建时间：2026-11-16 02:21（Asia/Shanghai）。
- 执行模型：Codex，基于 GPT-6；完整模型 ID 未提供。
- 对应计划：`docs/plans/PLAN-20261116-004-model-unknown-text.md`。
- 版本：`WORKTREE`，基准 `8d6f519ce49290640071f67d38a7eb5c6f2ce221`；Text 五文件、公开导出、必要的 theme.css 字号密度声明、五组示例、真实消费/浏览器接线与说明随本功能提交。用户已有 Markdown 备忘录、TODO 和 AGENTS.md/GOAL.md 保留，不纳入。最终提交 hash 从 Git 查询。

## 完成情况

C006 Text 使用有限的 span/p 和原生 HTMLElement ref，children、原生属性/事件透传；不转字符串或删除内容。实现见 `packages/core/src/typography/text/Text.tsx:5`，类型见 `packages/core/src/typography/text/types.ts:6`。支持 caption/body/lead、默认/次要/危险 tone、四种字重、wrap 和正整数 lineClamp；无状态、DOM 测量、监听或运行时新依赖。

CSS 在 `packages/core/src/typography/text/style.css:1`；字号/行高使用区域变量，默认 12/16/20px 和 1.5，标准 style 与实例 --bu-text-fg 可覆盖。可选密度中的正文 14/16px 在 `packages/core/src/theme/theme.css:65`、`:66`，嵌套深浅色不重置字阶。截行通过 CSS 保留完整原文，异常行数忽略；展开由宿主控制。

五组独立例子在 `examples/basic/009-text.tsx:50`，包含富文本导航、文字层次、长词/换行/局部滚动、可展开摘要和主题/密度/覆盖。在线与离线目录同步，宽屏左代码右 UI、窄屏上下。

## Review、修订和验证现象

1. 初版自身类型、真实安装、Text 六项浏览器与九件离线通过。一次全量回归的原 Button hover 断言偶发未进入 hover，单独三次复跑中又失败一次；未更改 Button 或放宽断言。
2. 关闭并行的手工预览浏览器后，独立指针命中诊断 10/10 正常，原断言保留 trace 的 10 次重复测试全通过，再执行全量 68 项通过。并行浏览器是否为直接原因尚未证实，不能把这一现象描述成已定位的 Text/颜色缺陷；本轮后续回归与手工预览串行运行。诊断报告在忽略目录 `.artifacts/button-hover-diagnostic.json`。
3. 继续对照主设计 5.2 复审，发现最初 lead=18 不在既有字阶，且正文缺少紧凑密度。先修订计划，再改为 20px，并引入区域字号/行高变量及 compact/comfortable 正文 14/16px；新增嵌套深浅、自定义字阶和密度恢复断言，未用测试通过替代规格复核。
4. 修订后重跑源码检查/构建/真实消费及全部 68 项浏览器，全部通过。最终复审覆盖实现、类型、CSS/主题、数值边界、依赖/体积、全部示例与接线，没有待修复逻辑问题，该轮未再修改实现。

## 最终验证与测量

- `pnpm check`：严格类型、9 组件/39 模块/51 条源码依赖、92 目录/92 API/117 条设计边、12 项工具测试和 ESM/types/CSS 构建通过。
- `pnpm verify:consumer`：真实 tgz 在仓库外安装，公开类型正反例、九份独立示例编译、SSR/hydration、单入口隔离、共享实现/CSS 去重和实际应用测量通过。
- `pnpm exec playwright test --config=.artifacts/playwright-current.config.ts`：**68 项全通过**。保留被占用的 4173，使用本轮自己的 53999；三步覆盖完整 pnpm verify 检查集合，没有将默认端口命令误报为通过。
- 新增 Text 六项浏览器与一项离线测试；验证原生标签/ref、富文本/链接、0/空/null、文字层次、主题/密度/字阶、长文本/换行、截行/异常值、展开以及完整内容选择；五组在 1280/390px 验证代码/UI 和交互，无页面横向溢出，九件离线页无 HTTP 请求。
- 按 theme.css 的 surface 与默认/次要/危险前景计算对比度：浅色 17.85/7.58/6.47，深色 13.98/9.85/7.71，均大于设计 4.5:1。只覆盖这些默认配色，不包含任意自定义颜色。
- 自动回归完成后通过 playwright-cli 复核展开（48→192px）/收起、14px 紧凑文字、宽窄屏实际效果。截图 `.artifacts/text-final-{desktop,mobile}.png` 为忽略产物。

React peer 外置、minify + gzip level 9：Text JS 524/367 bytes、CSS 897/374 bytes（minified/gzip），完整 **741 bytes**，低于 3,072 门槛；其余八件单入口不变，九件组合 6,143 bytes，tgz 14,969 bytes。

本功能无已确认遗留组件缺陷；跨浏览器/实际读屏器、真实平台 IME 和 Markdown 宿主的既有验证边界保持不变，不能用当前 Chrome 与 DOM 选择结果宣称读屏器认证。现为九件实现、50 组示例，其余 83 项仍为规格，目标 active，后续继续 Heading/布局与基础表单。
