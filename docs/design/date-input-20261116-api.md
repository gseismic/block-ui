# DateInput 接口与无时区日期

- 创建：2026-11-16 19:38（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE，基准 `08c770e0e4254bcc6e3fccf0ac97cc36e9b60cf8`，C027 新组件，实施前设计。

报告日期、到期日、生日及受控区间是代表任务。`<DateInput name="date" aria-label="报告日期" required />` 使用原生日期输入；value/defaultValue 是 `LocalDate | ''`，LocalDate 的 TS 模板提供格式提示，运行时逐字段检查真正日期，不声称类型即可验证闰年。年份限定 0001–9999，固定 YYYY-MM-DD，空串表示清空；不转为 Date/UTC，不添加 locale 格式化或日历弹层。

原生 ref/onChange/FormData/reset/min/max/required/readOnly/disabled 保留。可编辑受控值要求 onChange，value/defaultValue 互斥；无效日期和非法/倒置范围明确抛出带字段名的错误。合法但超出范围的 value 保留，由原生 validity 表示错误，组件不裁剪、不代替宿主发回调。step 为正有限数字或 'any'，单位是天，未指定使用浏览器默认值。

variant=outlined/filled/unstyled、controlSize、fullWidth=true、invalid 与 Input/Select 对齐；原生 size 不冒充视觉尺寸。DateInputStyle 使用独立 date-input 状态变量，根上重置防止局部覆盖泄漏，主题语义继续继承；独立 CSS 保留系统日历入口、触控 44px 和焦点环。L2 不依赖 Input 组件，以免把文本输入的 appearance:none 和支持类型契约强塞给日期输入。

复核：模板不能证明日期有效，因此 SSR 同样验证；不使用 JS Date 对非法日期归一化；表单 reset/原生约束无需组件状态监听。日期选择器与外观语言受浏览器/系统影响，自动化模拟不等于真实设备认证。对应计划 `docs/plans/PLAN-20261116-020-model-unknown-password-date-input.md`，实施后的准确行号和验证记录见对应 OUTCOME。

实施与验收（2026-11-16 20:24）：日期字段/闰年验证与原生输入在 `packages/core/src/forms/date-input/DateInput.tsx:5`、`:15`、`:19`、`:27`；值联合在 `packages/core/src/forms/date-input/types.ts:9`。表单/原生约束/reset/浏览器方向对照见 `tests/browser/date-input.spec.ts:10`、`:18`、`:28`、`:47`，无时区与四视口逐组见 `:58`、`:71`。RTL容器中的原生date对照也计算LTR，保留浏览器日期分段行为，不强行改变内部顺序。批次最终验收与测试夹具隔离记录在 `docs/plans/PLAN-20261116-020-model-unknown-password-date-input-OUTCOME.md`。
