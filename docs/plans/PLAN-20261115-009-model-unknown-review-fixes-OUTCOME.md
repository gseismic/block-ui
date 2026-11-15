# 示例截图验证与五项审查修复结果

- 创建时间：2026-11-15 22:25（Asia/Shanghai）。
- 执行模型：Codex，环境说明基于 GPT-6，具体模型 ID 未知。
- 验证版本：WORKTREE，基准 `37e87b7eced15180517d7f3a43c315e44f6aed81`，尚未固定为提交；最终修复版本以包含本结果的 Git 提交为准。
- 相关改动：`packages/core/src/actions/button/{Button.tsx,types.ts,style.css}`、`packages/core/src/theme/theme.css`、`scripts/architecture.mjs`、`tests/consumer/{Fixture.tsx,types.tsx}`、`tests/browser/visual-regressions.spec.ts`、`tests/tooling/architecture.test.mjs`、`README.md`、本计划及结果和计划索引。已有未跟踪 `AGENTS.md`、`GOAL.md` 保持原样。
- 计划：`docs/plans/PLAN-20261115-009-model-unknown-review-fixes.md`。

## 完成情况

五项 Review 均已处理，公开示例布局与业务交互保持预期。

| 问题 | 修复及代码依据 | 验证 |
| --- | --- | --- |
| 不支持的 HTML 内容属性 | `packages/core/src/actions/button/types.ts:7` 排除 dangerouslySetInnerHTML | `tests/consumer/types.tsx:13` 在真实安装包上检查拒绝该属性；合法内容继续通过 SSR/hydration |
| 嵌套主题重置密度 | `packages/core/src/theme/theme.css:2` 不再写入 md 圆角、高度、内边距和 gap 默认值；`packages/core/src/theme/theme.css:64` 说明由组件 fallback 提供默认值 | `tests/browser/visual-regressions.spec.ts:8` 检查 compact、dark/light 嵌套、comfortable、soft、自定义尺寸；配色仍正确变化 |
| 漏检组件级循环 | `scripts/architecture.mjs:95` 保留文件图，随后按实际 owner 边验证组件图 | `tests/tooling/architecture.test.mjs:55`、`:65` 拒绝二/三组件混合 TS/CSS 环；`:73` 允许 DAG；`:81` 保留文件自环检测 |
| RTL 加载偏移 | `packages/core/src/actions/button/style.css:111` 使用 top/left 与 translate 配对定位 | `tests/browser/visual-regressions.spec.ts:26` 检查 LTR、显式及继承 RTL 的水平/垂直居中与忙碌语义 |
| false 图标残留间距 | `packages/core/src/actions/button/Button.tsx:10` 排除 nullish、boolean、空字符串 | `tests/browser/visual-regressions.spec.ts:38` 检查相同宽度与文字居中，数字 0 和 SVG 不被误删 |

## 截图和交互

截图位于忽略目录 `.artifacts/visual-review/`，由真实安装的 block-ui 包渲染；不提交构建和截图产物。

- `button-desktop.png`、`input-desktop.png`：1280×900，控件高度 40px，默认圆角 8px，实例圆角 14px；按钮计数、非法邮箱阻止提交与合法提交状态正常。
- `button-mobile.png`、`input-mobile.png`：390×844、模拟触屏，控件高度 44px；无横向溢出，提交反馈自然换行。不是实体手机测试。
- `edge-cases.png` / `edge-cases-fixed.png`：修复前后对照。嵌套 dark 下高度/圆角由错误的 40px/8px 恢复为 32px/4px；RTL 加载中心偏移从 -16px 变为 0；false 图标按钮从 74px 恢复为 66px，文字中心偏移从 4px 变为 0。
- `component-fixture.png` 是测试夹具截图，不作为公开示例的页面设计标准。
- file:// 断网打开按钮与表单均可点击、填写和提交；补充检查无页面错误、console error 或请求失败。

## 验证结果与循环复审

1. 修改前：补充视觉对照复现三项布局错误；新工具测试中两项组件环测试失败；真实消费类型测试出现 unused @ts-expect-error，确认原类型错误接受 HTML 属性。
2. 修改后：`pnpm check` 通过类型、源码架构、92 项设计目录一致性、8 项工具测试和构建；`pnpm verify:consumer` 通过真实 tgz 安装、消费类型、SSR、导出及独立依赖闭包验证。
3. `pnpm exec playwright test --config=.artifacts/visual-review/playwright.config.ts`：13 项 Chrome 测试全部通过。临时配置仅复用已经运行的 4173 服务并指向原测试目录，正式配置未改动。
4. 重拍修复后对照和公开示例，读取实际尺寸并人工查看截图；桌面、模拟触屏与离线交互正常。`git diff --check` 通过。
5. 最后重新审查五项问题的完整修改、相关状态/ref/内容语义、主题继承与无主题 fallback、组件图/文件图边界及新增测试；未发现待修复的逻辑问题，该轮未再修改实现。

完整单入口 JS+CSS gzip（React peer 外置、level 9）：Button 1,727 bytes，Input 1,103 bytes，组合 2,276 bytes；均在既定预算内。README 已同步最新测试数量和体积。

## 偏差与遗留

无实质计划偏差；追加空字符串图标、自定义 gap 等相邻边界验证。本次范围内无未解决事项，未新增长期问题条目。验证环境为本机 Chrome/React 19.3.1；未声明跨浏览器或实体移动设备均已通过。不在此轮扩展组件、重做页面设计或实现 Markdown runtime。
