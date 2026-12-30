# 第二批基础组件视觉优化结果

完成于 2026-12-30 10:15（Asia/Shanghai）。Codex，基于 GPT-6，完整模型 ID 未提供。WORKTREE 基准 `b6de2e5cf27da34dfbb851d5ecb4a7972ff9f5f4`。本批代码和文档在提交前尚未固定，用户已有的 `GOAL.md` 修改单独保留。[计划](PLAN-20261230-003-model-unknown-basic-controls.md) · [设计](../design/basic-controls-20261230-overview.md)

## 交付

v0.0.82 保留原接口和操作路径。调整了[按钮选中与悬停](../../packages/core/src/actions/button/style.css#L100)、[输入框只读与焦点](../../packages/core/src/forms/input/style.css#L39)、[卡片布局和底部](../../packages/core/src/content/card/style.css#L21)。搜索框在 [SearchField.tsx](../../packages/core/src/forms/search-field/SearchField.tsx#L51) 添加装饰图标，使用[同格清空与窄栏换行](../../packages/core/src/forms/search-field/style.css#L21)，输入时搜索按钮保持原位。

`examples/basic/` 的 001-button、002-input、003-card、004-search-field 四个 TSX 继续独立运行，代码与交互预览分区，手机端收紧代码区高度，保留键盘滚动。同步 `packages/core/package.json`、根目录和示例 README、计划与待办记录。本次不推送或发布。

## 验证与计划调整

- `pnpm check` 通过类型、架构、设计、46 项工具和单元测试及构建。`pnpm verify:consumer` 通过真实包安装、导出、类型、SSR 和体积检查。Button、Input、Card、SearchField 的 JS 与 CSS 合计 gzip 分别为 1960、1204、1316、4036 字节。首轮复用 Input 的 MultiSelect 超预算 24 字节，精简默认样式后降至 8140 字节，预算仍为 8192 字节。
- 20 个相关测试文件共 158 项 Chrome 回归通过，覆盖组合表单、主题、焦点、离线示例和房源流程等。新增 `tests/browser/card.spec.ts` 的键盘、鼠标收藏及位置检查，`tests/browser/search-field.spec.ts` 的 360、200 和 140px 双向布局、文本空间与清空回焦检查。
- 验证调整仅涉及 `tests/browser/field-focus.spec.ts` 的操作步骤。Chrome 153 原生菜单展开时会接管方向键。先按 Escape 收起，再用真实方向键选择并断言焦点，独立连续 5 次通过。保留指针提交失焦检查，未修改分页产品代码。
- 通过 4174 实际服务检查 320、390、820、1280px 四档视口下的四个入口。页面无横向溢出，模拟触屏下可见输入框和按钮高度均至少 44px。复核桌面、手机、PAD 截图和收藏、清空后的实际显示。未扩跑全仓浏览器测试。

## 验收边界

浏览器模拟覆盖触屏和输入法组合事件，实体设备和操作系统中文输入法全过程尚未验收。用户视觉确认仍待进行。已更新 [TD-20261115-2154-001](../todos/TD-20261115-2154-001-composite-samples.md) 和 [TD-20261117-0317-001](../todos/TD-20261117-0317-001-interface-confirmation.md)，沿用进行中状态。本轮没有需新增记录的遗留缺陷。
