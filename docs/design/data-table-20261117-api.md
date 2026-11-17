# DataTable API

- 创建：2026-11-17 06:50（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 分析范围：WORKTREE；基准提交 `9197fd32e5ade8222f6785f63cff0778a517d41e`，0.0.53，50/92 组件。已全文读取 GOAL.md。

`DataTable` 的常规 React 接口见下文。同一份数据用于表格和卡片时，可通过 `block-ui/data-table/protocol` 校验行、列和值。[共享数据协议](data-table-20261118-data-protocol.md)

## 场景与取舍

高频任务：重排报告、勾选一行、本页全选、翻页保留选择；低频任务：禁用行、远端加载与多列排序。继承 Table 的 rows/columns/getKey；列可选 sortable/sortLabel。sort/defaultSort 配合 onSortChange 表达排序，不改变 rows；sortMode 仅 manual。首列用原生 Checkbox，表头使用 Button，不改成 ARIA grid。相比内置排序引擎，此方案不猜复杂字段的业务顺序，避免与服务端排序分歧。

selectionMode 为 none/single/multiple，selectedKeys/defaultSelectedKeys 互斥；受控选择和排序需要对应回调或 disabled。selectionScope 默认 preserve，页头只增删本页可选 key；page 模式在用户选择时替换为本页有效 key，不因外部 rows 变化发回调。isRowSelectable 不可选行不参与全选；getRowLabel 提供业务名称，默认显示稳定 key。列保留 renderCell，内部保留键 __bu_selection__ 不允许被业务列占用。

加载保留已有行并 aria-busy，空体按 loading/error/idle 说明；不代替持续业务错误区域。aria-sort 在主排序列声明，次级排序保留到数组和宿主。排序点击 asc→desc→未排序，multiSort=true 时保留其他列顺序。所有状态只在用户操作时变化。

## 视觉与复核

沿用 Table 的 density、原生表头、局部横向滚动和部位样式；选中行使用主题浅底，Checkbox 保持触摸高度。051 例子两组，宽屏源码/UI 两栏，窄屏上下；不增加设备框。复核通过：稳定身份、受控拒绝、跨页隐藏选择、半选与零行语义相容；无业务副作用、新 peer 或向上依赖。公共 API 新增可选配置保持兼容。
