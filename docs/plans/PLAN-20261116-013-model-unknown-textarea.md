# Textarea 多行输入与自动高度计划（v0.0.18）

- 创建时间：2026-11-16 06:11（Asia/Shanghai）；模型：Codex，基于GPT-6，完整模型ID未提供。
- 来源：WORKTREE，基准完整提交 `84e41e9a88f60bc2b6ac10134d81caecf8da9118`；C017五个约定文件及私有自动高度hook、导出/消费/四组例子/验证/文档与版本0.0.18。保留用户GOAL.md/AGENTS.md、Markdown备忘录/TODO。

## 目标与边界

名称按目录为Textarea（不是TextArea）。原生textarea/ref，字符串value/defaultValue互斥、可编辑受控值需要onChange，readOnly/disabled可省；不复制值状态。保留换行/选区/IME、rows/cols/maxlength/minlength/required/form、原生事件与reset。沿用Input的outlined/filled/unstyled、controlSize/fullWidth/invalid与局部SurfaceVariables，但不依赖Input。

rows默认3，resize=vertical/none/both默认vertical。autosize默认false；启用时minRows默认跟随有效rows（默认3），maxRows默认8，上限低于下限提升到下限，非法行数回退。高度以同字体/换行/内容宽度的隐藏textarea测量，React只存尺寸；固定隐藏容器隔离页面布局和表单。读取原生当前值/placeholder，数字line-height直接用，normal用单/双行差。高度计算包括padding/border/box-sizing，上限滚动由原生overflow:auto负责。

活跃时监听ResizeObserver宽度、窗口resize、fonts.ready/loadingdone与所属root的reset（按textarea.form匹配），reset延后任务尊重preventDefault；每次React布局与原生输入重测，隐藏后显示可由观察器恢复。关闭/卸载清理节点/监听/观察器/定时器。style显式height或非none的resize优先，停用自动测量；其他style约束保持原生CSS优先。不包含富文本编辑器/字数限制代管/提交逻辑；无需虚构共享L1，hook私有且实际消费。接口见 `docs/design/textarea-20261116-api.md`。

## 实施与验收

1. 六场景复核：报告说明、受控草稿、原生表单/校验/重置、长内容自动增长、容器/字体变化与限制、外观/只读/禁用/局部样式；检查值/尺寸所有权、SSR与清理。
2. 实现独立组件/CSS/私有hook和出口，SSR原生rows预留minRows，不测浏览器或触碰原值。
3. 四组独立代码/UI：报告表单、受控草稿、自动高度、状态/外观/主题；桌面左代码右UI/移动上下，纯本地/离线。
4. 类型正反例、SSR原生布局断言、真实包版本/3KiB预算；浏览器验证字符串/选区/IME/原生表单/长度校验/reset、自动增长/收缩/封顶滚动、placeholder/normal行高/content-box、宽度/字体变化、外部表单与取消reset、无ResizeObserver回退、关闭/卸载资源清理、手动style优先、样式/RTL与四组宽窄屏/离线，完整回归。自动测试与手工预览串行。
5. review/修复循环至最终全范围无实现修改且必要检查通过；保存OUTCOME/索引后独立v0.0.18中文提交，下一Checkbox使用v0.0.19。

## 风险与回滚

测量探针无name/id、aria-hidden/不可Tab且在0尺寸固定裁切容器，不改变输入值/选区或页面滚动。尺寸由React样式拥有，避免cleanup覆盖新style或遗留高度。只观察宽度避免高度反馈循环；字体Promise/重置任务有active和清理防止卸载后更新。原生resize与自动高度通过显式style优先区分；form reset不派生onChange。必要门槛失败先修复，不放宽预算。回滚仅本feature/版本/接线，不改既有组件与用户文件。已自查上述边界及六场景，无未决范围问题。
