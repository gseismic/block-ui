# Tag 选择与移除计划（v0.0.17）

- 创建时间：2026-11-16 05:30（Asia/Shanghai）；模型：Codex，基于GPT-6，完整模型ID未提供。
- 来源：WORKTREE，基准完整提交 `ccaf7814d4786e9427622daa703a44738ff4ca11`；C015五文件/导出、消费/SSR/类型、四组独立例子/浏览器/文档及版本0.0.17。保留用户GOAL.md/AGENTS.md、Markdown备忘录和TODO。

## 目标与边界

span框架/ref、children非交互ReactNode，默认静态；onClick时内容为原生button，selected由宿主控制且映射aria-pressed。removable为显式能力，onRemove(itemKey,event)回传可选string/number key，0与字符串0区别保留；关闭按钮与内容按钮同级，均type=button，不嵌套交互。删除click停止冒泡并尊重捕获阶段preventDefault，disabled原生禁用两按钮。可编辑selected或可移除时需要对应回调；disabled允许无回调展示。

关闭名称默认通过useId与真实内容引用组合“移除+标签”，支持富文本/0；removeLabel可显式覆盖。空内容省略。tone五色、soft/solid/outline、sm/md/lg，fg/bg/border/radius实例变量隔离；无Badge/Button/Icon运行时依赖。默认没有选择或删除内部状态，宿主管理数据与删除后的焦点。不包含标签输入器、多选组键盘协议或路由。接口见 `docs/design/tag-20261116-api.md`。

## 实施与验收

1. 六场景复核：静态分类、可选筛选、移除条件、两能力组合、禁用/表单、RTL/主题/窄区；明确两个按钮与命名/焦点所有权。
2. 实现五文件和独立CSS；原生Tab/Enter/Space，粗指针按钮至少44px，根静态标签不强加命中尺寸。
3. 四组独立TSX：移除已选条件并聚焦稳定宿主按钮、受控筛选、选择+移除/禁用、外观/尺寸/主题；桌面代码左UI右/移动上下，纯本地状态/离线。
4. 类型正反例、SSR缺回调边界、真实包版本/闭包3KiB；浏览器验证itemKey=0/字符串0/undefined、富文本自动名称、选择与删除隔离/取消/禁用、原生表单/Tab/键盘/ref、尺寸/焦点可见/长词/RTL/主题、四组宽窄屏与真实触屏/离线；完整回归，自动和手工预览串行。
5. review/修复/复审，最终无实现修改且必要检查通过，生成OUTCOME/索引后独立v0.0.17提交，下一TextArea使用v0.0.18。

## 风险与回滚

React key不会进入props，必须显式itemKey；关闭不能触发选择或祖先click。不能从ReactNode字符串猜按钮名称，通过DOM引用真实文本。useId无条件调用，避免内容/能力切换破坏Hooks或SSR。样式只作用bu-tag，保留语义颜色/实例隔离；两个原生按钮避免button内嵌button，children不放交互控件。宿主删除数据后决定焦点去向，例子实际演示。回滚仅本feature/版本/接线，不动已有组件或用户文件。已完成实施前自查，无未决范围问题。

## 完成记录（2026-11-16 05:49）

完成v0.0.17，无实质范围偏差。组合能力组回调文案明确为“已请求移除”，第一组实际删除数据/恢复焦点。最后全范围复审无后续实现修改，131浏览器/15工具/29 SSR与真实安装/预算通过，详见[结果](PLAN-20261116-012-model-unknown-tag-OUTCOME.md)。
