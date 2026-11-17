# 组件样板与扩展指南

当前增量（2026-11-17 08:19，Asia/Shanghai；Codex，基于 GPT-6，完整模型 ID 未提供）：v0.0.65、62 组件/217 组例子。新增四个 L4 通用场景区块，各自静态引入直接视觉依赖；DataListPanel 保留 DataTable 单一状态，EditFormPanel 保留原生 FormData。新增组件从 [API](docs/design/page-compositions-20261117-api.md) 与 [059–063 的示例索引](examples/basic/README.md) 接续；实施和必要验证见[结果](docs/plans/PLAN-20261117-013-model-unknown-page-compositions-OUTCOME.md)。保持传统 React API、独立子路径、主题和界面待确认约定。

当前实现（2026-11-17 05:59，Asia/Shanghai；Codex，基于GPT-6，完整模型ID未提供）：v0.0.50、47组件/186组。标准数值保留精确小数，PriceText/Statistic只组合实际依赖，市场色独立于成功/失败色；[结果](docs/plans/PLAN-20261117-006-model-unknown-numeric-display-OUTCOME.md)。沿用review和基本必要验证，界面待用户确认。

当前实现（2026-11-17 04:55，Asia/Shanghai；Codex，基于GPT-6，完整模型ID未提供）：v0.0.46、43组件/174组。新增三个独立L2数据展示组件，List/Table保留业务泛型，缺少字符串key须显式getKey；Table复杂字段使用renderCell。见[本批结果](docs/plans/PLAN-20261117-004-model-unknown-data-foundations-OUTCOME.md)。仅review和基本必要验证，界面待用户确认。

当前焦点规范（2026-11-17 04:36，Asia/Shanghai；Codex，基于GPT-6，完整模型ID未提供）：v0.0.43统一输入类控件的单线边框和浅晕，区域token --bu-field-focus、实例focus变量及invalid色按[参考设计](docs/design/field-focus-20261117-reference.md)。分页只对指针提交结束聚焦，键盘仍保持可操作。按用户截图作两处局部视觉核对与必要专项，不扩跑全量；[结果](docs/plans/PLAN-20261117-005-model-unknown-field-focus-OUTCOME.md)。

当前实现（2026-11-17 04:05，Asia/Shanghai；Codex，基于GPT-6，完整模型ID未提供）：v0.0.42、40组件/165组。本批四个独立L2反馈元素与两个Button组合结果状态，各自有独立例子；review、构建、真实消费与六项基本用例通过，见[结果](docs/plans/PLAN-20261117-003-model-unknown-feedback-states-OUTCOME.md)。继续遵守界面待用户确认和基本必要验证约定。

当前实现（2026-11-17 03:36，Asia/Shanghai；Codex，基于GPT-6，完整模型ID未提供）：v0.0.36、34组件/151组。新增NavList/Accordion/PageHeader，两个真实折叠场景共享私有L1，PageHeader只组合Heading/Breadcrumb。已做review、构建、真实消费与三项基本用例；见[结果](docs/plans/PLAN-20261117-002-model-unknown-page-structure-OUTCOME.md)。继续遵守界面待用户确认、基本必要验证的最新约定，不默认全量测试。

当前约定（2026-11-17 03:17，Asia/Shanghai；Codex，基于GPT-6，完整模型ID未提供）：**界面留待用户确认，当前仅进行代码 review 和基本必要测试。** 下文历史完整验收链路为可用工具，不代表每次开发必须全量执行；不默认做完整回归、设备矩阵或截图。当前新增 Breadcrumb/Tabs/Pagination，v0.0.33、31组件/139组；实现与必要验证见[导航批次结果](docs/plans/PLAN-20261117-001-model-unknown-navigation-foundations-OUTCOME.md)。用户“继续”已恢复开发，历史停止记录不再约束当前接续；auto系列skill仍不使用。

当前增量（2026-11-16 22:57，Asia/Shanghai；Codex，基于GPT-6，完整模型ID未知）：四个表单组件按[计划021](docs/plans/PLAN-20261116-021-model-unknown-form-foundations.md)分别计0.0.27至0.0.30，仍采用传统React API、无运行时依赖、独立子路径和Select风格例子。NumberInput纯十进制工具与编辑提交分离；FormField显式render prop，Form保留FormData和原生取消。每个组件各四组例子，实际安装/类型/SSR/依赖与预算已通过，263项完整浏览器回归与16张三端完整页面截图复核已通过，见[结果](docs/plans/PLAN-20261116-021-model-unknown-form-foundations-OUTCOME.md)；交付本批次后按用户要求停止，不能自行开始后续组件。

最新样板（2026-11-16 20:22，Asia/Shanghai；Codex，基于GPT-6，完整模型ID未提供）：本批次为每个feature分别拟定实施/验收要求，统一计划020与OUTCOME，先实现PasswordInput/DateInput和各四组Select风格例子，再统一补测试，按本计划单独提交一次；版本计数0.0.24→0.0.25→0.0.26，实际包0.0.26。PasswordInput复用Input/IconButton、原生属性联合完整透传，选区监听与可取消补偿在 `packages/core/src/forms/password-input/PasswordInput.tsx:31`、`:37`，输入/按钮入口 `:57`、`:62`。DateInput无时区校验与原生属性在 `packages/core/src/forms/date-input/DateInput.tsx:5`、`:15`、`:27`。取舍和原生边界见[密码设计](docs/design/password-input-20261116-api.md)、[日期设计](docs/design/date-input-20261116-api.md)；24/102/137源码图与完整消费/223浏览器证据见[结果](docs/plans/PLAN-20261116-020-model-unknown-password-date-input-OUTCOME.md)。

用户补充（2026-11-16 18:56，Asia/Shanghai）：后续例子默认沿用 `http://127.0.0.1:4173/select` 的简洁任务分组、左代码右UI风格（源码 `examples/basic/022-select.tsx:14`、`:32`），保持既有tokens，窄屏上下排列。Switch设备框仅为既有样板，其他组件预览继续延期。允许一批实现多个组件，再统一编写测试、review/修复与回归；每个功能仍先保存计划、记录实施结果并逐个累加版本，批次验证须覆盖每组件/每组真实例子，提交仍按计划与Git范围规则执行。

最新补充：2026-11-16 18:20（Asia/Shanghai）；Codex（基于GPT-6，完整模型ID未提供）。当前v0.0.23、22组件/103组，Select为WORKTREE，基准 `e0d676f1062e4845341dccc00ab6c9b9b6853b26`。原生select/ref/事件与空业务值映射见 `packages/core/src/forms/select/Select.tsx:6`、`:21`、`:24`；受控类型见 `packages/core/src/forms/select/types.ts:6`，原生size与视觉controlSize分开。场景、兼容边界和required列表框差异见[Select设计](docs/design/select-20261116-api.md)，四组例子入口 `examples/basic/022-select.tsx:35`。其他组件设备外框仍按用户要求延期，不因新增例子自动推广。

最新补充：2026-11-16 17:27（Asia/Shanghai）；Codex（基于GPT-6，完整模型ID未提供）。当前v0.0.22，Switch设备预览为WORKTREE，基准 `746fbc6dc40b7a5fea389b5844b104d8e57b6768`。本次只做Switch样板，其他组件三端预览按用户要求延期至 [TD-20261116-1657-001](docs/todos/TD-20261116-1657-001-component-device-previews.md)。代码/界面分别呈现、真实视口和预览外层见 `examples/basic/021-switch.tsx:31`、`:126`、`:163`；沿用原生Switch，未增加核心运行时依赖。原组件行为/178浏览器/15工具/51 SSR基线见[结果016](docs/plans/PLAN-20261116-016-model-unknown-switch-OUTCOME.md)，本次见[计划017](docs/plans/PLAN-20261116-017-model-unknown-switch-device-preview.md)。

当前补充：2026-11-15 23:42（Asia/Shanghai）；Codex（基于 GPT-6，模型 ID 未提供）。Card 已在 `d33c3ba30fe1e577b5454718a435cd6aa4185681` 提交，SearchField 扩展处 WORKTREE，基准为该提交；以下保留原创建背景，实际扩展状态以本补充和代码为准。

- 创建时间：2026-11-15 21:50（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，具体模型 ID 未知。
- 代码依据：组件实现为完整提交 `106580f3111d0c891d79183a60e4bc8ec5fb833d`；离线示例脚本更新属本阶段 WORKTREE，基准 `d3efc08f69b233bec4e5c9c4137f11c9b42344e8`。行号针对当前实际文件；后续改代码时同步核对。
- 目标：其他 Agent 能从两件样板学习接口、目录、样式、依赖、验证和交付，不必重新推演全库架构。

## 功能版本号

按用户2026-11-16的新要求，从v0.0.13起每完成一个feature递增一次patch序号：v0.0.13、v0.0.14……。起点按当时实际交付的12组件计数（C001–C009、C011、C016、C034）；Divider为第13件。不重写过去0.1.0的历史提交。后续新增或更新feature均基于当前package版本+1，不把设计目录ID或计划序号当发布序号，同一feature内review修复不重复递增。

功能提交同时更新 `packages/core/package.json:3`、计划/结果/索引中的版本和当前安装说明，commit标题包含版本。pack路径必须读取包版本，真实consumer需校验安装版本一致，见 `scripts/verify-consumer.mjs:22`、`:38`。仅修改文档与同一feature的补充记录不另算feature。

## 1. 从已有样板分别学什么

| 样板 | 学习重点 | 对应事实依据 |
| --- | --- | --- |
| Button | 原生语义和默认值、children/onClick/ref、有限视觉 props、loading 局部展示 | [Button 实现](packages/core/src/actions/button/Button.tsx)，`packages/core/src/actions/button/Button.tsx:5`；禁用映射第 15 行 |
| Button 类型 | 原生属性扩展、组件专用 CSS 变量类型、不接 data/ui envelope | [Button 类型](packages/core/src/actions/button/types.ts)，第 4、7 行 |
| Input | 不复制受控状态、不修改输入值，原生 ref/事件/表单透传 | [Input 实现](packages/core/src/forms/input/Input.tsx)，第 6、12 行 |
| Input 类型 | value/defaultValue 互斥，可编辑受控值要求 onChange，controlSize 不占用原生 size | [Input 类型](packages/core/src/forms/input/types.ts)，第 7、16 行 |
| 实例样式 | 重置组件变量、继承主题，默认/hover/disabled 等有独立规则 | [Button CSS](packages/core/src/actions/button/style.css)、[Input CSS](packages/core/src/forms/input/style.css)，各第 2 行 |
| 主题 | 仅对显式区域设置 tokens，不要求全局 Provider | [theme.css](packages/core/src/theme/theme.css)，第 2 行 |
| 纯共享模块 | 跨组件稳定词汇和 classNames，不引入 React/DOM/业务运行时 | [appearance.ts](packages/core/src/internal/types/appearance.ts)、[class-names.ts](packages/core/src/internal/utils/class-names.ts)，各第 2 行 |

当前没有共享 L1 状态 hook 是有意选择：基础组件复用原生语义，SearchField 的值、键盘和 reset 逻辑位于自身实现。出现第二个真实共享场景后再抽取稳定能力，不为填满层级先写万能状态机。

## 2. 目录与发布入口

```text
packages/core/src/<domain>/<component>/
  types.ts                # 公开 Props、必要模型和样式类型
  Component.tsx           # React 语义、事件、状态映射
  style.css               # 自身规则及实际依赖的静态 CSS 引用
  index.ts                # 明确公共导出
  component.meta.json     # 构建期 ID、层级、域、入口、依赖、预算
packages/core/src/internal/types|utils/  # 私有 L0
packages/core/src/internal/behavior/     # 有真实需要时才建立 L1
packages/core/src/theme/theme.css        # 可选主题
tests/consumer/                         # 真实安装包的类型和运行消费
tests/browser/                          # 浏览器使用行为
tests/tooling/                          # 依赖检查器的反例验证
examples/basic/                         # 公开、独立、少量的真实用例
```

源码相对 TS import 写 `.js` 扩展，TypeScript NodeNext 输出可直接解析的 ESM；类型用 `import type`。跨组件引用对方 index.js 或 style.css，不读对方实现文件；跨包只走公开导出。禁止从整个库根入口回引造成隐式聚合。

公开路径在 [packages/core/package.json](packages/core/package.json) 第 9 行声明，目前 button/input/card/search-field/icon-button/button-group/link/icon/text/heading/stack/grid/divider/image/avatar/badge/tag/textarea/checkbox/radio-group/switch/theme.css。没有全库根入口，也不把内部工具变成公开 API。types 声明中的相对内部类型引用随 dist 一并交付；消费方不应直接导入私有路径。

构建流程在 [scripts/build.mjs](scripts/build.mjs) 第 10 行：先查架构，清理固定生成目录，调用 tsc，复制 CSS，再确认 exports 目标存在。构建不 bundle React，也不复制元数据、源码测试或示例到发布包。

## 3. 新增一个组件的最小步骤

1. 在[主设计](docs/design/component-system-20261115-detailed-design.md) 找到相应 ID、层级、内容模型、渲染职责、绘制偏好、状态和直接依赖；同时阅读 7.12 的真实 React prop 映射。先确定最常用的调用，不机械照抄 data/ui 包装。
2. 参考 Button 或 Input 建立上述五个文件。只复制结构，重新判断当前组件需要的原生语义、ref 指向、受控/非受控模式、异常输入和无障碍名称。
3. 在 component.meta.json 声明 ID/name/layer/domain/entry/css/dependencies/budgetGzipBytes；依赖数组只列直接视觉依赖，L0/L1 import 由实际图检查。依赖和预算不凭关闭 prop 假装消失。
4. 在包 exports 增加 JS/types/CSS 子路径；JS 无副作用，CSS 在 sideEffects 中保留。组合 CSS 静态引用实际子组件 CSS，不能让使用者手工猜依赖。
5. 增加消费类型与真实行为验证：重点是原生语义、受控边界、键盘、主题/覆盖和资源清理；只有新增真实用例时增加公开例子，颜色枚举放参数文档或测试。
6. 在独立 consumer 中加入能够满足新组件必要 props 的消费样例。`scripts/verify-consumer.mjs:130` 的 samples 为每件组件提供真实最小消费；新增组件须补该映射，缺失时失败，不假设全部组件都有 children。完整闭包测量从元数据自动取入口，见第 80 行。
7. 运行 `pnpm verify`，核对 `.artifacts/consumer-result.json` 中模块/CSS 和体积，再更新设计/结果/交接，按阶段提交。增加目录之外的第 93 个条目时同步设计检查器的目录总数约束，不能只绕过检查。

SearchField 已声明 Input/Button 两条直接边，单一值源和非 form 根见 `packages/core/src/forms/search-field/SearchField.tsx:8`；reset 监听及待执行任务清理见第 23 行，Enter/composition 过滤见第 58 行。Card 内容区域/命名与部位见 `packages/core/src/content/card/Card.tsx:10`。分别阅读[Card 结果](docs/plans/PLAN-20261115-014-model-unknown-card-OUTCOME.md)与[SearchField 结果](docs/plans/PLAN-20261115-015-model-unknown-search-field-OUTCOME.md)。

## 4. 主题与外观扩展约定

有限偏好是普通 props，例如 variant/controlSize；任意 CSS 可通过 style/className。组件只开放已承诺的变量或部位，不暴露所有内部 DOM 选择器作为兼容接口。Input invalid 改无效语义和相应外观，不改输入值；Button tone=danger 不自动执行危险动作。

实例变量与主题变量分开：`--bu-primary-*` 等用于区域；`--bu-button-*`、`--bu-input-*` 只用于实例并在根重置。CSS 变量值带单位；普通 CSSProperties 数字按 React 规则处理。hover/active 默认继承实例基础值，disabled 用专门色；普通行内 color 则按原生 CSS 优先级覆盖对应状态。这两个出口都保留，并写清区别。

多部位组件将来使用严格类型 partStyles/partClassNames；不要给简单 Button 强加一套 parts 容器。Portal 到来时才引入主题传递能力，并验证打开期间切换主题，不把它偷偷变成所有基础组件的运行时依赖。

## 5. 验证链路与结果边界

| 命令 | 实际检查内容 | 入口 |
| --- | --- | --- |
| pnpm typecheck | 本库严格类型，含 exactOptionalPropertyTypes | 根 package.json、packages/core/tsconfig.json |
| pnpm check:architecture | 真实 import/export/type/CSS 图、外部依赖、层级、循环、元数据 | `scripts/architecture.mjs:32` |
| pnpm check:design | 92 目录/92 映射/117 设计边、实现元数据一致、文档链接/JSON | `scripts/check-design.mjs:8` |
| pnpm test:tools | 检查器能检出错误，而非只通过正确图 | `tests/tooling/architecture.test.mjs:10` |
| pnpm build | ESM/types/CSS 与导出存在性 | `scripts/build.mjs:10` |
| pnpm verify:consumer | tgz 外部安装、公开类型、SSR、生产 bundle、隔离与体积 | `scripts/verify-consumer.mjs:19` |
| pnpm test:browser | 真实浏览器行为、hydration 与独立例子 | `playwright.config.ts:2`、tests/browser |
| pnpm verify | 上述完整交付链路 | 根 package.json |

consumer 在系统临时目录安装真实 tgz，避免仓库 node_modules 掩盖未声明依赖；生成报告写入仓库 `.artifacts`，不提交产物。`verify:consumer` 假定已有当前 build，完整命令 `pnpm verify` 会先构建。示例浏览器服务器不会自动构建，也不读取库源码。

基础预算为完整 JS+CSS 分别 minify/gzip level 9 后求和 ≤3,072 bytes；React peer 排除，其他必要依赖计入。组合图检查共享模块/样式只出现一次（`scripts/verify-consumer.mjs:80`）；真实应用的 React 基线和增量另算。未来高层/图表需要独立预算，不能强套基础组件门槛。

不要以合成 composition 事件测试宣称验证所有真实中文输入法，不以 Chrome 单浏览器结果宣称所有浏览器，不以类型通过宣称可访问性认证。当前实测环境与数字见[阶段 006 结果](docs/plans/PLAN-20261115-006-model-unknown-input-and-delivery-OUTCOME.md)。

## 6. Markdown 开发时的边界

先读[独立协议](docs/design/markdown-components-20261115-protocol.md)。作者字段、runtime schema、归一化、动作绑定和来源/状态/编辑事务进入可选适配包；核心继续普通 React。不要为支持 JSON 在 Button 加 data/label/action prop，或在 Input 嵌入文档存储。

第一件 adapter 可以用 Button 验证最短 label/action/ui、未知动作诊断和局部外观映射，再用 Input 验证草稿与写回；需要用户实际读写器路径/版本/API 才做 live-markdown 接入。目前这两项未实现，跟踪于[后续索引](docs/TODOS.md)。

## 7. HTML 与 TSX 示例同源

用户要求例子可以直接点开。`pnpm examples:build` 从相同 TSX 生成 examples/html/index.html、button.html、input.html、card.html、search-field.html；IIFE 和 CSS 内嵌，无跨文件 module/CDN 请求。生成逻辑在 `scripts/verify-consumer.mjs:50`，结果为可忽略的构建产物；维护源文件而不是手改 HTML。pnpm demo 仍提供本地服务，两种方式均已验证。

新增例子时同步入口命名/索引和服务器白名单，不假设所有组件都能用 children 的同一模板。只为不同使用任务增加例子，避免参数变化导致示例数量膨胀。离线测试在 `tests/browser/offline-examples.spec.ts:5`，目前四件例子以断网 file:// 实际交互通过。

## 当前GOAL的三端门槛（2026-11-16 17:42）

按用户更新的 `GOAL.md:7`、`:8`，所有组件必须自适应PC/移动端/PAD，每组件一组独立例子覆盖三端。新增组件至少验证PC1280×900、移动390×844、PAD820×1180/1180×820；移动/PAD启用浏览器触屏上下文，逐组检查布局、页面溢出和业务操作，以及交互控件的触屏目标。视口为当前代表性验收尺寸，不限制可用宽度。Switch原始内容示范见 `tests/browser/switch.spec.ts:77`、`:85`、`:86`；设备外框仅包UI、代码保持宿主布局，PAD两向同时显示，见 `examples/basic/021-switch.tsx:181`、`:185`。参考 huffman-ui-philosophy-zh 后，窄宿主预览优先、源码按需展开；设备预览不能替代真实输入环境验证。其他20件预览及PAD补测明确延期，参见TODO，不自动全量推广。本次184浏览器/15工具/51SSR及实际页面检查见[结果017](docs/plans/PLAN-20261116-017-model-unknown-switch-device-preview-OUTCOME.md)。
