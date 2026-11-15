# ButtonGroup：普通动作集合与布局

- 创建时间：2026-11-16 00:08（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE，基准 `ba8f8685285d3e97563718477dffbc8335428ca2`；主设计 C003/7.12 的普通 React API。

## 高频场景与接口

| 场景（定性排序） | 调用 |
| --- | --- |
| 页面报告操作 | label/actions，onAction(key,event) 交给宿主 |
| 一项异步执行 | pendingKey 只让匹配项 loading/disabled，其他状态保留 |
| 权限或当前不可操作 | action.disabled 与整体 disabled；整体禁用优先 |
| 紧凑布局 | orientation=horizontal/vertical，gap=8px，size 继承主题 |
| 连体动作 | attached=true，接缝合并，横纵及 RTL 首尾边角正确 |
| 原生表单 | action.type/form/name/value 和 callback event.preventDefault 保留 |

ButtonGroupProps 必需 label:string、actions:readonly ButtonGroupAction[]；onAction 可选以支持单纯原生 submit/reset，接原始 string/number 键及 MouseEvent<HTMLButtonElement>。pendingKey 可为空或 null，0/空串仍是合法键；数字键须有限，键在各自类型中唯一。React identity 加类型前缀，数字 0 与字符串 0 不冲突，不使用列表索引。

ButtonGroupAction 为 key、label:ReactNode 加普通 Button props，省略 children/onClick/loading/fullWidth/size；回调由组集中派发，尺寸由组统一，loading 由 pendingKey 管理。允许图形、variant/tone、disabled、原生表单属性与 style。明确 loadingLabel 时沿用 Button 的名称/宽度行为；默认忙碌保留文案。组件不执行字符串 action，不绑定 registry。

根固定 div role=group，label 映射 aria-label，ref 指 HTMLDivElement；不渲染 toolbar，不拦截方向键，不额外改变各按钮 Tab 顺序。onAction 可 preventDefault 取消原生 submit/reset，收到当前 button 事件；宿主原生 group 事件按正常冒泡工作。滚动组内按钮聚焦时以 nearest/instant 完整显示该项，不改变焦点目标；先调用宿主 onFocus，若 preventDefault 则跳过内部滚动。

松散模式默认 wrap=true，gap 为非负有限 px，0 有效，非法数值回退 8。连体模式固定不换行、gap=0，窄区局部滚动并可 Tab 到所有项；wrap 仅影响松散模式。连体换行会使视觉接缝与首尾边角含义不稳定，因此不支持连体多行。root style/className 用于布局，公开 --bu-button-group-gap/radius；每项仍可显式覆盖 ButtonStyle。

## 取舍与复核

| 方案 | 结论 |
| --- | --- |
| 一律 toolbar/方向键导航 | 不采用，普通按钮集合应保留原生 Tab，不能借布局冒充复合控件 |
| 内置请求/动作 registry | 不采用，原始键和事件已足够表达用户意图 |
| pendingKey 的 truthy 判断 | 不采用，会丢失 0/空串；逐项严格比较 |
| 连体自动换行 | 不采用，边角和接缝不明确；独立可滚动一行，松散组负责多行 |
| 覆盖 Button 私有样式或复制实现 | 不采用，使用公开半径变量与静态 CSS 引用，状态保持一致 |

实施前复核：短路径为 label/actions，复杂原生表单/状态/样式按需提供；状态只由宿主持有，不维护选择或 pending 副本。键、事件、disabled 优先级、布局与滚动边界已明确；默认无需 Provider。五组例子延续已确认的左代码右 UI、窄屏上下及现有 tokens，不建立新展示框架。
