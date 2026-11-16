# Select 原生选择器（v0.0.23）

- 创建时间：2026-11-16 18:01（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6；完整模型 ID 未提供，使用 model-unknown。
- 分析范围：WORKTREE，基准 `e0d676f1062e4845341dccc00ab6c9b9b6853b26`；本次新增Select五文件、公开导出、消费测试与独立例子，修改相关工具入口/文档。保留用户Markdown TODO/备忘录及未跟踪AGENTS.md、GOAL.md。

## 目标、范围与依据

持续核心组件工作，完成设计C023（L2/forms/W1）的原生select/option。支持字符串业务key、受控/非受控、明确空值、原生onChange/ref/表单/size、主题/状态与三端自适应。四组真实例子沿用左代码右UI、窄屏上下；PC/移动/PAD均验证。

本次版本0.0.22 → 0.0.23。其他组件的设备切换外框按TD-20261116-1657-001延期，本次不复制Switch预览外层。不做多选、搜索/自定义菜单或富选项（由后续MultiSelect/Combobox负责），不修改GOAL.md，不引入Provider、运行时依赖或Markdown适配。

已全文读取GOAL.md；当前21件/99组，仍有71规格未实现。详细设计C023及7.12映射要求原生select，size保留可见选项数；Input/RadioGroup约定提供controlSize、原生事件和独立CSS。具体选择与取舍见 `docs/design/select-20261116-api.md`。

## 实施步骤

1. 自查接口：字符串key唯一且非空，空字符串保留给明确空项；默认placeholder为“请选择”。原生size>1/required边界写清，不把可见尺寸与行数混用。
2. 实施五文件和包导出；不复制业务值状态/监听reset。控制值暂时不在items中时显示空项，不改选其他业务项、不通知宿主；非受控保持浏览器行为，异步列表建议受控。
3. 补实际tgz消费、严格类型反例、SSR及独立浏览器夹具，验证名称/ref/表单/required/reset/禁用、键盘、动态项、原生size、样式/RTL/高对比/触控。
4. 新增022-select.tsx四组：格式表单、受控报告过滤、动态可用周期、外观与列表框。同步在线/离线路由和目录，逐组运行PC1280×900、移动390×844、PAD820×1180/1180×820。
5. 自查、相关测试、真实安装/体积及全量回归，修复后再复核；保存OUTCOME/索引/交接后独立中文提交。

## 验证与完成标准

- 公开TS API限制value/defaultValue互斥，编辑受控需要onChange，ref为HTMLSelectElement；多选/children注入/数字业务key等被拒绝。
- SSR保留默认选中和空项，无浏览器DOM依赖；非法items/重复/空key等明确报错。
- 原生表单提交字符串、reset及取消、外部form关联、disabled/disabled option、required与size列表框语义均实测；用户操作事件只透传一次。
- 同源独立TSX及离线HTML四组可用，代码与UI对应，四视口无页面横向溢出，触屏字段至少44px。
- `pnpm check`、`pnpm verify:consumer`、相关与完整浏览器回归通过；完整JS+CSS gzip≤3072 bytes、组合无重复、只React peer、包版本一致。
- 最后复核本次范围无待修复逻辑问题，不将单组件验收作为全目标完成。

## 风险与回滚

原生菜单由系统/浏览器控制，不模拟自定义键盘引擎；自动化菜单选择不等于真实iPad系统选择器认证。size>1的空option是实际选项，required不等价于业务非空校验，按标准和浏览器验证记录。受控reset由宿主onReset更新业务值，不创建第二套reset状态机。

回滚只撤销本feature新增入口/文件及对应工具/文档改动，恢复前一版本；不回滚用户文件、已提交Switch样板或既有服务。

## 实施前自查

已按api-design-zh比较native select、自定义菜单及隐藏状态方案：原生方案符合C023，交互交给浏览器；组件只管理稳定选项映射与样式。空项置首防止缺失key时误显第一项，禁用选项和列表框保持原生语义。样例无额外依赖或外部服务；没有新增共享抽象或扩大设备外框范围。必要测试覆盖真实风险，计划/结果分别落盘。
