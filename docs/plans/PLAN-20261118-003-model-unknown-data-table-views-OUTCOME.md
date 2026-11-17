# DataTable 数据协议与卡片视图实施结果

- 创建于 2026-11-18 04:31（Asia/Shanghai），实际执行模型为 Codex，基于 GPT-6，完整模型 ID 未提供。
- 验证范围为 WORKTREE，基准提交 `990690e2cdd3b64aea8404c2f7ae7f2f117865f4`。本次变更包括协议和卡片源码、包导出、示例与验证脚本、测试和文档。交付由包含本文件的提交固定。

## 交付

`block-ui/data-table/protocol` 提供 `DataTableData` 和 `parseDataTableData`。默认 `DataTable` 和新增 `DataTableCards` 直接接收同一份协议数据。卡片使用独立 JS 和 CSS，按传入顺序逐条阅读字段。筛选由示例宿主持有，切换视图保留当前结果。包版本从 0.0.71 升至 0.0.72。[设计](../design/data-table-20261118-data-protocol.md) · [协议源码](../../packages/core/src/internal/utils/data-table-data.ts) · [示例源码](../../examples/basic/070-data-table-views.tsx)

首个实例按用户补充选择 DataTable，以现有原生表格和卡片作为两种绘制。接入示例目录时修正了首页测试原有的链接数常量，改为按同一个示例源目录计数。旧基准的目录含 69 条链接，原测试预期 58 条。[首页测试](../../tests/browser/demo-home.spec.ts)

## 验证

- `pnpm check` 通过，含源码类型、架构、设计、38 项工具测试和 ESM/CSS 构建。
- `pnpm verify:consumer` 通过。真实安装 0.0.72，编译严格 TypeScript 消费示例并执行 SSR。两视图都保留标题、列顺序、`0`、`false`、空字符串及缺失值。解析层拒绝 10 项非法输入，并保留源数据内容。
- 独立打包使用 esbuild 报告核对输入。卡片 JS 485 字节、CSS 448 字节，两者 gzip 合计 933 字节。默认表格完整 JS/CSS gzip 5,923 字节。协议解析 JS gzip 920 字节，产物由纯数据逻辑构成。上述视图数字按项目规则外置 React peer。
- 70 项 Chrome 150 浏览器检查通过，含新示例 5 项、原表格排序与选择、组合页、目录和离线示例。新示例覆盖 PC 1280×900、手机 390×844、PAD 820×1180 与 1180×820，触屏使用 Chrome 模拟。离线文件通过 `file://` 在断网条件下切换视图。

PC、手机和 PAD 的结论基于上述 Chrome 视口与触屏模拟。真实设备及其他浏览器的表现仍待验证。完整的排序与选中交互沿用表格视图对应接口，卡片是本次的阅读视图。
