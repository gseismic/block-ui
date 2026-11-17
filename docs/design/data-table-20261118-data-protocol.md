# DataTable 数据协议与独立视图

- 创建于 2026-11-18 04:19（Asia/Shanghai），模型为 Codex，基于 GPT-6，完整模型 ID 未提供。
- 源码分析基准为 `990690e2cdd3b64aea8404c2f7ae7f2f117865f4`，开始时工作区干净。实施见[计划](../plans/PLAN-20261118-003-model-unknown-data-table-views.md)。

## 场景与取舍

业务方提供报告集合。用户可以用原生表格逐列比较，也可以用卡片逐条阅读。切换视图时，报告的行标识、顺序、字段和值保持一致，数据提供方只需要知道一份契约。React 宿主显式选择要导入的视图，可以在一页并用两款。

现有 `DataTable` 通过 `rows` 和 `columns` 消费数据，列还接受 React 标题、自定义绘制和表头 DOM 属性。把完整 Props 当作协议会要求所有视图理解表格专属的接口。把数据契约缩到行、列和标题，就可以直接展开给现有 `DataTable`，也便于用另一套 DOM 实现卡片。[现有列类型](../../packages/core/src/data/table/types.ts#L4) · [表格实现](../../packages/core/src/data/data-table/DataTable.tsx#L10)

## 协议

`block-ui/data-table/protocol` 导出 `DataTableData` 和 `parseDataTableData(unknown)`。数据由以下字段组成。

| 字段 | 约束与语义 |
| --- | --- |
| `caption` | 可选字符串。表格显示为表标题，卡片显示为集合标题。 |
| `columns` | 至少一列，按声明顺序显示。每列包含唯一的字符串 `key`、非空文本 `title` 和行内字段名 `field`。`__bu_selection__` 保留给现有表格的选择列。 |
| `rows` | 按传入顺序显示，可为空。每行有唯一的字符串 `key`，调用方在排序、筛选和切换视图时沿用同一个业务标识。 |
| 行内字段 | 字符串、有限数值、布尔值或 `null`。缺失字段和 `null` 显示为 `—`，空字符串、`0` 和 `false` 各自保留。需要十进制精度的金额可以使用字符串。 |

TypeScript 调用方可用 `DataTableData<业务行类型>` 检查列的 `field` 和行值。JSON 或其他未知输入先经过 `parseDataTableData`，由它验证类型、重复标识和保留键，返回只包含协议字段的数据对象。行字段按自有属性读取，未定义的字段按缺失处理。输入有误时抛出带字段位置的 `TypeError`，宿主决定如何呈现错误。

```tsx
import { parseDataTableData } from 'block-ui/data-table/protocol';
import { DataTable } from 'block-ui/data-table';
import 'block-ui/data-table/style.css';
import { DataTableCards } from 'block-ui/data-table/cards';
import 'block-ui/data-table/cards/style.css';

const data = parseDataTableData({
  caption: '报告任务',
  columns: [
    { key: 'report', title: '报告名称', field: 'name' },
    { key: 'records', title: '记录数', field: 'count' },
  ],
  rows: [{ key: 'monthly', name: '月度报告', count: 0 }],
});

const view = useCards ? <DataTableCards {...data} /> : <DataTable {...data} />;
```

同一种数据可以来自宿主状态、接口响应或保存的文档。筛选、分页和排序结果以新的 `rows` 表达。交互回调、选中状态、单元格绘制函数、密度和 CSS 由应用或具体视图提供。已有 React 调用的 `getKey`、`renderCell`、排序和选择接口继续由 `DataTable` 提供。

## 卡片视图与响应式示例

- 卡片使用有序的输入数据和原生列表语义，每条记录展示同一组字段和值。可用宽度允许时并排阅读，手机窄屏呈单列。长文本折行，空结果有可见说明。
- 示例使用同一份报告数据，提供表格与卡片切换以及宿主筛选。切换结果保留筛选条件和已显示记录。页面使用 PC、移动端与 PAD 的视口进行验证。
- [假设] 第一款替代视图选择卡片，重点是逐条查看报告和确认协议能跨 DOM 结构使用。卡片的分列、字重与间距由该视图自身决定。

## 发布与扩展

`block-ui/data-table/protocol` 是纯数据入口。`block-ui/data-table` 是原生表格视图，`block-ui/data-table/cards` 是卡片视图，两者各自声明 CSS 和构建期元数据。应用只使用一款时导入对应子路径和 CSS。宿主需要切换时才显式组合候选视图。

新增视图时，在并列源码目录用 `DataTableData` 声明输入，公开 `block-ui/data-table/<名称>` 和对应样式入口。使用 `C059-<名称>` 声明构建期元数据，并用同一组数据验证字段、空值、行列顺序和独立包体。新增视觉样式可独立增加自己的配置。

兼容扩展优先增加带默认值的可选数据字段。必填字段或已有含义发生变化时再定义新契约。视图自己的选项随视图入口演进。

## 实施前复核

标准表格已有标量单元格与缺失值约定，可直接复用。卡片按同一列顺序读取同一行字段，使用行和列的稳定标识。解析结果限制在可移植字段，保留调用方原对象，独立消费验证检查两个 JS/CSS 依赖闭包。由宿主持有筛选状态，可以切换视图而保留当前结果。
