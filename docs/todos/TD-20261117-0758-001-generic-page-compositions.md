# TD-20261117-0758-001：通用场景四组件与综合流程示例

- 创建：2026-11-17 07:58（Asia/Shanghai）；模型：Codex，基于 GPT-6，环境未提供可核实的完整模型 ID，标识 model-unknown。
- 初始状态：待评估；优先级建议 P1。用户先询问下一步工作，随后要求交接；本条保存建议，不表示已经授权实施或确定最终 API。
- 来源：本轮下一步建议，以及既定组件规格 C067–C070。
- 建立代码版本：`dd77bbc333c5a77f429fc51b535519132f53937c`，v0.0.61、58/92组件。该提交固定所参考组件代码；本条、交接新增节和TODO索引为随后整理的 WORKTREE 文档，另有用户原有文档/未跟踪内容。

## 目标、价值与范围

将已有基础组件组合成可复用的列表、详情和编辑能力，验证跨层协作及独立按需导入。建议顺序为 FilterBar → DataListPanel → DetailPanel → EditFormPanel，加一份使用本地数据的综合流程示例，不引入业务后端或动态表单 schema 引擎。

| 组件 | 建议职责 | 当前直接依赖与规格依据 |
| --- | --- | --- |
| FilterBar | 搜索、生效筛选条件、移除与清空意图 | SearchField、Tag、Button；项目根相对 docs/design/component-system-20261115-detailed-design.md:338 |
| DataListPanel | 协调表格、排序/选择/分页及加载/空/错误区域 | PageHeader、DataTable、Pagination、EmptyState、ErrorState；同文件:339 |
| DetailPanel | 对象详情分区、特殊内容插槽及明确动作 | PageHeader、Card、DescriptionList、ErrorState；同文件:340 |
| EditFormPanel | 编辑容器、错误定位、保存与取消 | PageHeader、Form、Button；同文件:341 |

以上四件在建立版本尚未实现，直接视觉依赖均已在 packages/core/src 对应 component.meta.json 中声明并实现。完整规格见[设计目录](../design/component-system-20261115-detailed-design.md)。本条仅选择开发顺序；具体泛型、状态与部位接口仍须在实施计划/API复核时确定。

## 建议完成标准

- 四件各有独立 JS/CSS 子路径、元数据和真实任务例子；适配 PC、移动和 PAD，沿用项目既有宽屏代码/UI两栏、窄屏上下布局，设备外框推广继续单列。
- 综合示例串起搜索筛选 → 排序/分页/选择 → 详情 → 编辑 → 保存确认 → 结果通知；复用现有 Drawer/Dialog/ConfirmDialog/ToastRegion 等能力，业务请求与持久化由宿主决定。
- 代码 review、必要浏览器交互、真实 tgz 类型/SSR/依赖隔离和体积验证通过；只针对当前行为风险验证，界面仍待用户确认，不默认扩展到完整平台矩阵。
- 实施前保存计划并复核 API；完成后按项目规则保存结果和独立提交。当前尚无实施计划、代码变更、预留示例编号或版本增长。

## 与其他工作的关系

Markdown 最小接入是另一个 P1 方向，先核对实际读写器路径、live-markdown 精确版本、围栏/流式完成标记和写回事务接口，再决定 Button/Input/Card 最小接入。继续沿用 [TD-20261115-2154-002](TD-20261115-2154-002-markdown-integration.md)，不重复建单，也不依据同名网络库猜宿主接口。界面确认与扩展测试仍在原条目维护。

后续变更按带时间事件追加，状态由用户明确的开发范围和实际完成情况决定。
