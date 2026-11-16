# 浮层基础 API

- 创建：2026-11-17 06:42（Asia/Shanghai）；模型：Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE，基准 `b54a164d9397fe0b60a9f62ae5750de383336670`；涉及新建 overlay 三组件和私有 L1。

## 使用场景与取舍

高频任务为展开筛选说明、在原页面编辑内容和读取操作说明；其次是受控确认、嵌套浮层和主题区域内使用。Popover 使用 `trigger={props => <button {...props}>筛选</button>}` 和 children；Dialog 使用 title/children/footer/open；Tooltip 使用 text 和 children render prop。触发器必须应用 ref 与关联属性，宿主附加事件时应调用原 handler。

比较手写 Portal/focus-scope、第三方浮层引擎与原生 top layer：选择原生 popover/manual 与 dialog/showModal，避免额外 peer 和复制主题。组件留在原 DOM，继承普通 CSS 和主题；不支持旧草案 portalContainer。需要 Popover API 与 dialog 的现代浏览器，SSR 始终先输出关闭面板，hydration 后按状态打开。[HTML Popover 规范](https://html.spec.whatwg.org/multipage/popover.html)、[HTML dialog 规范](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element)为原生行为依据。

## 状态和语义

- 公用 open/defaultOpen 互斥，受控 open 必须提供 onOpenChange；程序更新不伪造用户事件。关闭原因含 trigger、escape、outside、focus-out、close-button 等明确字符串。
- Popover 默认非模态 dialog，label 默认“更多内容”；列表消费者可通过 panelRole/labelledBy 更改语义。render prop 提供 ref、id、aria-controls、aria-expanded 和点击，content render prop 提供 close。默认不抢焦点，可选 initialFocusRef；Esc 和内部关闭回焦，外部点击/焦点移走不回抢。
- 定位使用 fixed，支持四方向及 start/end 对齐，翻转后沿视口避让；ResizeObserver、滚动、visualViewport 更新均在打开期间订阅。关闭/卸载清理。关闭仅由最上层处理。
- Dialog 的 title 必须非空，description 可选；初焦点可配置，否则浏览器选择首个可用控件。原生 modal 约束焦点和背景，滚动锁按文档计数并恢复原行内值。Esc、遮罩、关闭按钮均先请求宿主，受控状态未改变时保持打开；禁止 method=dialog 绕过受控关闭。ref 为 HTMLDialogElement。
- Tooltip 内容仅 string，无交互控件；焦点即时、hover 延迟，保留指针进入文本的路径，离开触发器和说明才关闭；Esc 后保持关闭直到新一次进入/聚焦。默认不在触屏点击时强制开启。原说明不能是唯一关键文本。[WAI-ARIA Tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/)为语义依据。

## 视觉与验收

沿用项目 surface/text/border/focus/radius tokens、触摸控件最小高度、宽屏两栏/窄屏单栏，不新增页面布局系统。Popover 暴露 panel/arrow，Dialog 暴露 panel/header/body/footer/overlay 部位；主体 CSS 变量每实例重置，普通 style 直达面板。浮层长内容局部滚动，模态正文与页脚分开。默认、关闭、受控拒绝、长内容和主题场景纳入实现及必要检查，界面仍待用户确认。

定稿前复核：不引入反向视觉依赖，Tooltip 只依赖 L1；不把原生 open 属性当作模态打开；不同时允许 defaultOpen/open；外部关闭不抢业务焦点；原 DOM 主题和嵌套模态可共同工作。后续新增可选能力保持兼容，不公开内部层栈。

## 复核修正（2026-11-17 07:17，Asia/Shanghai）

Codex（基于 GPT-6，完整模型 ID 未提供）；WORKTREE 基准 `955af24f52fa299d640c6b483c23249a295e31db`，本次修复版本 v0.0.58。公开 props 保持兼容，细化以下行为：

- Tooltip 的 blur 结合当前 hover 决定关闭，共享 focus-out 不覆盖仍有效的悬停。用文档捕获阶段记录 touch/键盘来源，触屏引起的 focus 不自动打开，后续键盘 focus 仍即时打开；显式 open/defaultOpen 不受影响。
- 一次外部指针操作中的 pointerdown/focusin 只报告 outside，受控拒绝后仍可重复请求；未启用 closeOnOutside 时仍报告 focus-out。指针释放/取消及键盘操作结束该次合并，后续独立 focus 不被吞掉。
- 定位后按实际触发器中心计算箭头横/纵偏移，随尺寸变化、RTL、翻转和视口避让更新；中心在面板之外时限制在边缘内，避免穿出圆角。
- 最上层禁止 Esc 时拦截原生 cancel，不关闭下方 Dialog。method=dialog 提交仅由 form 最近的 dialog 处理，宿主仍可拒绝 native 关闭。

方案复核：没有新增公开状态或事件包装，没有全局去重所有关闭请求；使用原有 L1 定位和关闭层，避免增加运行时依赖。具体复现与验证见本次计划及对应结果。

## 2026-11-17 07:26 收尾复核

同一次外部指针交互仅报告一次 outside，随后产生的 focus-out 在本交互结束前合并；后续键盘移焦仍独立处理。箭头按锚点中心相对于最终面板位置计算并限制在圆角边界内，随翻转、end 对齐和视口避让更新。Tooltip 的焦点离开不会覆盖仍有效的悬停；触屏 pointer 来源不会因随后 focus 强制开启，键盘重新聚焦恢复正常说明。Dialog 在冒泡阶段处理 method=dialog，尊重内部表单 preventDefault。上述边界由本批20项代表用例中的定向检查覆盖，未作实际辅助技术或完整平台认证。
