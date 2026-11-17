# 日期选择 API 与交互

- 创建：2026-11-17 11:50（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 分析：WORKTREE，接续本地提交 `07b50ede580753e57651df18e46ce2c6e05ba4e8`；范围 C028/C029，详见计划017。这里是实施契约，不是既有 DateInput 行为的修改。

## 场景、数据与边界

高频：填写报告日期、选择筛选区间、原生表单提交。进阶：禁用业务日期、键盘跨月、受控拒绝、重置/草稿错误。采用 Input+Popover+Button，而非将原生 DateInput 的浏览器 UI 包装为自定义日历；原生日期输入仍是较轻的独立选择。

- DatePicker：label、locale 必填；value/defaultValue 为 LocalDate|null，与 onValueChange 遵守现有受控约定，readOnly/disabled 可免回调。ref 指向可输入文本框，name/form 提交隐藏的 ISO 确认值；显示值以 locale 或 displayFormat="iso" 绘制。可传 min/max、disabledDates（日期数组或谓词）、referenceDate、weekStartsOn（0–6）、showWeekNumbers、controlSize、placement 和实例样式。referenceDate 省略时为宿主本地当天；需要 SSR 一致时显式固定。
- 日历只渲染显示月份，活动日为唯一 tab stop，已选日期单独标记 aria-selected；方向键按日/周移动，Home/End 按周，PageUp/Down 按月，Shift+Page 按年，月末夹至合法天。超出 0001–9999 不越界。禁用日可被键盘查看但不激活。打开定位到确认日期或参考日期，选择后关闭回原触发器。
- 输入可先保存非法/不完整草稿；失焦或 Enter 时校验 ISO 或当前 locale 格式。空白确认 null，非法输入保留草稿、标记错误并阻止原生提交，onInvalidDraft 可观察；不静默裁剪至 min/max。confirmed value 只在有效且宿主接受时改变。disabled/readOnly 不接受日历选择。
- DateRangePicker：label、locale，value/defaultValue 为 {start,end}，两端可 null；onValueChange 报告每次端点选择，onCommit 仅在用户产生两端完整且 start<=end 的候选时触发，表示提交意图，不承诺受控宿主已经接受。startLabel/endLabel/separator/layout、min/max/disabledDates、nameStart/nameEnd、required、disabled/readOnly、referenceDate 允许渐进配置。开始晚于现有结束时把结束置 null；结束选择由 start 约束。无端点则不伪造值；不会因为 props 更新自动 onCommit。
- 两者 reset 只恢复非受控值；取消 reset 不改值。范围 reset 由范围组件协调，避免两个子控件产生重复业务事件。

## 界面、状态和复核

[假设] 沿用现有 field tokens、44px 日历命中区；窄屏范围上下排列，宽屏并排；日历不能撑破 390px。字段标签、输入格式说明、错误与日历标题明确关联。空值、非法草稿、不可选日期、禁用、只读、长标签和范围未完成均有表达。

键盘和 grid 语义参照 [W3C 日期选择示例](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/)；本组件复用非模态 Popover，未采用示例中的模态 Tab 锁。showWeekNumbers 使用该行周四所属的 ISO 周数（周四超出支持年份时使用该行有效日期），不随周首变化产生重复行号；日历固定 Gregorian、数字固定 latn，避免显示日历与业务日期不一致。

复核：没有输入草稿冒充提交值、没有地区显示写回为非标准值、没有自动补齐范围、没有对受控状态推断成功。纯计算位于 L0，组件交互位于各自入口，普通 Button 导入闭包不增加日期工具。
