# RadioGroup：稳定业务键与原生单选

- 创建时间：2026-11-16 10:03（Asia/Shanghai）；模型：Codex，基于GPT-6，完整模型ID未提供。
- 来源：WORKTREE，基准完整提交 `638bc1d9030be1cc2d02e38fd89e4779f33f5c0e`；计划 `docs/plans/PLAN-20261116-015-model-unknown-radio-group.md`，版本v0.0.20。

| 场景（定性高频优先） | 接口与所有权 |
| --- | --- |
| 导出格式 | items/label/name/defaultValue，原生FormData/required/reset |
| 受控设置 | value:string或null、onValueChange(key)，宿主决定更新 |
| 增删重排选项 | 稳定字符串key；移除不改选首项，保留缺失key |
| 禁用与空列表 | disabled/项disabled/fieldset；空items只保留组标题 |
| 表单与引用 | ref指fieldset，form同时指向fieldset/input，name显式或useId生成 |
| 卡片与主题 | orientation/gap/variant/controlSize、八局部变量与标准style |

RadioGroupProps基于FieldsetHTMLAttributes，消费name/value/defaultValue/style/children；label非空字符串，items为只读RadioGroupItem[]，key为唯一字符串（空字符串允许），label非空。value/defaultValue互斥，string|null，默认null；可编辑受控需要onValueChange(key)，disabled可省。defaultValue仅首次初始化，组件生命周期内模式固定；原生onChange属于fieldset冒泡事件，业务选择用onValueChange。原生radio的value就是key，不做编码转换。

name缺省用useId生成稳定原生组名，使原生Tab/方向键工作且默认组相互独立；自动名仍是可提交字段，表单建议显式name，不同逻辑组在同form/tree需不同name。显式name不得空白。form传根和每项，required传每项；组名来自原生legend，不强行覆盖fieldset角色。参见[WAI分组](https://www.w3.org/WAI/tutorials/forms/grouping/)与[HTML单选](https://html.spec.whatwg.org/multipage/input.html#radio-button-state-(type=radio))。

比较纯原生defaultChecked和组级单key：纯默认方案在动态重新挂载默认项时可能抢走已有选择，采用单key state（受控时直接用prop）驱动checked。移除选中项时DOM不选，保留key；相同key返回会恢复选择，其他新项不抢。初始默认单独保存，布局同步input.defaultChecked，确保reset返回后同步FormData正确；reset延后任务尊重取消并同步非受控key，卸载清理。受控默认随当前value，重置不改宿主。onValueChange只来自未被取消的原生有效选择，items变化/reset不派发业务更改。

orientation=vertical/horizontal默认vertical，水平可换行；gap有限非负默认8，0有效。variant=radio/cards默认radio，controlSize sm/md/lg=16/20/24px。style指fieldset，八变量--bu-radio-group-gap/accent/fg/bg/border/radius/focus/selected-bg在根重置，gap prop先序列化再由style覆盖。原生accent-color负责圆点，卡片选中/焦点由native伪类派生，触屏label至少44px；不隐藏原生输入，不引入自定义roving-focus或Checkbox依赖。六场景、默认/受控/重置、SSR和动态项已复核。

实现落点：值/默认状态在 `packages/core/src/forms/radio-group/RadioGroup.tsx:10`、`:11`、`:12`，DOM默认标志在第14行、重置/清理在第20行，输入/选择回调在第49、51行。空items或全禁用项没有可校验/可提交的启用radio（第48、50行），required遵循原生规则，宿主判断该状态能否提交；不会补隐藏字段或暗选首项。
