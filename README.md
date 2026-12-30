# block-ui

文档更新于 2026-12-30 10:13（Asia/Shanghai）。模型为 Codex，基于 GPT-6，完整模型 ID 未提供。当前 **v0.0.82，67/92 目录组件**。运行 `pnpm demo` 后打开终端显示的地址，或用浏览器打开生成的 `examples/html/index.html`。

v0.0.82 更新了四个基础组件及其[独立示例](examples/basic/README.md)。在 `/card` 收藏报告，观察按钮选中状态。在 `/search-field` 输入「月度」并按 Enter，点击「清空」后可以接着输入。也可打开 `/button` 比较主次操作，或在 `/input` 试用邮箱校验。

v0.0.81 更新相册卡片、房源筛选和排名。点击「筛选与权重」分别调整条件和偏好，切到「排名」可逐项比较价格、交通和环境得分。

在[聊天房源应用](examples/basic/075-house-comparison.tsx)中勾选「松庭里」和「滨河公馆」，点击「让 Agent 进一步分析」。默认权重下松庭里领先。将价格和环境权重调到 0，保留交通权重，再次提交，查看两轮结论为何不同。每轮都能展开查看提交数据。五套房源为虚构记录，分析在本地完成，断网可用。见[接入说明](examples/basic/README.md#将房源比较应用嵌入一条聊天消息)和[回调示例](examples/basic/README.md#将选择交给聊天宿主)。

| 场景 | 入口 | 主要操作 |
| --- | --- | --- |
| [聊天内的房源比较](examples/basic/075-house-comparison.tsx) | `/house-comparison` | 筛选、对比、提交偏好，查看模拟 Agent 的分析 |
| [数据集合](examples/basic/070-data-table-views.tsx) | `/data-table-views` | 同一查询在表格、卡片和列表间切换 |
| [数值分析](examples/basic/073-numeric-views.tsx) | `/numeric-views` | 同一月份在表格、折线、柱状和饼图中联动 |
| [图文集合](examples/basic/074-gallery-views.tsx) | `/gallery-views` | 切换相册、瀑布流、图文列表，保留收藏 |

运行 `pnpm examples:build` 后，可离线打开 `examples/html/index.html`。

v0.0.78 运行 `pnpm demo` 后打开 `/gallery-views`。[房源相册、瀑布流与图文列表](examples/basic/074-gallery-views.tsx)通过 `block-ui/data-table/gallery` 的 `DataTableGallery` 和同路径 `/style.css` 展示图文。传入同一份行列数据和 `imageField`、`titleField`，用 `layout` 切换 `album`、`masonry`、`list`。可选 `descriptionField`、`altField`、`onPreview(row)`、`renderFooter(row)`。图片地址应由宿主审核。

v0.0.77 运行 `pnpm demo` 后打开 `/numeric-views`。[看房量的表格与三种图表](examples/basic/073-numeric-views.tsx)演示了 `block-ui/data-table/chart` 的 `DataTableChart`。导入同路径的 `/style.css`，给同一份表格数据指定 `kind`（`line`、`bar` 或 `pie`）、`labelField` 和 `valueField`。用 `selectedKey` 和 `onSelect(key)` 联动。空值作为缺失保留，饼图只接受非负且有正值的集合。

v0.0.76 运行 `pnpm demo` 后打开 `/data-table-views`。[同一份数据切换表格、卡片与列表](examples/basic/070-data-table-views.tsx)使用 `parseDataTableData` 校验一次，搜索一次，用 `<DataTableList {...data} />` 展示连续列表。独立导入 `block-ui/data-table/list` 的具名导出和 `block-ui/data-table/list/style.css`。第一列为主字段，缺失值由 `emptyCell` 指定，空集合用 `emptyContent`。

v0.0.75 新增报告选择示例，用同一份模拟 LLM JSON 显示表格或卡片、生成选择项并向宿主提交报告 ID。运行 `pnpm demo` 后打开终端地址下的 `/llm-report-selection`，或运行 `pnpm examples:build` 后打开 `examples/html/llm-report-selection.html`。[示例源码](examples/basic/072-llm-report-selection.tsx)

v0.0.74 的 Button 和 IconButton 六款机械键帽采用从正上方朝使用者偏 15° 的视角。运行 `pnpm demo` 后打开终端地址下的 `/button-keycaps`，或运行 `pnpm examples:build` 后打开 `examples/html/button-keycaps.html`。[键帽用法](docs/design/button-20261120-keycaps.md) · [独立示例](examples/basic/071-button-keycaps.tsx)

v0.0.72 为 DataTable 增加共享数据协议和独立卡片视图。运行 `pnpm demo` 后打开终端地址下的 `/data-table-views`，或运行 `pnpm examples:build` 后打开 `examples/html/data-table-views.html`。[数据协议](docs/design/data-table-20261118-data-protocol.md) · [示例源码](examples/basic/070-data-table-views.tsx)

v0.0.71 完成表格默认样式改版，示例覆盖三端报告列表和基础表格。[报告列表](http://127.0.0.1:4173/data-table) · [基础表格](http://127.0.0.1:4173/table) · [表格设计](docs/design/table-20261118-redesign.md)

v0.0.70 交付的 DatePicker、DateRangePicker 支持独立导入、地区输入、ISO 表单和键盘日历。[日期结果](docs/plans/PLAN-20261117-017-model-unknown-date-pickers-OUTCOME.md) · [应用布局与移动导航](docs/plans/PLAN-20261117-016-model-unknown-application-navigation-OUTCOME.md)

此前五组件与综合示例修复导航失焦、同步重置和 ISO 周号，通过 38 项工具、真实包消费及 52 项相关浏览器检查。[循环复审](docs/plans/PLAN-20261117-019-model-unknown-five-component-review-OUTCOME.md)

浮层复核修复已合并，保留本分支全部组件及 v0.0.61；逐条复现和修复依据见[复核结果](docs/plans/PLAN-20261117-010-model-unknown-overlay-review-fixes-OUTCOME.md)。

v0.0.65 的 FilterBar 评审修复已完成：异步移除条件保留焦点接续，已应用名称作为独立生效条件展示，清空草稿后仍可一键清空筛选。真实消费及 21 项相关浏览器验证通过，见[修复结果](docs/plans/PLAN-20261117-014-model-unknown-filter-bar-review-OUTCOME.md)。

新组件入口：运行 `pnpm demo` 后打开 `/filter-bar`、`/data-list-panel`、`/detail-panel`、`/edit-form-panel`。综合流程在 **`/report-workflow`**，对应 [063-report-workflow.tsx](examples/basic/063-report-workflow.tsx)；离线运行先执行 `pnpm examples:build`，再打开 `examples/html/report-workflow.html`。流程使用本地数据，串起筛选、排序/分页/选择、侧栏详情、编辑、确认保存和结果通知，刷新页面恢复初始状态。接口边界见 [API 说明](docs/design/page-compositions-20261117-api.md)。

独立导入的普通 React 组件库。Markdown 宿主通过通用 React 能力消费本库；组件注册、包与 CSS 加载、流式和编辑事务由宿主负责，不提供专用作者协议或适配层。完整设计覆盖 92 项组件，当前已交付 Button、Input、Card、SearchField、IconButton、ButtonGroup、Link、Icon、Text、Heading、Stack、Grid、Divider、Image、Avatar、Badge、Tag、Textarea、Checkbox、RadioGroup、Switch、Select、PasswordInput、DateInput、NumberInput、TimeInput、FormField、Form、Breadcrumb、Tabs、Pagination、NavList、Accordion、PageHeader、Spinner、Skeleton、Progress、Alert、EmptyState、ErrorState、List、DescriptionList、Table、NumberText、PriceText、TrendIndicator、Statistic、Popover、Dialog、Tooltip、DataTable、Combobox、MultiSelect、Menu、Drawer、ConfirmDialog、FileUpload、ToastRegion、FilterBar、DataListPanel、DetailPanel、EditFormPanel、AppShell、BottomNav、ActionSheet、DatePicker、DateRangePicker 和可扩展工程结构。

本次高优组件可直接查看；`pnpm demo` 启动全部示例，离线 HTML 由同一份 TSX 生成。原生浮层需要支持 Popover API/dialog 的现代浏览器；普通组件继续独立导入。

| 高优组件 | 独立源文件 | 演示入口 |
| --- | --- | --- |
| Popover | [048-popover.tsx](examples/basic/048-popover.tsx) | [预览](http://127.0.0.1:4173/popover) |
| Dialog | [049-dialog.tsx](examples/basic/049-dialog.tsx) | [预览](http://127.0.0.1:4173/dialog) |
| Tooltip | [050-tooltip.tsx](examples/basic/050-tooltip.tsx) | [预览](http://127.0.0.1:4173/tooltip) |
| DataTable | [051-data-table.tsx](examples/basic/051-data-table.tsx) | [预览](http://127.0.0.1:4173/data-table) |
| Combobox | [052-combobox.tsx](examples/basic/052-combobox.tsx) | [预览](http://127.0.0.1:4173/combobox) |
| MultiSelect | [053-multi-select.tsx](examples/basic/053-multi-select.tsx) | [预览](http://127.0.0.1:4173/multi-select) |
| Menu | [054-menu.tsx](examples/basic/054-menu.tsx) | [预览](http://127.0.0.1:4173/menu) |
| Drawer | [055-drawer.tsx](examples/basic/055-drawer.tsx) | [预览](http://127.0.0.1:4173/drawer) |
| ConfirmDialog | [056-confirm-dialog.tsx](examples/basic/056-confirm-dialog.tsx) | [预览](http://127.0.0.1:4173/confirm-dialog) |
| FileUpload | [057-file-upload.tsx](examples/basic/057-file-upload.tsx) | [预览](http://127.0.0.1:4173/file-upload) |
| ToastRegion | [058-toast-region.tsx](examples/basic/058-toast-region.tsx) | [预览](http://127.0.0.1:4173/toast-region) |

日期例子：`/date-picker`、`/date-range-picker`。显示格式与提交值分开；输入先形成草稿，失焦或 Enter 确认后才提交 ISO 日期。日历为 Gregorian；需要 SSR 一致时传相同的 `referenceDate`。

运行 `pnpm demo` 后访问 `/app-shell`、`/bottom-nav`、`/action-sheet`，综合例子为 `/workspace-workflow`；离线同名 HTML 使用同一份 TSX 生成。固定 BottomNav 的宿主须预留导航高度和安全区；ActionSheet 的动作只报告意图，异步结果由宿主确认。

Switch 的 `/switch` 页面顶部提供 **PC / 移动端 / PAD** 切换，分别套显示器、手机、平板外框；PAD 横竖屏同时显示，宽宿主并排。代码独立于设备视口、按场景展开；窄宿主先看可操作效果，再读代码。离线 `examples/html/switch.html` 使用同一份源码生成。其他组件的三端预览按用户要求延期，见 [TODO](docs/todos/TD-20261116-1657-001-component-device-previews.md)。

后续普通例子沿用 `/select` 的简洁任务分组及左代码右UI风格，窄屏上下排列；允许按批次实现多个组件，再统一补测试和回归。Switch页首已收紧，在1440px宿主上设备外框从356px提前至164px，见本次结果；不将设备预览样板作为所有例子的默认布局。

Button 普通用法（refreshReport 由网页提供）：

```tsx
import { Button } from 'block-ui/button';
import 'block-ui/button/style.css';

<Button onClick={refreshReport}>刷新报告</Button>
<Button variant="outline" style={{ color: '#6d28d9', borderRadius: 14 }}
  onClick={refreshReport}>刷新报告</Button>
```

机械键帽通过 `variant` 选择。`keycap.css` 已包含按钮基础样式。

```tsx
import { Button } from 'block-ui/button';
import 'block-ui/button/keycap.css';

<Button variant="keycap-classic" type="submit">保存</Button>
<Button variant="keycap-classic" tone="neutral" onClick={cancelEdit}>取消</Button>
```

`pnpm demo` 会构建、打包并在外部临时项目安装本库，在 `http://127.0.0.1:4173/` 提供示例首页，分别进入 `/button`、`/input`、`/card`、`/search-field`、`/icon-button`、`/button-group`、`/link`、`/icon`、`/text`、`/heading`、`/stack`、`/grid`、`/divider`、`/image`、`/avatar`、`/badge`、`/tag`、`/textarea`、`/checkbox`、`/radio-group`、`/switch`、`/select`、`/password-input`、`/date-input`、`/number-input`、`/time-input`、`/form-field`、`/form`、`/breadcrumb`、`/tabs`、`/pagination`、`/nav-list`、`/accordion`、`/page-header`、`/spinner`、`/skeleton`、`/progress`、`/alert`、`/empty-state` 和 `/error-state` 例子；`/fixture` 是自动化测试页。若 4173 已被占用，会自动选择空闲端口，打开终端打印的“示例入口”即可；已有服务继续运行。`pnpm verify` 包含源码检查、真实安装/类型/SSR/体积和 Playwright 浏览器回归，测试仍固定使用 4173，运行前需释放该端口。当前浏览器测试使用系统 Google Chrome；需已安装 Chrome，运行环境实测为 macOS 12/Chrome 150。没有公开发布 npm；接入其他网页时先 `pnpm build`、`pnpm --dir packages/core pack --pack-destination ../../.artifacts`，在网页项目用 pnpm 安装生成的 tgz。

Input 使用原生标签、值和事件；视觉尺寸叫 controlSize，原生 size 仍为数字：

```tsx
import { useState } from 'react';
import { Input } from 'block-ui/input';
import 'block-ui/input/style.css';

function QueryField() {
  const [query, setQuery] = useState('本月');
  return <>
    <label htmlFor="query">查询条件</label>
    <Input id="query" value={query} onChange={event => setQuery(event.currentTarget.value)} />
  </>;
}
```

SearchField 组合只需自己的 CSS，onSearch 由宿主提供，根不是 form：

```tsx
import { SearchField } from 'block-ui/search-field';
import 'block-ui/search-field/style.css';

<SearchField aria-label="搜索报告" onSearch={searchReports} allowClear />
```

完整例子按常见任务排列，源文件互不依赖，均有准备/运行/预期说明：

首页作为组件目录提供链接；每个独立示例先展示常用交互，再按相关外观、状态和主题分组。每组宽屏左侧代码、右侧实际 UI，窄屏上下排列；页面顶部可返回目录。

| 使用任务 | 源文件 | 仓库演示地址 |
| --- | --- | --- |
| 点击按钮触发操作，保留局部颜色/圆角例外 | [001-button.tsx](examples/basic/001-button.tsx) | `http://127.0.0.1:4173/button` |
| 填写表单，使用原生 label、约束与 FormData | [002-input.tsx](examples/basic/002-input.tsx) | `http://127.0.0.1:4173/input` |
| 阅读内容并操作，定制卡片部位与嵌套主题 | [003-card.tsx](examples/basic/003-card.tsx) | `http://127.0.0.1:4173/card` |
| 搜索报告，体验清空、状态与原生表单嵌入 | [004-search-field.tsx](examples/basic/004-search-field.tsx) | `http://127.0.0.1:4173/search-field` |
| 使用命名的图形按钮，比较方圆形和状态 | [005-icon-button.tsx](examples/basic/005-icon-button.tsx) | `http://127.0.0.1:4173/icon-button` |
| 组织动作集合，体验连体/状态/原生表单 | [006-button-group.tsx](examples/basic/006-button-group.tsx) | `http://127.0.0.1:4173/button-group` |
| 阅读报告，使用原生导航、新窗口和下载 | [007-link.tsx](examples/basic/007-link.tsx) | `http://127.0.0.1:4173/link` |
| 使用宿主图形、名称、描边与按钮组合 | [008-icon.tsx](examples/basic/008-icon.tsx) | `http://127.0.0.1:4173/icon` |
| 阅读正文、处理长文本与可展开摘要 | [009-text.tsx](examples/basic/009-text.tsx) | `http://127.0.0.1:4173/text` |
| 选择标题层级、独立字号和长标题展开 | [010-heading.tsx](examples/basic/010-heading.tsx) | `http://127.0.0.1:4173/heading` |
| 组织内容、响应式筛选和原生导航 | [011-stack.tsx](examples/basic/011-stack.tsx) | `http://127.0.0.1:4173/stack` |
| 固定列数与最小项宽自动布局 | [012-grid.tsx](examples/basic/012-grid.tsx) | `http://127.0.0.1:4173/grid` |
| 正文分段、带字与垂直/装饰分隔 | [013-divider.tsx](examples/basic/013-divider.tsx) | `http://127.0.0.1:4173/divider` |
| 图片比例、失败占位及资源恢复 | [014-image.tsx](examples/basic/014-image.tsx) | `http://127.0.0.1:4173/image` |
| 姓名缩写、照片恢复与装饰头像 | [015-avatar.tsx](examples/basic/015-avatar.tsx) | `http://127.0.0.1:4173/avatar` |
| 状态文字、未读清零与完整计数 | [016-badge.tsx](examples/basic/016-badge.tsx) | `http://127.0.0.1:4173/badge` |
| 受控筛选与独立移除、焦点恢复 | [017-tag.tsx](examples/basic/017-tag.tsx) | `http://127.0.0.1:4173/tag` |
| 原生多行表单、受控草稿与自动高度 | [018-textarea.tsx](examples/basic/018-textarea.tsx) | `http://127.0.0.1:4173/textarea` |
| 订阅表单、受控选择与真实半选 | [019-checkbox.tsx](examples/basic/019-checkbox.tsx) | `http://127.0.0.1:4173/checkbox` |
| 原生单选表单、受控清空与动态选项 | [020-radio-group.tsx](examples/basic/020-radio-group.tsx) | `http://127.0.0.1:4173/radio-group` |
| 二态设置、原生偏好与保存确认/失败 | [021-switch.tsx](examples/basic/021-switch.tsx) | `http://127.0.0.1:4173/switch` |
| 原生格式表单、周期筛选与动态选项 | [022-select.tsx](examples/basic/022-select.tsx) | `http://127.0.0.1:4173/select` |
| 密码原生表单、受控显隐与选区保留 | [023-password-input.tsx](examples/basic/023-password-input.tsx) | `http://127.0.0.1:4173/password-input` |
| 日期原生表单、范围联动与闰日 | [024-date-input.tsx](examples/basic/024-date-input.tsx) | `http://127.0.0.1:4173/date-input` |
| 精确数量、编辑草稿和金额原值 | [025-number-input.tsx](examples/basic/025-number-input.tsx) | `http://127.0.0.1:4173/number-input` |
| 发送时间、秒级与跨午夜窗口 | [026-time-input.tsx](examples/basic/026-time-input.tsx) | `http://127.0.0.1:4173/time-input` |
| 字段标签、说明、纠错与组 | [027-form-field.tsx](examples/basic/027-form-field.tsx) | `http://127.0.0.1:4173/form-field` |
| 原生数据、错误定位、确认与附件 | [028-form.tsx](examples/basic/028-form.tsx) | `http://127.0.0.1:4173/form` |
| 识别路径、返回上级与展开中间层级 | [029-breadcrumb.tsx](examples/basic/029-breadcrumb.tsx) | `http://127.0.0.1:4173/breadcrumb` |
| 分区阅读、键盘导航与保留编辑草稿 | [030-tabs.tsx](examples/basic/030-tabs.tsx) | `http://127.0.0.1:4173/tabs` |
| 翻阅结果、更改页大小与恢复越界页 | [031-pagination.tsx](examples/basic/031-pagination.tsx) | `http://127.0.0.1:4173/pagination` |
| 普通页面导航与独立展开子列表 | [032-nav-list.tsx](examples/basic/032-nav-list.tsx) | `http://127.0.0.1:4173/nav-list` |
| 分段阅读、单开/多开与编辑草稿 | [033-accordion.tsx](examples/basic/033-accordion.tsx) | `http://127.0.0.1:4173/accordion` |
| 组织标题、路径、状态与宿主操作 | [034-page-header.tsx](examples/basic/034-page-header.tsx) | `http://127.0.0.1:4173/page-header` |
| 忙碌状态与父级统一播报 | [035-spinner.tsx](examples/basic/035-spinner.tsx) | `http://127.0.0.1:4173/spinner` |
| 正文与成员区域的确定性占位 | [036-skeleton.tsx](examples/basic/036-skeleton.tsx) | `http://127.0.0.1:4173/skeleton` |
| 零值、未知总量与明确进度 | [037-progress.tsx](examples/basic/037-progress.tsx) | `http://127.0.0.1:4173/progress` |
| 持续提示、关闭意图与显式播报 | [038-alert.tsx](examples/basic/038-alert.tsx) | `http://127.0.0.1:4173/alert` |
| 首次无数据与筛选无结果 | [039-empty-state.tsx](examples/basic/039-empty-state.tsx) | `http://127.0.0.1:4173/empty-state` |
| 错误恢复、业务编号与宿主重试 | [040-error-state.tsx](examples/basic/040-error-state.tsx) | `http://127.0.0.1:4173/error-state` |

先执行 `pnpm install`、`pnpm demo`；示例不会联网处理业务。独立复制到其他 TSX 网页的方法与运行前提见[示例索引](examples/basic/README.md)。

也可以直接双击 **examples/html/index.html**，选择组件；每个 HTML 已内嵌脚本和样式，可离线打开，不需要服务器。当前工作区已生成；新检出或修改源码后运行：

```sh
pnpm install
pnpm examples:build
```

生成目录为 `examples/html/`，不提交构建产物；TSX 是唯一维护来源。离线构建依据 `scripts/verify-consumer.mjs:51`，二十一个 file:// 例子已经在断网模式下验证交互，见 `tests/browser/offline-examples.spec.ts:5`。

## 开发

使用 Node.js 22+ 和 pnpm 12.3.4；当前验证机 Node.js 24.14.1。执行：

```sh
pnpm install
pnpm check
```

`packages/core` 是发布包，`scripts` 是开发期构建与依赖检查，`tests` 保存有价值的回归场景。TypeScript 保留 ESM 模块边界，CSS 独立交付；只有 React 是 peer，开发工具不进入运行时包。当前包名 block-ui 仅用于本地 pack 消费，未发布。

## 主题与架构

组件 CSS 自带默认值；可选 `block-ui/theme.css` 在 `[data-bu-theme="light"]` / `[data-bu-theme="dark"]` 作用域下统一 tokens。主题影响区域，组件变量只影响实例；无需 ThemeProvider。compact/comfortable 密度和 soft 风格使用独立 data 属性。

普通 style 保留正常行内样式优先级；需要控制 hover/disabled 时使用公开组件变量，例如 `style={{ '--bu-button-fg': '#6d28d9', '--bu-button-hover-fg': '#5b21b6' }}`。变量在根重置、主题继续继承，Button CSS 依据 `packages/core/src/actions/button/style.css:2`；Input 对应 `packages/core/src/forms/input/style.css:2`。Button 的 radius 数字写成普通 `borderRadius: 14`，CSS 变量值需要带单位 `'14px'`。

层级、功能域与包边界分别管理。组件以 `component.meta.json` 声明 ID、层级、直接视觉依赖和预算；依赖检查解析实际 TS/TSX（含类型引用和静态动态 import）与 CSS @import，拒绝向上、循环、未声明依赖和跨组件私有路径。全目录不进入浏览器。

详细说明：[设计](docs/design/component-system-20261115-detailed-design.md)、[Markdown 协议](docs/design/markdown-components-20261115-protocol.md)、[交接](docs/HANDOFF.md)、[阶段索引](docs/plans/INDEX.md)。

## 当前验证与扩展入口

v0.0.23基线已通过15项工具、199项Chrome浏览器、66项SSR边界、真实tgz安装/版本、消费类型、SSR/hydration与依赖检查，见[实施结果](docs/plans/PLAN-20261116-018-model-unknown-select-OUTCOME.md)。该基线22件与103组场景；Select完整JS+CSS gzip **1,669 bytes**，二十二件组合 **15,491 bytes**。Select四组在PC/移动/PAD横竖屏均验收，原生表单/reset/键盘与空值边界见[设计](docs/design/select-20261116-api.md)。其他组件的设备切换预览继续延期，不能用新组件结果替代旧组件未验收范围。默认4173及用户服务保留，本次使用自己的53999。

当前仅验证 React 19.3.1/TypeScript 5.9.3/Chrome 150；peer 范围为 React 19，其他版本及浏览器尚无测试矩阵。SearchField 的 composition/229 路径已模拟验证，真实操作系统输入法全过程尚未验证。Markdown runtime、其余主要组件、图表和高层区块尚未完成。新增组件请从[扩展指南](CONTRIBUTING.md)和已有样板开始，不要求为未用的层创建框架。

v0.0.24仅收紧Switch示例页首，15工具/66SSR及43项相关浏览器回归通过，核心体积不变；见[本次结果](docs/plans/PLAN-20261116-019-model-unknown-switch-header-OUTCOME.md)。

v0.0.26批次为24件/111组：PasswordInput、DateInput的四组例子分别从 `examples/basic/023-password-input.tsx:33`、`examples/basic/024-date-input.tsx:33` 进入，继续沿用Select风格。15工具、103SSR、真实0.0.26安装、223全量浏览器和最终22专项通过；最后只调整日期测试隔离与指针命中。PasswordInput/DateInput完整gzip分别3,763/1,590 bytes，24件组合17,003 bytes；验证过程、边界与原生选区修复见[批次结果](docs/plans/PLAN-20261116-020-model-unknown-password-date-input-OUTCOME.md)。

当前28件/127组，四个表单组件各四组Select风格独立例子。NumberInput草稿与完整十进制业务值分开，显示格式不改提交值；TimeInput不推断日期/时区，FormField显式应用关联属性，Form保留原生FormData与提交来源。接口与边界见[NumberInput](docs/design/number-input-20261116-api.md)、[TimeInput](docs/design/time-input-20261116-api.md)、[FormField](docs/design/form-field-20261116-api.md)、[Form](docs/design/form-20261116-api.md)。本批次交付后按用户要求暂停，不继续新组件。

本批次完整JS+CSS gzip：NumberInput 5,475、TimeInput 1,583、FormField 1,411、Form 1,370 bytes；28组件组合21,813 bytes。所有结果仍限定于项目已验证的React/TS/Chrome环境。
