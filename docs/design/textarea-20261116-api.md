# Textarea：原生值与可选自动高度

- 创建时间：2026-11-16 06:11（Asia/Shanghai）；模型：Codex，基于GPT-6，完整模型ID未提供。
- 来源：WORKTREE，基准完整提交 `84e41e9a88f60bc2b6ac10134d81caecf8da9118`；计划 `docs/plans/PLAN-20261116-013-model-unknown-textarea.md`，版本v0.0.18。

| 场景（定性高频优先） | 接口 |
| --- | --- |
| 报告说明 | 原生label/name/defaultValue、默认rows3 |
| 编辑受控草稿 | value/onChange或显式readOnly/disabled |
| 原生表单 | required/minLength/maxLength/form、submit/reset |
| 长内容编辑 | autosize/minRows/maxRows，不保存另一份值 |
| 容器/字体变化 | 同字体隐藏测量，宽度/字体完成时重测 |
| 状态与局部例外 | Input一致的外观/尺寸/invalid，style与resize |

TextareaProps基于TextareaHTMLAttributes<HTMLTextAreaElement>，value/defaultValue按Input的字符串联合类型互斥；可编辑受控值需要onChange，只读/禁用可省。ref指原生textarea，原生值/选择/IME/事件/长度限制/表单由浏览器和宿主拥有。rows正安全整数默认3；resize=vertical/none/both默认vertical。variant=outlined/filled/unstyled、controlSize、fullWidth默认true、invalid及SurfaceVariables<'textarea'>沿用现有表单词汇，无Input依赖。

autosize=false默认不创建探针/观察器/全局监听。启用时minRows默认有效rows，maxRows默认8，均需正安全整数，无效回退，上限小于下限时提升上限；SSR以有效minRows预留原生rows。内部hook仅组件需要，保留私有，不抽尚未复用的L1。同一textarea当前value或空值时placeholder用于测量，原值不修改；normal行高用单/双行差，其余用computed line-height，考虑内容宽度、padding、border与box-sizing，React只维护height。

隐藏探针位于0尺寸固定裁切容器，aria-hidden、tabIndex=-1、无name/id，不参与业务表单/页面布局。每次React布局/输入、ResizeObserver宽度变化、窗口resize、fonts.ready/loadingdone重测；原生所属root reset按textarea.form过滤，延后任务观察默认reset结果并尊重取消。cleanup清理观察器/所有监听/定时器/探针，Promise由active门控；不用高度观察触发自身循环。

自动模式默认resize:none，overflow:auto让达到上限或CSS显式max-height时可滚动。显式style.height或非none的style.resize优先，停用自动测量并恢复原生行数；style.minHeight/maxHeight等仍由CSS优先。标准style与实例变量遵循既有覆盖规则，undefined表示默认。已比较直接暂时压缩真实textarea高度和隐藏测量：选后者避免修改选区/值、页面滚动和测量布局跳变。六场景、SSR/清理/回退、表单取消与3KiB预算已复核。
