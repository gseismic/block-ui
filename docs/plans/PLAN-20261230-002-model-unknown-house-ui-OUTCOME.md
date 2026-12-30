# 首批组件视觉优化结果

完成于 2026-12-30 08:02（Asia/Shanghai）。Codex，基于 GPT-6，完整模型 ID 未提供。WORKTREE 基准 `14f4a9739ceb94487a200a89c1f8eb316b76940c`。本次代码和文档由包含本文的提交固定，未提交的用户 `GOAL.md` 修改单独保留。[计划](PLAN-20261230-002-model-unknown-house-ui.md) · [设计](../design/house-ui-20261230-overview.md)

## 完成情况

v0.0.81 按计划完成。用户选择保留操作方式，由执行者确定首批组件。新版[相册样式](../../packages/core/src/data/data-table-gallery/style.css#L18)区分图文边界，房源的[图片角标和名称总价](../../examples/basic/shared/HouseComparison.tsx#L336)、[条件与权重分组](../../examples/basic/shared/HouseComparison.tsx#L45)及[排名分项](../../examples/basic/shared/HouseComparison.tsx#L109)使用独立样式。勾选后整项高亮，评分说明可展开。没有改变评分、选择、回传或组件接口。

涉及 `examples/basic/shared/house-comparison.css`、上述相册 CSS 和房源 TSX、`tests/browser/house-comparison.spec.ts`、`packages/core/package.json`、两份 README、计划、结果、设计、索引和界面确认条目。本次未推送或发布。

## 验证和剩余边界

- `pnpm check` 通过，含 46 项单元与工具测试、类型、架构、设计和构建。`pnpm verify:consumer` 通过，DataTableGallery gzip 为 2401 字节，预算 4700 字节。
- 相关 Chrome 测试 21 项通过，含图文三布局、收藏及错误图片、键盘高亮与稳定布局、筛选和权重、三端切换、独立嵌入、离线回传。复核 PC、手机、PAD 截图，检查 255 至 990px 的 22 个容器宽度，未见图文卡片或排名横向溢出。
- 初次临时截图脚本引用了两份 React，修正脚本的模块解析后可正常截图。另通过用户正在使用的 4174 服务核实真实打包页面。未修改服务端口。
- 未跑全仓浏览器或实体设备。视觉仍待用户实际查看，已追加[界面确认条目 TD-20261117-0317-001](../todos/TD-20261117-0317-001-interface-confirmation.md)。本次无待修复的已确认缺陷。
