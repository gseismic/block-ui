# 通用场景四组件与本地报告流程：实施结果

- 完成：2026-11-17 08:26（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 基线：`4d9dd326d58d6946339ff9918dd47e325e3ebf0b`；本次实现及记录属于包含本文件的功能提交。计划：[013](PLAN-20261117-013-model-unknown-page-compositions.md)；接口：[API](../design/page-compositions-20261117-api.md)。
- 范围全部完成：C067–C070、059–062 独立示例和 063 综合流程。版本按四个 feature 累加 **v0.0.61 → v0.0.65**；当前 **62/92 组件、217 组例子**，63 个独立 TSX 页面。完整目录仍余 30 件及 Markdown runtime，不属于本次四组件交付范围。

## 实际行为与交付

| 组件 | 实现与边界 | 独立示例 |
| --- | --- | --- |
| FilterBar（0.0.62） | 受控查询、生效条件及宿主插槽；删除、清空只报告意图。删除后接续相邻标签或搜索焦点，尊重宿主主动定位 | [059](../../examples/basic/059-filter-bar.tsx)，两组 |
| DataListPanel（0.0.63） | 业务泛型、当前页数据、唯一 DataTable 状态；跨页选择、加载/错误替换、刷新保留行、越界页恢复。独立表格滚动区名称避免与外层区域混淆 | [060](../../examples/basic/060-data-list-panel.tsx)，两组 |
| DetailPanel（0.0.64） | 稳定分区、DescriptionList 零值、明确空节策略、响应式列和自定义正文；错误/载入替换旧内容 | [061](../../examples/basic/061-detail-panel.tsx)，两组 |
| EditFormPanel（0.0.65） | 原生 FormData、提交按钮来源、取消默认提交、错误摘要与字段定位；保存期间防重复提交和内建取消，字段继续保留 | [062](../../examples/basic/062-edit-form-panel.tsx)，两组 |

四件都有独立 JS/types/CSS 导出、层级/预算元数据、部位样式和区域主题支持；无新运行时依赖、聚合入口或业务请求。根 ref 指向 section，EditFormPanel 另有 formRef，DataListPanel 的 tableProps.ref 指向原生 table。包版本是唯一版本声明，锁文件未记录本地核心包版本，无需人为加入另一份版本。

[063 本地报告流程](../../examples/basic/063-report-workflow.tsx) 独立串起搜索/状态筛选、空结果恢复、排序、分页、跨页选择、Drawer 详情、Dialog 编辑、ConfirmDialog 确认与 ToastRegion 反馈。取消编辑会恢复名称和状态，取消确认保留当前草稿；只有确认后更新本地数据。无后端、浏览器存储或 schema 引擎，刷新恢复初始状态。服务 `/report-workflow` 和同源离线 HTML 均已实际跑通。

## Review 与必要验证

- 自行 review 接口、原生语义、状态来源、类型约束、依赖图、CSS 与示例。修复了泛型 JSX key/Tag 联合类型接入、加载时受控回调校验、状态标题层级和取消编辑的状态草稿恢复。本轮没有修改原有基础组件实现。
- 首轮 10/11 浏览器通过，失败来自表格滚动区与列表区域同名导致严格定位不唯一；将默认滚动区名明确为“标题 + 表格区域”，重跑 11/11 通过。随后补齐真实包 hydration、页大小、宿主焦点和 formRef 集成，12/12 通过；交付核对再补齐移动与 PAD 两向触屏逐组操作和触屏目标检查，最终 **15/15 通过（21.4 秒）**。
- `pnpm check` 通过：严格 TypeScript、62 组件/270 模块/479 源码依赖，92 目录/92 API 映射/117 设计边一致，32 项工具测试及 ESM/types/CSS 构建。
- `pnpm verify:consumer` 通过：实际安装 **block-ui 0.0.65** tgz（122,751 bytes），全部新增入口的严格消费类型、18 项新增 SSR 断言及现有 SSR 边界通过；每组件完整闭包无无关组件、React 外置、无第三方运行时依赖，62 组件 JS/CSS 组合去重通过。
- `pnpm exec playwright test tests/browser/page-compositions.spec.ts` 最终 15 项通过。逐组实际操作四组件及综合例子，覆盖拒绝意图、相邻/宿主焦点、跨页选择、初载/刷新/重试、越界页恢复、零值/空节/特殊节、FormData 与 submitter、阻止原生提交、错误定位、重复提交、取消草稿与保存确认；真实 SSR hydration 无错误。
- 新增五页分别检查 PC 1280×900、移动 390×844、PAD 820×1180/1180×820，共 20 组基本布局：无全页横向溢出，代码/UI 按宽度左右或上下排列。综合流程在断网 file:// 下保存成功且无 HTTP 请求。另在 hasTouch/isMobile 的移动与 PAD 两向上下文中，逐组实际 tap 操作九组场景并检查至少 44×44px 的控件触屏目标；新示例原生下拉框/复选标签也提供对应目标。它们是本批基本适配检查，不等同真实设备或完整浏览器矩阵。

完整闭包 JS+CSS 分别压缩后 gzip 相加（bytes，React peer 排除）：

| 组件 | 实测 | 预算 |
| --- | --- | --- |
| FilterBar | 5,998 | 8,192 |
| DataListPanel | 11,933 | 24,576 |
| DetailPanel | 8,087 | 12,288 |
| EditFormPanel | 6,155 | 12,288 |

62 组件合并完整 JS+CSS gzip 为 **56,376 bytes**。本机证据：`.artifacts/page-compositions-20261117/{check,consumer,browser}.log` 与 `.artifacts/consumer-result.json`；这些是可再生忽略产物，不提交。运行环境为 Node 24.14.1、pnpm 12.3.4、React 19.3.1、TypeScript 5.9.3 和系统 Google Chrome。

## 完成核对与后续

计划中四组件、全部九组新场景、综合流程、独立导出、版本、必要 review/测试、结果与交接均已完成；TODO 条目记录本次授权和交付。没有阻断本次交付的已知缺陷。界面最终定稿、其他组件设备外框、完整跨浏览器/真实设备/辅助技术矩阵和 Markdown runtime 仍在既有 TODO，不把本次结果扩展为它们已完成。

预览命令仍为 `pnpm demo`，离线重建为 `pnpm examples:build`。本次不推送、不发布、不改项目目标；后续组件按实际下一步范围建立新计划。
