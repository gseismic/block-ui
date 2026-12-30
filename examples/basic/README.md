# basic：独立运行的组件使用与样式示例

- 创建时间：2026-11-15 21:50（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，具体模型 ID 未知。
- 当前包版本为 v0.0.82，更新于 2026-12-30 10:13（Asia/Shanghai）。多视图示例覆盖 PC、移动端和 PAD。

当前保留六十七个目录组件的例子和多项综合流程。每页先提供常用交互，再按外观、尺寸、状态、主题等分组比较样式。宽屏左侧展示关键 JSX，右侧可直接操作。窄屏先代码后预览，代码区可聚焦滚动。代码片段省略页面样式和重复导入，完整入口是对应 TSX。每个入口只通过公开导出使用本库。部分入口复用 shared 目录的样式和数据。点击页面顶部的「全部组件」可返回目录。

001–004 四份 TSX 各自包含页面样式，长代码在区内自动换行。打开 `/button` 刷新报告，或在 `/input` 测试名称、邮箱和表单重置。在 `/card` 点击「收藏报告」可查看持续选中效果。在 `/search-field` 输入关键词后，清空按钮出现在输入框内。清空后焦点回到输入框，按 Enter 或点击「搜索」可重新查询。容器宽度不超过 15rem 时，搜索按钮移到下一行。

本次新增的独立入口（先在仓库根执行 `pnpm examples:build`）：

| 文件 | 服务路径 | 任务与预期 |
| --- | --- | --- |
| [075-house-comparison.tsx](075-house-comparison.tsx) | `/house-comparison` | 勾选房源、调权重，提交给模拟 Agent 分析取舍。 |
| [074-gallery-views.tsx](074-gallery-views.tsx) | `/gallery-views` | 浏览同一组图文，可预览大图并保留收藏。 |
| [073-numeric-views.tsx](073-numeric-views.tsx) | `/numeric-views` | 切换折线图、柱状图、饼图和表格，保留选中的月份。 |
| [072-llm-report-selection.tsx](072-llm-report-selection.tsx) | `/llm-report-selection` | 应用模拟 LLM JSON，在表格和卡片中浏览同一批报告，提交所选报告 ID |
| [071-button-keycaps.tsx](071-button-keycaps.tsx) | `/button-keycaps` | 比较六种键帽及配色、透明度、阴影和状态配置，每组提供可复制的 TSX |
| [070-data-table-views.tsx](070-data-table-views.tsx) | `/data-table-views` | 同一份报告数据切换表格、卡片、列表，保留筛选结果、列顺序和空值语义 |
| [068-date-picker.tsx](068-date-picker.tsx) | `/date-picker` | 地区草稿、ISO 表单、键盘日历、约束与宿主拒绝 |
| [069-date-range-picker.tsx](069-date-range-picker.tsx) | `/date-range-picker` | 未完成范围、完整意图、重置与受控接受 |
| [064-app-shell.tsx](064-app-shell.tsx) | `/app-shell` | 导航折叠、断点恢复焦点与宿主控制 |
| [065-bottom-nav.tsx](065-bottom-nav.tsx) | `/bottom-nav` | 当前页、固定导航与宿主留白 |
| [066-action-sheet.tsx](066-action-sheet.tsx) | `/action-sheet` | 动作、取消回焦与宿主拒绝关闭 |
| [067-workspace-workflow.tsx](067-workspace-workflow.tsx) | `/workspace-workflow` | 三端导航、报告编辑确认与工作台操作 |
| [059-filter-bar.tsx](059-filter-bar.tsx) | `/filter-bar` | 应用搜索、移除生效条件；宿主可以拒绝意图 |
| [060-data-list-panel.tsx](060-data-list-panel.tsx) | `/data-list-panel` | 宿主排序分页、跨页选择；刷新、失败和越界页恢复 |
| [061-detail-panel.tsx](061-detail-panel.tsx) | `/detail-panel` | 分区阅读、零值、空节策略与特殊内容 |
| [062-edit-form-panel.tsx](062-edit-form-panel.tsx) | `/edit-form-panel` | 原生字段和提交来源、错误定位、明确保存结果 |
| [063-report-workflow.tsx](063-report-workflow.tsx) | `/report-workflow` | 搜索筛选到确认保存与通知的本地流程；刷新恢复初始值 |

每份新文件都有自己的数据、页面样式与入口，不导入其他例子。构建出的同名 `examples/html/*.html` 可直接离线打开。

Switch为新的设备预览样板：顶部PC/移动端/PAD三按钮；外层代码按场景展开，设备内只显示实际UI，PAD横竖屏同时展示。宽宿主保持左代码右效果，窄宿主优先效果、代码在后；切换不会改变代码展开状态。原始自适应对照页由顶部链接进入。其他组件的预览推广已延期到[TODO](../../docs/todos/TD-20261116-1657-001-component-device-previews.md)，本轮不修改。

| 顺序 | 任务与入口 | 关键用法 | 预期结果 |
| --- | --- | --- | --- |
| 1 | [001-button.tsx](001-button.tsx) | 四种外观、五种语义颜色、三档尺寸、加载切换、图标/宽度、主题与局部 style | 可用样式按钮增加刷新计数；加载/禁用阻止激活；局部外观不影响相邻按钮 |
| 2 | [002-input.tsx](002-input.tsx) | 原生表单及 reset、三种外观/尺寸、只读/禁用/错误、常见输入类型、主题与局部外观 | 合法输入提交后显示报告名称与邮箱；非法邮箱走浏览器校验；展示字段不进入主表单 |
| 3 | [003-card.tsx](003-card.tsx) | 标题/说明/正文、操作与底部、三种变体、部位与嵌套主题 | 收藏按钮更新状态；普通正文不触发操作；嵌套实例样式独立 |
| 4 | [004-search-field.tsx](004-search-field.tsx) | 搜索/空结果、受控清空、加载与禁用、尺寸外观、表单重置、主题/部位 | Enter 过滤本地报告；清空保持焦点且不搜索；搜索不提交外层 form |
| 5 | [005-icon-button.tsx](005-icon-button.tsx) | aria-label、收藏开关、形状尺寸、忙碌禁用、主题与局部变量 | 图形按钮保持原生交互；方圆形跨状态稳定；五组代码/UI 独立运行 |
| 6 | [006-button-group.tsx](006-button-group.tsx) | actions/label、普通 Tab、连体/换行、pending=0、原生 submit/reset、主题 | 回传动作键；局部滚动完整显示焦点；保留每项禁用和原生表单行为 |
| 7 | [007-link.tsx](007-link.tsx) | 原生 href/Enter、preventDefault、新窗口、download、富内容、主题和局部颜色 | 五组代码/UI；实际导航和下载，装饰标记不改变名称 |
| 8 | [008-icon.tsx](008-icon.tsx) | SVG/字形、label 与装饰、尺寸/描边、Button/IconButton、继承颜色与覆盖 | 五组代码/UI；状态/收藏操作和描边变化可见，名称归属正确 |
| 9 | [009-text.tsx](009-text.tsx) | span/p、富文本、字阶/主题/密度、长词换行、lineClamp 与展开 | 五组代码/UI；摘要原文保留，外部按钮可展开/收起，长标识可局部滚动 |
| 10 | [010-heading.tsx](010-heading.tsx) | 原生 level、独立 scale、truncate、字重/逻辑对齐/主题 | 四组代码/UI；字号切换保持 h3，长标题由外部按钮完整展开 |
| 11 | [011-stack.tsx](011-stack.tsx) | 默认纵排、响应式参数、换行对齐、原生nav、嵌套与style | 五组代码/UI；缩放保留输入，按钮保持自然宽，反馈在第一组 |
| 12 | [012-grid.tsx](012-grid.tsx) | 固定/响应式列、auto-fit最小项宽、嵌套与style | 四组代码/UI；收窄目录保留全部项，操作反馈在第一组 |
| 13 | [013-divider.tsx](013-divider.tsx) | 原生hr、带字/位置、垂直/装饰、主题与覆盖 | 四组代码/UI；分隔不进入Tab，宿主操作反馈在第一组 |
| 14 | [014-image.tsx](014-image.tsx) | img/alt、尺寸/比例/fit、失败占位/恢复、装饰与主题 | 四组代码/UI；SVG数据本地离线，替换src恢复图像，反馈在第一组 |
| 15 | [015-avatar.tsx](015-avatar.tsx) | 完整name、字素缩写、Image恢复、尺寸/形状/主题与装饰 | 四组代码/UI；照片恢复、宿主资料/团队按钮可操作，只导入Avatar CSS |
| 16 | [016-badge.tsx](016-badge.tsx) | text/count互斥、0/阈值、完整计数、富文本、尺寸/主题 | 四组代码/UI；复核/未读清零、宿主按钮完整数值名称与触屏操作 |
| 17 | [017-tag.tsx](017-tag.tsx) | children/itemKey、选择/移除/禁用、原生按钮与主题 | 四组代码/UI；真正删除筛选条件并恢复焦点，两能力同级/隔离 |
| 18 | [018-textarea.tsx](018-textarea.tsx) | 原生多行值/表单、受控草稿、autosize与状态 | 四组代码/UI；保存/重置换行、增长收缩与局部样式 |
| 19 | [019-checkbox.tsx](019-checkbox.tsx) | 订阅表单、受控通知、全选半选、主题状态 | 四组代码/UI；真实FormData/半选DOM，宿主管理列表 |
| 20 | [020-radio-group.tsx](020-radio-group.tsx) | 原生分组表单、受控清空、动态项、卡片主题 | 四组代码/UI；同步重置、稳定key与默认项返回 |
| 21 | [021-switch.tsx](021-switch.tsx) | 即时通知、原生表单、保存确认/失败、主题 | 四组代码独立于三设备预览，PAD横竖同时显示 |
| 22 | [022-select.tsx](022-select.tsx) | 格式表单、受控周期筛选、动态选项、外观/列表框 | 四组代码/UI，PC/移动/PAD横竖屏；保持原生菜单与空值规则 |
| 23 | [023-password-input.tsx](023-password-input.tsx) | 凭据表单、受控显隐、选区编辑、外观状态 | 四组 Select 风格代码/UI；仅展示状态/长度，三端四视口 |
| 24 | [024-date-input.tsx](024-date-input.tsx) | 日期表单、联动范围、闰日、外观状态 | 四组 Select 风格代码/UI；无时区字符串，三端四视口 |
| 25 | [025-number-input.tsx](025-number-input.tsx) | 数量表单、精确步长、金额显示/草稿与状态 | 四组代码/UI；草稿保留，原值不经浮点数，三端四视口 |
| 26 | [026-time-input.tsx](026-time-input.tsx) | 发送时刻、秒级、跨午夜与状态 | 四组代码/UI；原生时间与显式跨午夜，三端四视口 |
| 27 | [027-form-field.tsx](027-form-field.tsx) | 字段说明、纠错、fieldset与标签布局 | 四组代码/UI；明确id/aria关联，三端四视口 |
| 28 | [028-form.tsx](028-form.tsx) | FormData、错误摘要、忙碌确认与文件 | 四组代码/UI；保留重复字段/File和提交按钮，三端四视口 |
| 29 | [029-breadcrumb.tsx](029-breadcrumb.tsx) | 原生路径、宿主接管、折叠展开、长标题/主题 | 四组待设计确认的界面，上级链接与完整路径可操作 |
| 30 | [030-tabs.tsx](030-tabs.tsx) | 手动/自动激活、键盘、保留/卸载草稿、纵向主题 | 四组待设计确认的界面，焦点与选中分离 |
| 31 | [031-pagination.tsx](031-pagination.tsx) | 页码意图、前后页、大小选择、越界与空结果 | 四组待设计确认的界面，不自动修正宿主页码 |
| 32 | [032-nav-list.tsx](032-nav-list.tsx) | 普通链接、当前页、受控展开、横向及主题 | 四组独立场景，展开按钮与链接分开 |
| 33 | [033-accordion.tsx](033-accordion.tsx) | 逐段阅读、多开草稿、卸载、卡片主题 | 四组独立场景，原生标题按钮和显式挂载 |
| 34 | [034-page-header.tsx](034-page-header.tsx) | 标题操作、路径、保存确认、长标题主题 | 四组独立场景，宿主提供动作和业务状态 |
| 35 | [035-spinner.tsx](035-spinner.tsx) | 忙碌状态与父级统一播报 | 2组：独立命名忙碌与父级统一播报 |
| 36 | [036-skeleton.tsx](036-skeleton.tsx) | 正文与成员区域的确定性占位 | 2组：正文及成员结构占位，父级管理busy |
| 37 | [037-progress.tsx](037-progress.tsx) | 零值、未知总量与明确进度 | 3组：原始数值、未知总量、归档完成 |
| 38 | [038-alert.tsx](038-alert.tsx) | 持续提示、关闭意图与显式播报 | 3组：持续说明、宿主关闭、显式紧急播报 |
| 39 | [039-empty-state.tsx](039-empty-state.tsx) | 首次无数据与筛选无结果 | 2组：创建第一份报告、清除筛选 |
| 40 | [040-error-state.tsx](040-error-state.tsx) | 错误恢复、业务编号与宿主重试 | 2组：宿主重试确认、不可重试错误 |
| 41 | [041-list.tsx](041-list.tsx) | 内容动作、稳定业务key、原生ul/ol | 3组：报告操作、重排草稿、有序步骤 |
| 42 | [042-description-list.tsx](042-description-list.tsx) | 原生定义、零/缺失、业务解释、响应式 | 3组：补齐来源、业务解释、长内容主题 |
| 43 | [043-table.tsx](043-table.tsx) | 泛型列、原生表头/行头、草稿与滚动 | 报告明细、行内草稿、归档记录，React 用法按需展开 |
| 44 | [044-number-text.tsx](044-number-text.tsx) | 精确数值、摘要与完整值、地区/数据状态 | 3组：完整精度、摘要、地区与零空异常 |
| 45 | [045-price-text.tsx](045-price-text.tsx) | 币种、精度覆盖、未知code与缺失报价 | 3组：币种名称、业务精度、未知与缺失 |
| 46 | [046-trend-indicator.tsx](046-trend-indicator.tsx) | 方向/比例/未知与市场颜色 | 3组：变化、市场惯例、简化符号 |
| 47 | [047-statistic.tsx](047-statistic.tsx) | 指标、前后缀、零/缺失与宿主加载 | 3组：零值、补齐数据、加载确认 |

文件名以三位顺序号表示本 basic 组的阅读顺序；尚无其他组，不提前创建空目录。以后新增场景保持现有文件路径，通过索引调整推荐顺序即可。

## 在仓库运行

### 方式一：直接打开 HTML

当前工作区已生成 `examples/html/index.html`；在文件管理器中双击即可选例子。也可以分别双击 `examples/html/button.html`、`examples/html/input.html`、`examples/html/card.html`、`examples/html/search-field.html`、`examples/html/icon-button.html`、`examples/html/button-group.html`、`examples/html/link.html`、`examples/html/icon.html`、`examples/html/text.html`、`examples/html/heading.html`、`examples/html/stack.html`、`examples/html/grid.html`、`examples/html/divider.html`、`examples/html/image.html`、`examples/html/avatar.html`、`examples/html/badge.html`、`examples/html/tag.html`、`examples/html/textarea.html`、`examples/html/checkbox.html`、`examples/html/radio-group.html`、`examples/html/switch.html`、`examples/html/select.html`、`examples/html/password-input.html`、`examples/html/date-input.html`、`examples/html/number-input.html`、`examples/html/time-input.html`、`examples/html/form-field.html`、`examples/html/form.html`。每个文件内嵌所需 JS/CSS，不依赖服务器、CDN 或网络，复制单个文件到其他目录也能打开。

新检出或修改源码后，在仓库根执行 `pnpm install`、`pnpm examples:build` 重建。HTML 是由当前独立 TSX 例子自动生成的产物，不要手改 HTML；生成目录已 gitignore。构建实现在 `scripts/verify-consumer.mjs:51`，包含 React 运行时以便独立打开，其文件大小与库单组件增量不是同一口径。

### 方式二：pnpm 启动本地例子

前提：Node.js 22+、pnpm 12.3.4，开发依赖已经安装；实测 Node 24.14.1。首次在仓库根执行：

```sh
pnpm install
pnpm demo
```

默认打开 `http://127.0.0.1:4173/`，首页列出二十一个组件入口；也可以直接打开 `/button`、`/input`、`/card`、`/search-field`、`/icon-button`、`/button-group`、`/link`、`/icon`、`/text`、`/heading`、`/stack`、`/grid`、`/divider`、`/image`、`/avatar`、`/badge`、`/tag`、`/textarea`、`/checkbox`、`/radio-group` 或 `/switch`。端口被占用时自动选择空闲端口，请打开终端打印的“示例入口”实际地址。`/fixture` 是自动化消费测试页，包含边界与状态回归用例，不作为使用例子展示。这个命令构建库、生成 tgz，并在系统临时目录安装该文件，再分别构建例子；没有使用指向库源码的 alias。终端 Ctrl+C 停止本次启动的服务器，已有服务不受影响。业务操作只使用本地内容，不需要账号、后端或密钥。

例子各自在入口检查 `#root` 是否存在，缺失会给出可读错误；没有额外环境变量，不添加空的“环境检查”框架。脚本生成的 HTML 已提供 root。安装与样例构建依据 `scripts/verify-consumer.mjs:19`、`scripts/verify-consumer.mjs:46`；在线与离线索引分别生成，见 `scripts/verify-consumer.mjs:56`。服务器只绑定 127.0.0.1，见 `scripts/serve-fixture.mjs:9`、`scripts/serve-fixture.mjs:41`；示例及测试路由见 `scripts/serve-fixture.mjs:12`，最新入口调整见[实施计划](../../docs/plans/PLAN-20261115-011-model-unknown-demo-home.md)。

## 独立接入普通网页

1. 在本仓库构建和打包：`pnpm build`，再执行 `pnpm --dir packages/core pack --pack-destination ../../.artifacts`。
2. 在你自己的 React/TSX 网页项目中，用 pnpm 安装本仓库 `.artifacts/block-ui-<版本>.tgz`（以打包输出及 `packages/core/package.json:3` 为准） 的实际路径；安装 React/ReactDOM 19（当前实测 19.3.1）。这里的 block-ui 尚未发布，不直接从公共 registry 猜测安装同名包。
3. 任选一个 `.tsx` 作为网页入口，HTML 提供 `<div id="root"></div>`，使用你项目现有支持 TSX/CSS 的开发命令。示例所需依赖和样式都在该文件显式导入，不需要其他示例的代码或初始化。

把组件嵌入已有 React 树时，只保留组件/状态部分，由原应用负责 createRoot；不要在已有 root 内再创建第二个 root。这些示例包含 createRoot 是为了可独立作为页面入口，依据各文件最后三行。

## 验证

`pnpm verify` 已对安装包完成类型和浏览器验证，并分别打开 `/button`、`/input` 执行操作；依据 `tests/browser/button.spec.ts:28`、`tests/browser/input.spec.ts:50`。当前 Playwright 配置使用系统 Google Chrome，运行自动浏览器测试需要已安装该浏览器；手工打开例子不依赖 Playwright。

新增两个离线测试通过 file:// 读取本地索引和例子，在 offline context 中实际点击/填写/提交，并确认无 HTTP(S) 请求或页面错误，依据 `tests/browser/offline-examples.spec.ts:5`。两种运行方式共用原始 TSX 和真实安装库，避免维护第二套 HTML 组件逻辑。

样式分组回归验证宽屏两栏、窄屏一栏与返回目录，覆盖按钮加载/恢复、表单校验/重置及展示字段隔离，见 `tests/browser/grouped-examples.spec.ts:3`、`tests/browser/grouped-examples.spec.ts:30`、`tests/browser/grouped-examples.spec.ts:49`；离线返回目录见 `tests/browser/offline-examples.spec.ts:24`。最新验证结果见[分组示例结果](../../docs/plans/PLAN-20261115-012-model-unknown-grouped-examples-OUTCOME.md)。

示例没有 Markdown JSON 接口，因为适配 runtime 尚未实现。协议中的作者示例可以阅读[Markdown 设计](../../docs/design/markdown-components-20261115-protocol.md)，不能假装它们已可通过当前库直接执行。

Card 的五组代码/UI、原生区域/ref、空区域、嵌套样式、在线与离线交互见 `tests/browser/card.spec.ts:3` 和[Card 结果](../../docs/plans/PLAN-20261115-014-model-unknown-card-OUTCOME.md)。用户最新要求采用组内左代码右 UI，替换此前组面板并排布局。

SearchField 的六组代码/UI 和行为验证见 `tests/browser/search-field.spec.ts:149`、四件离线入口见 `tests/browser/offline-examples.spec.ts:5`；只导入 SearchField CSS 也会交付内部 Input/Button 样式。实际输入法全过程仍待平台验收，合成事件不替代真实操作。最新记录见[SearchField 结果](../../docs/plans/PLAN-20261115-015-model-unknown-search-field-OUTCOME.md)。

IconButton 五组宽窄屏、原生属性/名称/ref、忙碌/形状/粗指针验证见 `tests/browser/icon-button.spec.ts:12`，最新结果见[IconButton 结果](../../docs/plans/PLAN-20261115-016-model-unknown-icon-button-OUTCOME.md)。

ButtonGroup 的五组代码/UI、原生焦点/表单、RTL 边角、pending=0、滚动与粗指针验证见 `tests/browser/button-group.spec.ts:12`、最新[ButtonGroup 结果](../../docs/plans/PLAN-20261116-001-model-unknown-button-group-OUTCOME.md)。

Link 五组代码/UI 的原生导航、宿主取消、新窗口、下载和主题见 `tests/browser/link.spec.ts:105`；七件离线入口在 `tests/browser/offline-examples.spec.ts:5`。完整 55 项浏览器验证及示例深色背景修复见[Link 结果](../../docs/plans/PLAN-20261116-002-model-unknown-link-OUTCOME.md)。

Icon 五组代码/UI、图形名称/装饰、尺寸描边、颜色/主题和按钮组合见 `tests/browser/icon.spec.ts:9`、`:77`；八件离线入口在 `tests/browser/offline-examples.spec.ts:5`。61 项浏览器和 12 项工具通过，实际端口与复审过程见[Icon 结果](../../docs/plans/PLAN-20261116-003-model-unknown-icon-OUTCOME.md)。

Text 五组代码/UI、语义/ref、区域字阶/密度、换行、完整内容和摘要展开见 `tests/browser/text.spec.ts:9`、`:101`；九件离线入口在 `tests/browser/offline-examples.spec.ts:5`。68 项浏览器和 12 项工具通过，具体过程见[Text 结果](../../docs/plans/PLAN-20261116-004-model-unknown-text-OUTCOME.md)。

Heading 四组代码/UI、六级语义/独立字号、ref、逻辑对齐/RTL和截断展开见 `tests/browser/heading.spec.ts:9`、`:75`；十件离线入口在 `tests/browser/offline-examples.spec.ts:5`。74项浏览器、12项工具与九种非法层级SSR单元通过，详情见[Heading结果](../../docs/plans/PLAN-20261116-005-model-unknown-heading-OUTCOME.md)。

Stack 五组代码/UI、原生语义、逐断点/焦点、嵌套和按钮约束见 `tests/browser/stack.spec.ts:9`、`:34`、`:79`、`:111`；十一个离线入口在 `tests/browser/offline-examples.spec.ts:5`。82项浏览器和15项工具通过，详情见[Stack结果](../../docs/plans/PLAN-20261116-006-model-unknown-stack-OUTCOME.md)。

Grid四组代码/UI、真实断点/焦点、自动列与极窄容器、模式切换、RTL和控件尺寸见 `tests/browser/grid.spec.ts:13`、`:28`、`:45`、`:80`、`:94`、`:111`。十二个离线入口已验证；91项浏览器和15项工具通过，详情见[Grid结果](../../docs/plans/PLAN-20261116-007-model-unknown-grid-OUTCOME.md)。

Divider语义/命名/ref/Tab、label/inset/竖线/RTL、长标签与样式隔离见 `tests/browser/divider.spec.ts:9`、`:31`、`:61`、`:69`，四组宽窄屏在第87行；十三个离线入口通过。v0.0.13完整98项浏览器/15工具及版本一致性验收见[结果](../../docs/plans/PLAN-20261116-008-model-unknown-divider-OUTCOME.md)。

Image四组代码/UI入口 `examples/basic/014-image.tsx:34`；className/style作用框架，原生属性/ref属于img，imageStyle可覆盖对象位置。缓存先失败、资源变化、旧错误隔离、原生选图、几何/主题和宽窄屏在 `tests/browser/image.spec.ts:23`、`:46`、`:60`、`:73`、`:92`、`:114`。十四个离线入口通过；v0.0.14完整107浏览器/15工具验收见[结果](../../docs/plans/PLAN-20261116-009-model-unknown-image-OUTCOME.md)。

Avatar四组入口 `examples/basic/015-avatar.tsx:34`，字素/SSR、恢复/ref、尺寸/形状/主题、宿主键盘与真实触屏、宽窄屏在 `tests/browser/avatar.spec.ts:10`、`:27`、`:40`、`:60`、`:78`。触屏tap在独立例子中验证，避免综合fixture刻意固定宽容器造成的视口平移。十五个离线入口通过；v0.0.15完整114浏览器/15工具验收见[结果](../../docs/plans/PLAN-20261116-010-model-unknown-avatar-OUTCOME.md)。

Badge入口 `examples/basic/016-badge.tsx:32`；原生属性/静态语义、计数边界/完整辅助文本、宿主键盘、外观/主题、长文本与触屏、四组宽窄屏见 `tests/browser/badge.spec.ts:8`、`:21`、`:38`、`:47`、`:68`、`:81`。十六个离线入口通过，v0.0.16完整122浏览器/15工具/25 SSR验收见[结果](../../docs/plans/PLAN-20261116-011-model-unknown-badge-OUTCOME.md)。

Tag入口 `examples/basic/017-tag.tsx:33`，静态/自动名称、键值/事件隔离、取消/禁用/表单、Tab/RTL、样式、真实触屏/焦点和四组宽窄屏见 `tests/browser/tag.spec.ts:6`、`:17`、`:28`、`:44`、`:52`、`:66`、`:81`。十七个离线入口通过；v0.0.17完整131浏览器/15工具/29 SSR验收见[结果](../../docs/plans/PLAN-20261116-012-model-unknown-tag-OUTCOME.md)。

Textarea入口 `examples/basic/018-textarea.tsx:33`；原生表单/ref/输入法事件、尺寸/宽度/字体、reset/清理/回退、样式与四组宽窄屏见 `tests/browser/textarea.spec.ts:6`、`:25`、`:35`、`:54`、`:62`、`:74`、`:81`、`:93`。十八个离线入口通过；v0.0.18完整142浏览器/15工具/31 SSR见[结果](../../docs/plans/PLAN-20261116-013-model-unknown-textarea-OUTCOME.md)。

Checkbox入口 `examples/basic/019-checkbox.tsx:33`；原生标签/表单/ref、reset/取消/禁用、受控/半选/flushSync、样式/RTL/高对比/触屏和四组宽窄屏见 `tests/browser/checkbox.spec.ts:6`、`:17`、`:26`、`:32`、`:42`、`:52`、`:60`、`:72`。十九个离线入口通过，v0.0.19完整验收见[结果](../../docs/plans/PLAN-20261116-014-model-unknown-checkbox-OUTCOME.md)。

RadioGroup入口 `examples/basic/020-radio-group.tsx:34`；原生键盘/ref、受控、动态项、同步reset/取消、必填/空键/隔离、卡片/方向/触屏及四组宽窄屏见 `tests/browser/radio-group.spec.ts:6`、`:16`、`:23`、`:31`、`:39`、`:56`、`:64`、`:71`、`:81`。二十个离线入口通过；完整验收见[结果](../../docs/plans/PLAN-20261116-015-model-unknown-radio-group-OUTCOME.md)。

Switch业务例子 `examples/basic/021-switch.tsx:43`，代码/界面分离见 `:31`，场景代码展开见 `:37`，预览外层见 `:170`。原生行为与四视口回归仍在 `tests/browser/switch.spec.ts:6`、`:16`、`:32`、`:46`、`:56`、`:64`、`:71`、`:77`；新设备视口、代码不随切换变化、PAD同时展示与离线/重试见 `tests/browser/switch-preview.spec.ts:7`、`:23`。最终184浏览器、15工具、51SSR及真实安装通过，见[实施结果](../../docs/plans/PLAN-20261116-017-model-unknown-switch-device-preview-OUTCOME.md)。其他20件保持原验收范围，按用户最新要求延期。

Select入口 `examples/basic/022-select.tsx:35`；原生名称/表单/ref、空值/'0'/禁用提交、同步reset/取消、受控/动态项/原生对照、列表键盘/required、样式/触控及四视口逐组见 `tests/browser/select.spec.ts:6`、`:15`、`:27`、`:35`、`:42`、`:52`、`:60`、`:69`、`:77`、`:82`、`:97`。22份离线HTML及完整199浏览器/15工具/66SSR通过，见[结果](../../docs/plans/PLAN-20261116-018-model-unknown-select-OUTCOME.md)。未新增设备预览外框。

用户最新约定（2026-11-16 19:16）：后续例子默认沿用022-select的简洁分组/左代码右UI风格，允许批量实现组件后统一补测试与回归；每功能保留计划、结果和版本记录。Switch页首已去掉重复说明，外框356→164px、首个代码419.8→164px，密度实现见 `examples/basic/021-switch.tsx:100`、`:106`、`:110`、`:125`，本次43项相关回归通过，见[结果019](../../docs/plans/PLAN-20261116-019-model-unknown-switch-header-OUTCOME.md)。

PasswordInput和DateInput均从各文件 `:33` 的Example进入，各四组保持Select的分组/代码与UI布局。密码原生表单/指针键盘/选区/受控拒绝见 `tests/browser/password-input.spec.ts:6`、`:18`、`:29`、`:37`，三端四视口 `:76`；日期原生表单/约束/reset/方向及三端例子见 `tests/browser/date-input.spec.ts:10`、`:18`、`:28`、`:47`、`:71`。24份离线HTML及223全量浏览器、最终22专项/15工具/103SSR通过；详见[批次结果](../../docs/plans/PLAN-20261116-020-model-unknown-password-date-input-OUTCOME.md)。

2026-11-17 04:55（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供：三份数据展示例子沿用Select分组风格，宽屏代码/UI并列，窄屏上下。真实0.0.46安装及三个基本用例通过，未扩跑全量/设备矩阵/截图；[结果](../../docs/plans/PLAN-20261117-004-model-unknown-data-foundations-OUTCOME.md)。

2026-11-17 05:59（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供：数值链路四份独立例子沿用Select分组风格，宽屏代码/UI并列，窄屏上下。必要格式化、真实安装和四项基本浏览器通过，末轮只复验修改后的Statistic；未扩跑全量/设备矩阵/截图。[结果](../../docs/plans/PLAN-20261117-006-model-unknown-numeric-display-OUTCOME.md)。

## 2026-11-17 06:42 高优组件

| 使用任务 | 独立源文件 | 演示入口 |
| --- | --- | --- |
| 展开筛选与非模态说明 | [048-popover.tsx](048-popover.tsx) | `/popover` |
| 模态编辑与关闭确认 | [049-dialog.tsx](049-dialog.tsx) | `/dialog` |
| 操作说明与键盘阅读 | [050-tooltip.tsx](050-tooltip.tsx) | `/tooltip` |

## 2026-11-17 06:51 高优组件

| 使用任务 | 独立源文件 | 演示入口 |
| --- | --- | --- |
| 三端报告列表、筛选与跨页选择 | [051-data-table.tsx](051-data-table.tsx) | `/data-table` |

## 2026-11-17 07:00 高优组件

| 使用任务 | 独立源文件 | 演示入口 |
| --- | --- | --- |
| 搜索选择与确认业务值 | [052-combobox.tsx](052-combobox.tsx) | `/combobox` |
| 搜索多选与移除标签 | [053-multi-select.tsx](053-multi-select.tsx) | `/multi-select` |
| 更多操作与菜单键盘 | [054-menu.tsx](054-menu.tsx) | `/menu` |

## 2026-11-17 07:06 高优组件

| 使用任务 | 独立源文件 | 演示入口 |
| --- | --- | --- |
| 侧栏详情与底部面板 | [055-drawer.tsx](055-drawer.tsx) | `/drawer` |
| 明确确认与宿主结果 | [056-confirm-dialog.tsx](056-confirm-dialog.tsx) | `/confirm-dialog` |

## 2026-11-17 07:11 高优组件

| 使用任务 | 独立源文件 | 演示入口 |
| --- | --- | --- |
| 选择附件与宿主上传状态 | [057-file-upload.tsx](057-file-upload.tsx) | `/file-upload` |

## 2026-11-17 07:16 高优组件

| 使用任务 | 独立源文件 | 演示入口 |
| --- | --- | --- |
| 宿主通知队列与暂停计时 | [058-toast-region.tsx](058-toast-region.tsx) | `/toast-region` |

## 复制多视图示例

数值和图文示例使用同目录的 `shared/views.css`。复制带照片的示例时一并复制 `shared/homes.ts` 和 `shared/photos/`，让打包器把 WebP 导入为 URL。本仓库的示例直接内联图片，不依赖在线图片服务。

示例照片来自 Unsplash，按 [Unsplash License](https://unsplash.com/license) 使用。[客厅](https://images.unsplash.com/photo-1600210492486-724fe5c67fb0) · [楼梯](https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea) · [起居室](https://images.unsplash.com/photo-1600607687939-ce8a6c25118c) · [露台](https://images.unsplash.com/photo-1600573472591-ee6b68d14c68) · [餐厅](https://images.unsplash.com/photo-1600607687920-4e2a09cf159d)。房源名称、价格、通勤、环境分与位置均为虚构，图片与实际楼盘无关。

## 从一个数据源组合多个视图

让应用持有原始记录、筛选条件和已选 key。把当前可见的 `rows` 和 `columns` 传给需要的组件。每个入口都有同路径的 `/style.css`，单独导入即可。原始行需要唯一的字符串 `key`，数据字段允许字符串、有限数值、布尔或 null。外部 JSON 先用 `block-ui/data-table/protocol` 的 `parseDataTableData(unknown)` 校验，业务约束和可加载的资源地址由应用检查。

| 需求 | 公开入口与用法 | 可运行示例 |
| --- | --- | --- |
| 按列核对 | `block-ui/data-table` 的 `DataTable` 支持 `selectionMode="multiple"`、`selectedKeys`、`onSelectionChange(keys)`、`getRowLabel(row)` | [联动选择](073-numeric-views.tsx) |
| 逐条看记录 | `block-ui/data-table/cards` 的 `DataTableCards` 与 `block-ui/data-table/list` 的 `DataTableList` 直接接收相同的行列 | [筛选和切换](070-data-table-views.tsx) |
| 看数值 | `block-ui/data-table/chart` 的 `DataTableChart` 接受 `kind`、`labelField`、`valueField`，用 `selectedKey` 和 `onSelect(key)` 控制当前项 | [折线、柱状、饼图](073-numeric-views.tsx) |
| 看图片 | `block-ui/data-table/gallery` 的 `DataTableGallery` 接受 `layout`（album、masonry、list）、`imageField`、`titleField`、可选 `altField` 与 `descriptionField`。用 `onPreview(row)` 打开大图，`renderFooter(row)` 加入操作 | [收藏和预览](074-gallery-views.tsx) |

```tsx
import { DataTableGallery } from 'block-ui/data-table/gallery';
import 'block-ui/data-table/gallery/style.css';

const rows = [{ key: 'a', name: '朝南卧室', photo: '/room.webp', note: '可看到花园' }];
const columns = [{ key: 'title', title: '名称', field: 'name' }] as const;
export function Photos() {
  return <DataTableGallery rows={rows} columns={columns} imageField="photo"
    titleField="name" descriptionField="note" layout="album" />;
}
```

**相册在窄栏中的布局**　相册以描边和留白区分每套图文，圆角可通过 `--bu-radius-lg` 调整。相册自动分列，每列至少 15rem，容器更窄时退为一列。瀑布流按原图比例排布，窄栏从两列减为一列。图文列表按行排列。每个页脚获得本条记录正文的可用宽度，给按钮组预留换行空间。传入 `className` 添加实例样式，可用 `--bu-text`、`--bu-muted`、`--bu-border`、`--bu-radius-md` 调整默认颜色和圆角。传入 `onPreview` 且图片地址非空时，图片成为名为“预览 小区名”的按钮，名称中的小区名取自 `titleField`。无地址时仅显示图片回退内容。

嵌入聊天消息时，导出可直接渲染的 React 组件。保留已有宿主的 React 根节点，将 `createRoot` 限定在独立示例入口。把应用样式限定到自己的根元素，容器宽度可能远小于浏览器视口。组件收到新的数据或用户切换视图时，请按稳定 key 关联记录。

## 将房源比较应用嵌入一条聊天消息

在已安装 React 19 和 block-ui 的应用中，复制 `shared/` 下的四个文件。入口是 [HouseComparison.tsx](shared/HouseComparison.tsx)，它会引用 [house-model.ts](shared/house-model.ts)、[house-types.ts](shared/house-types.ts) 和 [house-comparison.css](shared/house-comparison.css)。打包器需要能处理 CSS 导入。无需复制演示页面、照片、聊天外框或 `createRoot`。本库尚未发布，可在仓库运行 `pnpm examples:build`，再将生成的 `.artifacts/block-ui-0.0.82.tgz` 装入消费项目。

```tsx
import { HouseComparison } from './shared/HouseComparison.js';
import type { Home } from './shared/house-types.js';

export function HousingMessage({ messageId, homes }: { messageId: string; homes: readonly Home[] }) {
  return <article aria-label="房源分析">
    <HouseComparison key={messageId} homes={homes} />
  </article>;
}
```

- **输入**　传入同一币种、同一通勤目的地的记录。每条记录有唯一稳定的字符串 `key`，另有小区名 `name`、户型 `rooms`、总价 `price`（万元）、面积 `area`（㎡）、通勤 `commute`（分钟）、环境分 `environment`（0 至 100）、周边说明 `nearby`、图片 `photo` 和替代文本 `alt`。示意坐标 `x`、`y` 是从左上角起的横纵百分比，范围为 0 至 100。可参考[五条示例记录](shared/homes.ts)。宿主在传入前检查字段、数值范围、非负有限的时间与价格及可访问的图片地址。
- **状态**　同一组件在多个视图之间保留筛选、偏好和勾选。筛选外的已选项暂不参与对比，放宽条件后恢复。更换消息时用新的 React key 建立独立状态。不接收或执行模型返回的脚本，聊天系统只需将经检查的数据传给已安装的组件。选择不会自动发送消息。
- **评分**　价格分采用整批房源最低总价除以当前总价再乘 100，最低价计 100 分。交通分为 100 减通勤分钟，最低 0 分。环境分由记录提供。三项按相对权重计算均值，默认 40、35、25，全零按等权。保留一位小数后降序排列，同分优先低价。面积单独作为筛选条件。调整筛选不会改变剩余房源的分数。
- **边界**　位置图是离线绘制的虚构街区，仅演示少量点位的相对位置，不能用于真实导航。替换真实数据时应同步替换底图和地标。评分仅演示如何按用户偏好比较记录。

[示例入口](075-house-comparison.tsx)用同一组件在不同消息宽度中预览。运行 `pnpm demo` 后打开 `/house-comparison`，或双击 `examples/html/house-comparison.html`。

### 将选择交给聊天宿主

浏览和本地对比沿用上面的写法。需要继续对话时，给组件传入 [`onRequestAnalysis`](shared/HouseComparison.tsx#L196)。宿主可通过闭包关联原始消息，在回调中追加对话或调用已有的会话接口。下面的 `ask` 由宿主提供。

```tsx
import { HouseComparison, type HouseAnalysisRequest } from './shared/HouseComparison.js';
import type { Home } from './shared/house-types.js';

type Props = {
  messageId: string;
  homes: readonly Home[];
  ask: (messageId: string, request: HouseAnalysisRequest) => Promise<void>;
};

export function InteractiveHousingMessage({ messageId, homes, ask }: Props) {
  return <HouseComparison key={messageId} homes={homes}
    onRequestAnalysis={request => ask(messageId, request)} />;
}
```

勾选「滨河公馆」和「松庭里」，保留默认设置，点击「让 Agent 进一步分析」。[组件传给宿主的快照](shared/HouseComparison.tsx#L220)如下。

```json
{
  "homeIds": ["pine", "river"],
  "filters": { "budget": 600, "area": 60, "commute": 60 },
  "weights": { "price": 40, "transit": 35, "environment": 25 }
}
```

- **选择范围**　至少两套当前符合条件的已选房源才能提交。`homeIds` 按本轮综合排名排列，不含筛选外的已选项、照片或地址。`budget` 为总价上限（万元），`area` 为面积下限（㎡），`commute` 为通勤上限（分钟）。三项权重为原始滑杆值，全零时仍传三个 0。
- **等待与重试**　回调可以同步完成，也可以返回 `Promise<void>`。等待期间按钮禁用，用户仍能修改下一轮选择。抛错或拒绝后组件提示失败，用户核对后可再次点击，提交当时的新快照。每次确认都可开始新一轮。接入服务时，宿主负责校验消息归属和房源有效性、超时、重试去重及回复展示。
- **演示边界**　[聊天宿主](075-house-comparison.tsx#L58)调用[本地模拟分析](shared/house-analysis.ts#L32)，从整批房源计算分数，再对比所选项。第一名领先时，说明相对第二名加权分差最大的指标。前几名同分时说明低价优先。本地示例不请求网络，历史轮次仅保留在当前页面，重新加载后清空。`house-analysis.ts` 仅供示例宿主使用，单独嵌入仍只需前述四个文件。
