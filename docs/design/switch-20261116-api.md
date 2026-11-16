# Switch：原生二态与固定名称

- 创建时间：2026-11-16 10:37（Asia/Shanghai）；模型：Codex，基于GPT-6，完整模型ID未提供。
- 来源：WORKTREE，基准完整提交 `5c2796bfabae75b9a0df68e6f5816e527a6d7e07`；计划 `docs/plans/PLAN-20261116-016-model-unknown-switch.md`，版本v0.0.21。

| 场景（定性高频优先） | 接口/责任 |
| --- | --- |
| 通知设置 | checked/onChange，宿主更新业务状态 |
| 原生偏好表单 | defaultChecked/name/value/form/reset，浏览器拥有值 |
| 异步确认与失败 | 宿主保持原checked并disabled/aria-busy，确认后更新 |
| 二态反馈 | showStateText，stateText={on,off}；名称始终来自label |
| 禁用与引用 | 原生disabled/fieldset、ref指input，不提供readOnly或半选 |
| 主题/触屏 | tone/controlSize/labelPosition、七变量与标准style；44pxlabel |

SwitchProps基于InputHTMLAttributes，消费checked/defaultChecked/type/role/value/defaultValue/style/size/children/readOnly与aria-checked，显式联合checked/defaultChecked互斥，受控可编辑要求onChange，disabled允许省略。value为字符串，省略用原生on；label必填非空字符串。ref/id/name/form/aria/事件指input，className/style指label，dir作用label/input。状态文案不进入可访问名称，参见[WAI Switch模式](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)；不另设aria-checked或事件键盘状态机。

原生input透明覆盖整个label，aria-hidden控制容器含span轨道/圆点与可选状态文字；选择、focus-visible和disabled由CSS原生伪类派生，reset无需监听或React状态。避免直接input伪元素的替换元素兼容性差异。showStateText=false默认，stateText默认{on:'开启',off:'关闭'}且可替换本地化字符串；固定label始终显示。

tone默认primary（neutral/primary/success/warning/danger），controlSize sm/md/lg=轨道32×20/40×24/48×28，labelPosition=start/end默认start；RTL用逻辑inset。SwitchStyle七变量--bu-switch-off-bg/on-bg/border/thumb/label/focus/radius，每根重置，标准style优先。粗指针label最小44px；forced-colors系统色、边界和圆点位置保留二态/焦点信息，不依赖颜色单独表达。默认主题的关闭轨道/圆点使用muted/surface，开启使用tone solid/on-solid。

组件不发请求、不自动乐观更新。异步例子由宿主本地模拟保存成功/失败，等待时保留上次确认值，失败不改变该值。已复核六场景与受控/原生表单、二态/名称、事件/焦点/RTL/SSR边界，无共享L1需求。

2026-11-16 15:34更新（Codex，基于GPT-6，完整模型ID未提供；WORKTREE基准同上）：按用户GOAL新增要求，四组独立例子覆盖PC1280×900、移动390×844、PAD820×1180/1180×820，移动/PAD启用触屏上下文；同一份React入口以实际viewport自适应，三端分别验证布局/交互/触控目标。

2026-11-16 16:25实施依据（Codex，基于GPT-6，完整模型ID未提供；WORKTREE基准同上）：原生角色/ref与固定名称/状态文案边界见 `packages/core/src/forms/switch/Switch.tsx:13`、`:14`、`:16`；CSS原生状态/RTL/焦点/触屏/高对比见 `packages/core/src/forms/switch/style.css:26`、`:30`、`:32`、`:40`、`:41`。四个代表视口和三端交互已验证，见 `tests/browser/switch.spec.ts:77`、`:85`、`:86`。
