# 通用场景组件 API

创建：2026-11-17（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。实现依据：C067–C070 及传统 React 映射；实施计划见 [013](../plans/PLAN-20261117-013-model-unknown-page-compositions.md)。

## 使用任务与边界

高频任务依次为搜索/移除条件、阅读并翻页、打开只读详情、编辑保存；进阶任务为跨页选择、刷新保留旧结果、复杂详情节和保存确认。业务值均由调用者管理；组件不请求数据、推断筛选规则、排序 rows、分页切片或执行持久化。每个组件单独导入自己的 JS 和 CSS，不需要 Provider 或全库入口。

- FilterBar：`query`、`onQueryChange`、`onSearch` 为基础路径，`activeFilters` 默认空。`query` 可以只是输入草稿，宿主须把仍生效的名称搜索等条件放入 `activeFilters`，以便展示、移除和清空；清空草稿不会自动撤销已应用查询。`onRemoveFilter(key,event)`、`onClear(event)` 提供时才显示相关操作。`searchLabel` 提供固定输入名称，`label` 命名整个区域，`filters`、`actions` 接受独立控件；loading 只表示搜索忙碌，disabled 禁用内建操作，宿主插槽的状态由宿主决定。同步或异步删除都等节点实际移除后再接续焦点，中间 loading/其他渲染不消费记录；用户或宿主主动转移/释放焦点会取消该记录，原生 onBlurCapture 仍透传。
- DataListPanel：`title/rows/columns/page/pageSize/total/onPageChange`；`disabled` 时允许省略分页回调。rows 是当前页；sort/defaultSort、selectedKeys/defaultSelectedKeys 及事件直接交给唯一 DataTable 实例，跨页默认 preserve。初次 loading/error 由表格状态或 ErrorState 展示；isRefreshing 保留已存在行、禁用内建表格/分页操作并显示状态。空结果保留标题、筛选、动作和 Pagination，包括越界恢复。`tableProps`、`paginationProps` 只接收展示及原生属性，不覆盖业务状态或事件。
- DetailPanel：`title` 与 `sections:[{key,title,items}]`；`renderSection(section,index)` 提供时替换节正文，包括返回 null 的情况。空节默认 show，可显式 hide；自定义 renderer 的节不按 items 为空隐藏。`columns` 控制节网格，`labelPlacement` 控制字段，`sectionVariant` 控制 Card。loading/error 替换正文，actions 保持宿主传入的真实操作，组件不制造默认编辑动作。
- EditFormPanel：`title`、字段 `children`、`onValuesSubmit(FormData,event)`；也可用 `formProps.onSubmit` 或原生 action。`formRef` 指向真正 form，根 ref 指向 section。错误摘要/summaryRef 显式透传，组件不自动抢焦点。取消按钮仅在有 onCancel 时显示，submitting 禁止再次提交及内建取消，不自动禁用字段而丢失 FormData。`formProps.onSubmit` 的 preventDefault 优先；submitButtonProps 可设置 name/value/formAction 等原生来源信息，不能覆盖内建 type/loading/disabled。内容宽度默认 640px，粘性操作默认关闭。

## 一致性与扩展

根部透传原生 section 属性与 ref；标题由 PageHeader 生成，根区域有独立关联名称。DOM 属性 className/style、各组件 `partClassNames/partStyles` 与公开实例 CSS 变量负责外观，区域主题继续继承。键使用非空唯一字符串；不把缺失值静默变成业务零或把无效页码悄悄改成第一页。组件不自行派发未由用户操作触发的排序、选择、翻页或保存事件。

四个公开边界均针对二次开发者，复用原组件的稳定类型，不暴露内部 hooks。特殊筛选、详情内容与表单字段使用 ReactNode/render prop 渐进扩展；不增加新的字段描述语言。当前验证环境沿用项目已固定的 React/TypeScript/Chrome，界面最终确认与完整平台矩阵另行维护。
