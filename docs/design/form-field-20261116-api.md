# FormField 关联与布局接口

- 创建：2026-11-16 21:33（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 分析范围：WORKTREE，基准 `3c129ba3e5fceea4badf34e62eca3bd0dad00fb3`；C032，待实现 `packages/core/src/forms/form-field/`。

场景为带说明的字段、必填纠错、复选组、桌面横排与窄屏折行、长内容和主题。比较cloneElement、全局context和显式render prop，选择 `children(controlProps)`，调用者必须将关联属性应用于实际控件；组件不猜未知节点或要求Provider。

label与controlId为非空字符串，controlId不可包含空白；普通div根下label htmlFor关联实际控件。description/error各生成基于controlId的唯一ID；describedBy合并外部说明并去重。非空error或invalid=true均传aria-invalid，required传实际控件；错误文本保留，显式invalid=false不会抹掉可见错误的无效状态。as=fieldset时使用legend，render prop提供组id/aria-labelledby/aria-describedby/aria-invalid；required显示组标记，组内实际必填规则由调用者设置，不误把required加到div。

ref指div或fieldset根，原生fieldset支持disabled。labelPosition默认top，可设start；labelWidth通过根变量设置，窄屏start回到top，不隐藏标签。根/label/control/description/error可局部样式，gap变量实例重置，主题语义继续继承。fieldset的min-inline-size归零，长说明可换行，错误不只用颜色表达。复核：label位置与DOM顺序一致，应用关联属性后可由点击标签定位，组由legend命名，无重复ID或错误覆盖既有说明。
