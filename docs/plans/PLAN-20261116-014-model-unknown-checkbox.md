# Checkbox 原生复选与半选计划（v0.0.19）

- 创建时间：2026-11-16 06:30（Asia/Shanghai）；模型：Codex，基于GPT-6，完整模型ID未提供。
- 来源：WORKTREE，基准完整提交 `3726a222e7e159db045bca20c7a205d92d93ed24`；C020 Checkbox五文件、导出/版本、四组例子、真实消费/测试与文档。交接将Checkbox误写为C018，实际C018为NumberInput；本次只纠正说明，不改92目录。保留用户AGENTS.md/GOAL.md、Markdown备忘录/TODO。

## 目标与边界

六场景：原生订阅表单、受控设置、列表全选/半选、必填/禁用/fieldset、原生ref与外部form、尺寸/主题/RTL/触屏。独立原生input type=checkbox+嵌套label，必填非空label字符串；ref/id/name/value/aria/事件指input，className/style指label外框，inputStyle按需覆盖原生控件。checked/defaultChecked互斥，可编辑受控checked要求onChange，disabled=true可省；不接受无效的checkbox readOnly或value/defaultValue编辑模型。value可选字符串，缺省保留原生on。

indeterminate是独立由prop拥有的DOM布尔属性，不另造checked第三值；每次布局同步，原生change后恢复当前prop，再让宿主新render更新。reset仅按原生算法恢复checked，保留indeterminate；无额外reset监听/值状态。SSR保留原生checked/标签，半选DOM属性在水合布局同步，不伪造HTML属性。原生appearance/accent-color保留浏览器勾选/半选与高对比绘制；tone默认primary、controlSize为16/20/24px，labelPosition=end/start默认end。三局部变量accent/label/focus，style/inputStyle优先；触屏label至少44px，长文可换行。无CheckboxGroup/树/全选数据管理、动画或新运行时依赖。

## 步骤与验收

1. 先复核六场景、原生半选/激活/取消/reset算法、根/输入边界和API。
2. 实现五文件与v0.0.19出口；DOM同步只使用私有组件逻辑，不为单例抽共享L1。
3. 四组独立公开API代码/UI：订阅表单、受控通知、列表全选/半选、状态/主题；宽屏左代码右UI，窄屏上下，离线可运行。
4. 类型正反例/非空label SSR边界、真实版本/导出/3KiB预算；浏览器测试label/Space/Tab/ref/原生表单/必填/外部form/reset取消、受控回调、半选真实属性与AX/点击后prop恢复及宿主更新、disabled/fieldset、尺寸/样式/RTL/长文/forced-colors与真实触屏、四组宽窄屏和离线。完整回归。
5. review/修复/复审直到最后一轮无待修复逻辑问题且门槛通过；保存OUTCOME/索引，独立中文提交v0.0.19，后续feature继续+1。

## 风险、依据与自查

不以CSS横线冒充半选，原生indeterminate与checked互相独立；已按[HTML input标准](https://html.spec.whatwg.org/multipage/input.html#dom-input-indeterminate)复核reset不重置该属性、激活先清除半选、取消回滚。label限定字符串避免嵌套交互内容，原生aria命名可覆盖但默认名称来自可见label。不提供readOnly因为checkbox不会遵循它。原生绘制随平台不同，测试DOM/语义/尺寸/accent而不固定截图勾形；SSR阶段DOM半选属性不可序列化，水合布局同步。两轮设计自查覆盖状态单一来源、fieldset/事件/重置、ref/类型、样式优先、辅助语义，未决范围无。回滚仅本feature/版本/接线，保留用户及既有组件改动。
