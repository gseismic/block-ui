# 独立组件示例分组与分栏结果

- 创建时间：2026-11-15 23:00（Asia/Shanghai）。
- 执行模型：Codex，环境说明基于 GPT-6，具体模型 ID 未知。
- 验证版本：WORKTREE，基准 `06b3f8c11e28e7c21ca4dd2a2cb2d72a5145528b`；最终版本以包含本结果的提交为准。
- 范围：`examples/basic/001-button.tsx`、`examples/basic/002-input.tsx`、示例索引与 README、`tests/browser/grouped-examples.spec.ts`、`tests/browser/offline-examples.spec.ts`、本阶段设计、计划/结果与计划索引。既有未跟踪 `AGENTS.md`、`GOAL.md` 的 SHA256 与任务前一致，不纳入提交。
- 计划：`docs/plans/PLAN-20261115-012-model-unknown-grouped-examples.md`；设计：`docs/design/examples-20261115-grouped-styles.md`。

## 完成情况

首页继续只提供链接，两个独立示例各自保留常用交互，并增加六个有说明的样式分组：

- Button：外观、语义颜色、尺寸、交互状态、图标与宽度、主题与局部外观，入口 `examples/basic/001-button.tsx:70`。包含四种外观、五种语义颜色、三档尺寸、加载切换、浅深主题和局部覆盖；刷新与清零反馈在 `:60`，加载切换在 `:100`。
- Input：外观、尺寸、字段状态、常见用途、局部外观、主题，入口 `examples/basic/002-input.tsx:74`。完整表单位于 `:55`，展示字段独立于表单，保留原生校验、FormData 与 reset；错误提示关联见 `:103`。
- 两页 CSS 分别位于 `examples/basic/001-button.tsx:13`、`examples/basic/002-input.tsx:15`，宽屏两栏，760px 以下单栏；返回链接分别在 `:53`、`:45`，兼容在线与同目录离线索引。

仍为两个独立 TSX 入口，互不导入，只使用 React 与本库公开组件/CSS。没有增加运行时依赖或修改组件实现；少量页面 CSS 在各例中保留以保证独立复制。

## 验证与自查

- `pnpm check`：严格类型、架构、设计/文档链接、12 项工具测试和构建通过。
- `pnpm verify:consumer`：真实 tgz 外部安装、所有消费/示例类型、SSR、导出隔离、在线与离线构建通过；Button 1,727 bytes、Input 1,103 bytes、组合 2,276 bytes（完整 JS+CSS gzip），未增加库体积。
- `pnpm exec playwright test --config=.artifacts/playwright-demo-home.config.ts`：19 项全部通过。新增四项分组回归覆盖双栏/单栏及无溢出、目录返回、加载阻止/恢复、浅深主题、原生校验/reset、FormData 隔离与局部覆盖。原有组件、首页和两个断网 HTML 测试全部保留，离线测试新增返回目录检查。
- 当前 64793 服务直接读取重建资源，无需重启。默认 4173 有用户服务，临时忽略配置沿用相同测试/Chrome 配置，只覆盖 baseURL 和停用额外 webServer，不修改正式测试配置或用户进程。
- 已查看两个页面 1280×900 与 390×844 全页截图，无破版；模拟触屏环境检查两个页面的按钮、输入框和返回链接，最小高度 44px。截图位于 `.artifacts/button-grouped-desktop.png`、`.artifacts/button-grouped-mobile.png`、`.artifacts/input-grouped-desktop.png`、`.artifacts/input-grouped-mobile.png`，均为忽略的本地产物。
- 自查确认主表单与样式字段隔离、原有 accessible name 与唯一 status 保留、局部外观与主题范围正确、独立运行前置检查保留；`git diff --check` 通过。

无实质计划偏差，无本次任务结束后仍需跟踪的遗留问题。首页没有铺开全部样式，也没有为尚未实现的组件新增占位链接；继续按用户确认的目录职责使用。
