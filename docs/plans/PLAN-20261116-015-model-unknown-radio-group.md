# RadioGroup 原生单选与动态选项计划（v0.0.20）

- 创建时间：2026-11-16 10:03（Asia/Shanghai）；模型：Codex，基于GPT-6，完整模型ID未提供。
- 来源：WORKTREE，基准完整提交 `638bc1d9030be1cc2d02e38fd89e4779f33f5c0e`；C021五文件、出口/版本/消费、四组代码/UI、浏览器测试与文档；保留用户AGENTS.md/GOAL.md、Markdown备忘录/TODO。

## 目标与范围

原生fieldset/legend与同名radio、ref指fieldset、items为只读{key:string;label:string;disabled?}列表，非空组名/项名、唯一字符串key（空字符串可用）。value/defaultValue互斥，string|null（null清空）；可编辑受控value要求onValueChange，disabled可省；默认值仅初始化一次。原生required/disabled/form和字段组属性，onValueChange(key)只报告用户有效选择，不自动提交/联网。无自定义键盘状态机/万能选项引擎。

name省略时useId生成同名且独立的原生分组，显式name不得空白；同form/tree下不同逻辑组需要不同name。生成name也有原生FormData语义，业务表单应显式命名。form同时传字段组和radio，以支持外部表单。原生fieldset/legend负责组名，不重复ARIA角色。

非受控只维护一个选中key，避免重新挂载默认项抢走当前选择；移除选中项时不选其他项，保留该key直到新的选择/reset，相同key返回可恢复。每次布局将DOM defaultChecked保持为初始defaultValue，确保form.reset()后同步读取FormData即为原始默认值；所属root reset延后同步内部key且尊重React onReset取消，卸载清理计时/监听。受控DOM默认值跟随当前值，reset不改变宿主value。

orientation默认vertical，支持horizontal换行；gap=8（有限非负，0有效），variant=radio/cards默认radio，controlSize=16/20/24px。原生appearance/accent-color、局部gap/accent/fg/bg/border/radius/focus/selected-bg变量，style最后优先。卡片选中/焦点由原生:checked/:focus-visible派生，触屏标签至少44px。

## 步骤与完成标准

1. 六场景自查：报告导出表单、受控设置/清空、选项增删重排、必填/禁用/空列表、原生name/form/reset/ref、卡片/主题/方向/触屏；比较纯defaultChecked与单key受控DOM方案，选后者保证动态项稳定。
2. 实现五文件和0.0.19→0.0.20，无新增runtime依赖/共享L1。非法结构/重复key/非法name和受控契约明确TypeError。
3. 四组独立公开API例子：导出格式、受控发送、动态周期、卡片/状态/主题；宽屏左代码右UI，移动上下，离线可操作。
4. 类型正反例、SSR非法边界/原生markup、真实tgz版本/入口/3KiB预算；浏览器测试legend/标签/Tab/方向键跳过禁用/Space/ref、受控拒绝/清空、空键、默认项重挂载不抢选择、重排/移除/返回、原生FormData/required/外部form/同步reset与取消/受控reset/卸载清理、自动分组名隔离、gap/style/卡片/RTL/forced-colors/44px触屏和四组宽窄屏/离线；完整回归。
5. review/修复/复审至最后一轮无待修复逻辑问题、必要验证通过；生成OUTCOME/索引后独立v0.0.20中文提交，下一feature0.0.21。

## 风险与回滚

不能只用每项defaultChecked：移除/重挂默认项可夺走用户新选择；不能仅等reset任务改state：同步FormData会读到错误默认值。选中key和原生默认标志各有单一职责，布局同步默认标志，reset任务仅同步key且观察defaultPrevented。点击取消在原生事件默认已取消时不派发/更新选择；不承诺用change.preventDefault代替checked/value控制。监听/任务按root/form隔离、卸载清理，不迁移已稳定组件来抽象通用hook。已复核[WAI原生分组](https://www.w3.org/WAI/tutorials/forms/grouping/)及[HTML单选规则](https://html.spec.whatwg.org/multipage/input.html#radio-button-state-(type=radio))，两轮场景/默认值/事件/重置/SSR/样式自查无未决范围问题。回滚仅本feature/版本/接线，不动用户和既有组件。
