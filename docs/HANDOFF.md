# block-ui 开发交接

## 三类多视图与聊天房源应用已交付

更新于 2026-12-27 06:39（Asia/Shanghai）。Codex，基于 GPT-6，完整模型 ID 未提供。WORKTREE 基准为 `9002db5805473d33c9587c8dc294a6887e1f88ef`，房源应用、文档与验证由包含本节的提交固定。工作分支 main，用户原有 `GOAL.md` 修改单独保留。未推送或发布。包版本 v0.0.79。

### 查看与复用

运行 `pnpm demo`，根据终端给出的地址打开 `/house-comparison`。本次本地预览使用 127.0.0.1 的 4174 端口，给自动化检查预留 4173。运行 `pnpm examples:build` 后可在 `examples/html/index.html` 断网使用。页面以一条模拟对话承载可直接操作的应用，选择和权重只存在当前组件实例中。

- 数据集合 `/data-table-views` 使用[列表](../packages/core/src/data/data-table-list/DataTableList.tsx#L12)，切换表格、卡片和列表不丢筛选。提交 `200cdb2d633e3d3fd814cf4e3d876a2378d8e663`。[结果](plans/PLAN-20261227-001-model-unknown-collection-views-OUTCOME.md)
- 数值分析 `/numeric-views` 使用[图表](../packages/core/src/data/data-table-chart/DataTableChart.tsx#L81)，表格、折线、柱状、饼图共用月份。提交 `00b6fa8e3aa5882382e430480b740616eb865903`。[结果](plans/PLAN-20261227-002-model-unknown-numeric-views-OUTCOME.md)
- 图文集合 `/gallery-views` 使用[图库](../packages/core/src/data/data-table-gallery/DataTableGallery.tsx#L24)，相册、瀑布流和图文列表保留收藏。提交 `9002db5805473d33c9587c8dc294a6887e1f88ef`。[结果](plans/PLAN-20261227-003-model-unknown-gallery-views-OUTCOME.md)
- [房源应用](../examples/basic/shared/HouseComparison.tsx#L178)由独立 Agent 基于公开示例编写。[数据类型](../examples/basic/shared/house-types.ts#L2)、[评分逻辑](../examples/basic/shared/house-model.ts#L16)和局部样式可随组件复制。聊天页的[挂载位置](../examples/basic/075-house-comparison.tsx#L33)与业务组件分开。[接入说明](../examples/basic/README.md#将房源比较应用嵌入一条聊天消息) · [结果](plans/PLAN-20261227-004-model-unknown-house-comparison-OUTCOME.md)

### 验证与剩余边界

最终版本通过 pnpm check（44 项工具与单元测试）、pnpm verify:consumer 和 86 项定向 Chrome 检查。另在空白消费项目复制四个应用文件做严格类型检查，解压本地分发包后断网逐页验证。源码见 `tests/browser/house-comparison.spec.ts` 和 `tests/tooling/house-model.test.mjs`。本地生成的 `.artifacts/block-ui-0.0.79-housing.zip` 含安装包、应用、四个入口及离线页面，不进版本库。

本次未发现需新增跟踪的未解决缺陷。视口、触屏为模拟，未做实体设备或全浏览器认证。模型生成数据、房源、价格和位置均为演示，不涉及真实楼盘服务、地图服务或消息回传。以后接入具体聊天宿主时，先核对数据来源、坐标和选择去向，参考[选择与提交讨论](reports/20261227-0608-agent-selection-and-chat-apps.md)。既有三端预览与界面事项仍见 [TODOS](TODOS.md)，未扩大其范围。

## DataTable 数据协议与独立卡片视图

- 更新于 2026-11-18 04:31（Asia/Shanghai）。模型为 Codex，基于 GPT-6，完整模型 ID 未提供。当前 v0.0.72，67/92 目录组件及一款 DataTable 卡片视图。基准为 `990690e2cdd3b64aea8404c2f7ae7f2f117865f4`，实现由包含本节的提交固定。
- 业务宿主可先用 `parseDataTableData` 校验行、列和值，再把同一份结果展开传给 `DataTable` 或 `DataTableCards`。新增视图按协议添加独立包子路径、CSS 和 `C059-<名称>` 元数据。[协议设计](design/data-table-20261118-data-protocol.md)
- `pnpm demo` 后打开 `/data-table-views`，同源 HTML 位于 `examples/html/data-table-views.html`。38 项工具、真实包消费及 70 项 Chrome 检查通过。独立卡片的 JS/CSS gzip 合计 933 字节。[验证结果](plans/PLAN-20261118-003-model-unknown-data-table-views-OUTCOME.md)

## 表格界面改版已交付

- 更新于 2026-11-18 03:58（Asia/Shanghai）。模型为 Codex，基于 GPT-6，完整模型 ID 未提供。当前 v0.0.71，67/92 组件，基准为 `2e089b5a67d80d783f19764763c1a53e41d36285`，实现由包含本节的提交固定。
- `/data-table` 使用真实组件实现三端报告列表和状态预览，`/table` 前置明细、草稿和归档内容。两份离线 HTML 已生成。报告数据和列优先级在示例宿主，公共样式覆盖紧凑选择列、数字与排序表头。
- 38 项工具、真实 0.0.71 包消费与 41 项相关 Chrome 验证通过。另验两个页面离线使用及实例边框覆盖。其他组件的界面确认沿用原事项。[设计](design/table-20261118-redesign.md) · [验证结果](plans/PLAN-20261118-002-model-unknown-table-ui-implementation-OUTCOME.md) · [界面确认](todos/TD-20261117-0317-001-interface-confirmation.md)

## 当前交接：五组件与最终 review-fix-loop 完成

- 更新：2026-11-17 12:53（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。当前v0.0.70、67/92组件、228组例子。AppShell/BottomNav/ActionSheet为 `07b50ede580753e57651df18e46ce2c6e05ba4e8`，日期两件为 `a280bd95ea6c71c396df0d848bcdcacab5e468a6`；最终复审为WORKTREE，基准 `a2fd8198c718b381f804936a1b39f61ed98ed071`，固定实现为包含本节的提交。
- 用户明确本库保持普通React组件库。未提交的Markdown专用包/协议接线已撤下，旧TODO已取消归档；取消记录已提交a2fd819。注册、包/CSS加载、流式/编辑事务由宿主通用能力负责，真实live-markdown工作区未改，GOAL未改。
- 五组件及064–069六份独立例子完成，工作台连接导航、设置草稿、报告详情/编辑/确认与移动操作。最终修复主动blur后抢焦点、同步onReset重绘打断恢复、非周一周首的ISO周号；Tooltip仅修正回归测试前提。最后复审无待修复逻辑问题、无实现/测试修改。
- pnpm check（38工具）、真实v0.0.70安装/严格类型/SSR/依赖隔离/预算及52项相关浏览器通过（53.1秒）。四视口、三种触屏和离线流程均有证据；完整跨浏览器/物理设备/读屏未做，界面最终确认与扩展仍沿用TODO。详细见[结果019](plans/PLAN-20261117-019-model-unknown-five-component-review-OUTCOME.md)。
- 查看：pnpm demo，/app-shell、/bottom-nav、/action-sheet、/workspace-workflow、/date-picker、/date-range-picker；离线examples/html同名页面由pnpm examples:build生成。最终不留本轮临时测试服务，不推送或发布。
- 用户原有HANDOFF编辑和Markdown TODO的01:15事件保持未提交；AGENTS、GOAL、memo、旧Review保持未跟踪。提交只包含本轮新增节与本轮文件。剩余25件目录组件未纳入本任务，不自动开新工作。

## 当前交接：FilterBar 两条评审问题修复

- 更新：2026-11-17 09:00（Asia/Shanghai）；基线 `f7ea712`，当前实现以包含本节的修复提交为准。用户调用 review-fix-loop，两条 P2 已先复现、再修复，并重新审查四组件与五份示例；最后一轮无实现/测试修改，未发现本次范围内待修复逻辑问题。
- 异步删除的 loading/中间渲染保留焦点记录，节点真正移除后再接续焦点；用户或宿主主动定位/释放焦点取消旧记录，原生 blur 继续透传。059 示例把已应用名称纳入 activeFilters，草稿清空后仍可移除名称或一键清空全部条件。
- 保持 v0.0.65、62/92 组件和 217 组例子，属于同一 feature 的评审修复。`pnpm check`（32 工具）、真实 0.0.65 安装/类型/SSR/隔离/预算及最终 21 项浏览器通过（32.6 秒）。FilterBar 完整 gzip 6,085 bytes；[计划014](plans/PLAN-20261117-014-model-unknown-filter-bar-review.md)、[结果](plans/PLAN-20261117-014-model-unknown-filter-bar-review-OUTCOME.md)。
- 原 4173 服务未停止；新增测试通过独立 53999 端口运行，本工作树 `.artifacts/site` 和离线 HTML 已刷新。查看修复仍使用 http://127.0.0.1:4173/filter-bar 。不推送或发布，现有界面确认/平台矩阵及后续组件 TODO 保持原范围。

## 当前交接：通用场景四组件与报告流程完成

- 更新：2026-11-17 08:26（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。基线 `4d9dd326d58d6946339ff9918dd47e325e3ebf0b`，实现与记录以包含本节的功能提交为准；v0.0.65，62/92 组件、217 组例子。
- 用户要求继续实施下一步新组件；按上一交接的四组件及综合流程推进，当前范围已全部完成。FilterBar、DataListPanel、DetailPanel、EditFormPanel 独立导出，059–062 各两组任务例子；063-report-workflow.tsx 连接筛选、排序/分页/跨页选择、详情、编辑、保存确认和通知。取消编辑恢复全部草稿，只有确认才更新本地数据。
- `pnpm check`、实际 0.0.65 tgz 安装与严格类型/SSR/依赖隔离/预算、15 项定向浏览器通过。32 工具、18 新增 SSR 断言，新增五页 PC/移动/PAD 共 20 组基本布局、移动/PAD 两向触屏逐组操作及断网综合流程通过；未扩跑旧全库或完整平台矩阵。结果及体积见 [013 OUTCOME](plans/PLAN-20261117-013-model-unknown-page-compositions-OUTCOME.md)。
- 运行：`pnpm demo` 后访问 `/filter-bar`、`/data-list-panel`、`/detail-panel`、`/edit-form-panel`、`/report-workflow`；`pnpm examples:build` 生成同名离线 HTML。测试服务器结束后，另用 `node scripts/serve-fixture.mjs --fallback-port` 启动本工作树预览，当前 http://127.0.0.1:4173/report-workflow ，由本轮进程持有；未终止用户服务，后续运行固定端口浏览器测试前需先核对端口归属。
- 本工作树开始时干净，没有 AGENTS.md 或 GOAL.md；未创建/修改目标、调用 auto 系列 skill、推送或发布。当前交付修改均为本次计划范围，没有夹带旧工作树中提到的未跟踪文件。
- 下一步仍有 30 件目录组件及 Markdown runtime。新范围需按实际任务建立计划；Markdown 宿主输入、界面最终确认、设备外框推广和扩展矩阵继续在原 [TODO 索引](TODOS.md)，本次四组件条目已完成。

## 上次交接：高优组件完成，下一步建议已保存

- 更新：2026-11-17 07:58（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供，使用 model-unknown。代码基线/当前 HEAD：`dd77bbc333c5a77f429fc51b535519132f53937c`，分支 main，包版本 v0.0.61；58/92组件、208组例子。代码和历史实施结果已提交，本次交接文档为 WORKTREE；另有用户文档与未跟踪内容，不将 HEAD 描述为全部工作区的固定版本。
- 用户本轮先要求“下一步工作”，随后要求“交接”。当前只整理交接；下列四组件属于建议范围，未开始实现，也未新建实施计划或递增版本。后续若用户按此建议要求继续，直接按该范围建立具体计划并推进；用户选择其他主线时按其新指令执行。

### 已完成工作与验证依据

- 11件高优组件已完成：Popover、Dialog、Tooltip、DataTable、Combobox、MultiSelect、Menu、Drawer、ConfirmDialog、FileUpload、ToastRegion，各有独立入口与例子；完整项目仍余34件及Markdown runtime未实现。实现概况见[本批结果](plans/PLAN-20261117-012-model-unknown-toast-region-OUTCOME.md)。
- 最新 main 已合并浮层复核修复，保留后续组件与0.0.61。合并后的类型/架构/设计、32项工具、构建、实际0.0.61安装消费（严格类型/SSR/隔离/预算）及46项相关浏览器用例通过（52.6秒）。本次交接仅核对已有日志，未重跑功能测试；[合并验证结果](plans/PLAN-20261117-010-model-unknown-overlay-review-fixes-OUTCOME.md)，本机证据 .artifacts/merge-overlay-20261117/merge-{check,consumer,browser}.log。没有完整跨浏览器、设备矩阵或读屏认证的结论。
- 既有已确认浮层问题已经修复，未发现需要新建长期缺陷条目的未解决问题；历史测试不足不能当成已确认产品缺陷。

### 建议下一步及尚未解决的输入

- 建议 P1：FilterBar → DataListPanel → DetailPanel → EditFormPanel，加一个本地数据综合流程示例；四件直接依赖均已就绪。范围、依据、价值和完成标准集中见[TD-20261117-0758-001](todos/TD-20261117-0758-001-generic-page-compositions.md)，当前状态为“待评估”，不把建议写成已承诺开发。
- Markdown最小接入为另一个P1，继续沿用[TD-20261115-2154-002](todos/TD-20261115-2154-002-markdown-integration.md)。实际读写器路径、准确包/版本、围栏/流式及写回事务接口尚未确认；接手先核对可用工程事实，再确定最小接入范围。
- 界面待用户确认：[TD-20261117-0317-001](todos/TD-20261117-0317-001-interface-confirmation.md)；扩展测试按实际场景评估：[TD-20261117-0611-001](todos/TD-20261117-0611-001-component-test-gaps.md)；真实系统IME与设备外框延期仍见[TODO索引](TODOS.md)。不把界面最终确认当成现在新增的开发审批关卡。

### 工作区、服务与接续约束

- 开始本次交接时暂存区为空。已有未提交编辑：docs/HANDOFF.md、docs/TODOS.md、docs/todos/TD-20261115-2154-002-markdown-integration.md；未跟踪：AGENTS.md、GOAL.md、docs/memo/、docs/reviews/。这些内容保留；提交只包含本节、TODO索引新增行/时间和新建议条目，不夹带原有编辑。
- 本次2026-11-17 07:58逐端口核实：4173由PID97062监听，原预览服务保持；53999和63537无监听。没有启动、停止或重启服务，也未刷新预览产物；接手查看合并后精确效果时先核对构建版本及端口归属。既有预览入口 http://127.0.0.1:4173 ，离线入口 examples/html/index.html；重新生成沿用 pnpm examples:build 或 pnpm demo，不终止未知归属进程。
- 下一次任务先全文读取GOAL.md，再核对实际HEAD、工作区、相关TODO和规格；新增组件实施前按已有约定保存计划/API复核，review与必要检查通过后保存OUTCOME并按计划独立中文提交。具体版本与计划编号届时重新检查，本次不预留。
- 保持最小独立依赖、每组件三端例子；验证投入仍为review和基本必要检查，界面待后续定稿。不修改GOAL，不调用auto系列skill，不推送或发布。当前origin/main显示gone只是本地跟踪信息，本次未fetch或核实远端实际状态。

以下为已完成阶段与历史交接：

## 最新接续：浮层修复合并 main（v0.0.61）

- 更新：2026-11-17 07:35（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。合并 main 2d4a728defbaaf7808bbed9ab7cf3de0331a01db 与修复 4e1f1d1c1af432c923765a67cf3fc01ffe18fd3b，实际合并版本以包含本节的 merge commit 为准。
- 四项报告问题与独立 review 的两项 Dialog 修复均纳入；保留 main 后续四组件、原生表单取消提交、共享指针协调及全部进度文档，版本继续 0.0.61。当前58/92组件，未新增功能或回退版本。
- 32 工具、类型/架构/设计、构建、实际 0.0.61 消费验证通过；双方用例及共享消费者共46项浏览器通过（52.6秒）。结果追加在[复核结果](plans/PLAN-20261117-010-model-unknown-overlay-review-fixes-OUTCOME.md)，日志 .artifacts/merge-overlay-20261117/。主目录用户文档保持未提交，原4173服务保留；不推送。

以下为此前交接：

## 本次任务已完成：全部11件高优组件

- 更新：2026-11-17 07:29（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。当前组件代码提交 `ff8feb352f4653deca13a9152e6afc27787d5c19`，v0.0.61，58/92组件、208组例子；本文和TODO为随后整理的文档，不代表用户整个工作区均已提交。
- 已完成 Popover、Dialog、DataTable、Combobox、MultiSelect、Menu、ConfirmDialog、Drawer、FileUpload、ToastRegion、Tooltip；6个功能计划独立提交，新增048–058共22组例子，无新增运行时依赖，React仍为唯一peer。全部完整闭包gzip为2709–7862bytes。见[最终结果](plans/PLAN-20261117-012-model-unknown-toast-region-OUTCOME.md)及[示例索引](../examples/basic/README.md)。
- 最终类型/架构/设计、32项工具、真实0.0.61安装/严格类型/SSR/隔离/预算与20项本批浏览器用例通过（16.6秒）。收尾修正Dialog取消原生表单提交、Tooltip悬停/触屏，以及Popover外部关闭去重/箭头；没有未处理的必要验证失败。日志.artifacts/high-priority-final-{check,consumer,browser}.log。没有旧全库、完整设备矩阵或截图结果。
- 当前预览 http://127.0.0.1:4173 （本任务PID97062），启动前4173/4174均无监听；首页及全部11个新增路由返回200。53999测试服务已自动结束，离线examples/html同步生成。未停止其他服务。
- 界面尚待用户确认，扩展测试按实际宿主风险评估，均已追加原TODO事件；仍有34件及Markdown runtime未实现，但它们不属于本次高优组件交付。用户没有指定下一任务，本次完成后结束，不自动扩展。
- 原用户HANDOFF/TODO/Markdown编辑、未跟踪AGENTS.md/GOAL.md/docs/memo及任务中外部新增Review均保留，不混入提交；不改GOAL、不调用auto系列skill、不推送/发布。

以下为本次逐批交付与此前历史：

## 最新接续：ToastRegion 与全部 11 件高优组件已完成，v0.0.61，58/92 组件。

- 更新：2026-11-17 07:26（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。WORKTREE 基准 `f191e24fae06a3702cdb0c7ea0ebcfd953a68532`，实际提交由包含本节的提交确定。
- 用户已明确恢复并授权完成交接中的全部 11 件高优组件。本批见[计划](plans/PLAN-20261117-012-model-unknown-toast-region.md)、[结果](plans/PLAN-20261117-012-model-unknown-toast-region-OUTCOME.md)。
- 最终 review、类型/架构/设计、32/32 工具测试、构建、真实 0.0.61 安装消费（严格类型、SSR、隔离/完整闭包预算）通过；本批 20/20 必要浏览器用例通过（16.6 秒）。覆盖通知暂停/剩余计时/单次超时，以及全部11件实际例子；收尾补测并修复 Tooltip 触屏/悬停、Popover 外部交互去重/箭头及 Dialog 内部表单取消提交。日志 .artifacts/high-priority-final-{check,consumer,browser}.log。未运行旧全库回归、完整设备矩阵或截图。
- 无新增长期确认缺陷；上述五项收尾问题均在本次交付内解决。11件各两组独立例子，共新增22组；各完整闭包 gzip 为2709–7862bytes，React 仍是唯一 peer。组件界面、实际读屏/跨浏览器扩展仍待用户后续确认；完整92项尚余34项及 Markdown runtime，本次不继续扩展。原有及任务中外部新增 Review/备忘录保持未跟踪。当前4173已确认空闲后启动本任务新版预览，供用户查看，未终止其他服务。
- 原用户编辑保留；只提交本任务的代码、文档新增节与验证。保留 4173 用户服务，测试服务由用例自动清理；不推送、不发布、不改 GOAL、不执行 auto 系列 skill。

以下为此前交接：

## 并行复核记录：五组件独立复核与浮层修复，v0.0.58

- 更新：2026-11-17 07:18（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。WORKTREE 基准 `955af24f52fa299d640c6b483c23249a295e31db`，修复固定版本以包含本节的提交为准。
- 按用户要求逐条核实指定报告，并独立 review Card、SearchField、Popover、Dialog、Tooltip 及共享行为。报告四项均复现并修复；另修复内层禁止 Esc 时误关外层 Dialog、嵌套 method=dialog 表单被外层抢先处理两项问题。Card/SearchField 未发现新缺陷，原 IME 缺口保留。
- [计划](plans/PLAN-20261117-010-model-unknown-overlay-review-fixes.md)、[结果](plans/PLAN-20261117-010-model-unknown-overlay-review-fixes-OUTCOME.md)记录逐条依据、原实现 12 失败/1 对照通过与最终回归。最终类型/架构/设计、29 工具、构建、真实 0.0.58 安装/类型/SSR/隔离/预算和 36 项相关浏览器全部通过；日志 `.artifacts/overlay-review-final-{check,consumer,browser}.log`。
- 公开 props 保持兼容，没有新增运行时依赖；54/92 组件。未运行全库浏览器回归或设备矩阵，界面确认和真实系统 IME 仍沿用原 TODO。按本计划单独本地提交，不推送、不发布，不开始其他组件。

以下为此前交接：

## 最新接续：FileUpload 已完成，v0.0.60，57/92 组件。

- 更新：2026-11-17 07:13（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。WORKTREE 基准 `d77b25adcbc9e9cc38b27930dd4a858f256d784c`，实际提交由包含本节的提交确定。
- 用户已明确恢复并授权完成交接中的全部 11 件高优组件。本批见[计划](plans/PLAN-20261117-011-model-unknown-file-upload.md)、[结果](plans/PLAN-20261117-011-model-unknown-file-upload-OUTCOME.md)。
- review、3/3 纯约束测试、类型/架构/设计、构建与真实 0.0.60 安装消费（严格类型、SSR、隔离/预算）通过；2/2 实际例子浏览器检查通过（4.2 秒），覆盖原生选择、同文件重选、拒绝原因、拖放、禁用与宿主重试/进度/成功。日志 .artifacts/file-upload-{unit,build,consumer,browser}.log。测试按已有 Progress 的 aria-valuenow 契约校正后通过。未运行全量、设备矩阵或截图。
- 两组独立例子已实际运行；约束只核对名称/MIME/大小，文件内容与真实上传由宿主处理。当前本次 10/11 件已完成，只余 ToastRegion；界面与扩展验证仍在原 TODO 中跟踪。
- 原用户编辑保留；只提交本任务的代码、文档新增节与验证。保留 4173 用户服务，测试服务由用例自动清理；不推送、不发布、不改 GOAL、不执行 auto 系列 skill。

以下为此前交接：

## 最新接续：Drawer、ConfirmDialog 已完成，v0.0.59，56/92 组件。

- 更新：2026-11-17 07:08（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。WORKTREE 基准 `955af24f52fa299d640c6b483c23249a295e31db`，实际提交由包含本节的提交确定。
- 用户已明确恢复并授权完成交接中的全部 11 件高优组件。本批见[计划](plans/PLAN-20261117-010-model-unknown-modal-compositions.md)、[结果](plans/PLAN-20261117-010-model-unknown-modal-compositions-OUTCOME.md)。
- review、类型/架构/设计、构建和真实 0.0.59 安装消费（严格类型、SSR、隔离/预算）通过；2/2 实际例子浏览器检查通过（5.6 秒），覆盖抽屉方向/保存/回焦、底部定位、确认初焦/等待/错误/宿主关闭。日志 .artifacts/modal-{build,consumer,browser}.log。未运行全量、设备矩阵或截图。
- 两件均复用 Dialog，没有新增模态锁或业务请求。四组独立例子已实际运行；本次已完成 9/11 件，剩余 FileUpload/ToastRegion，界面与扩展测试仍待后续确认。
- 原用户编辑保留；只提交本任务的代码、文档新增节与验证。保留 4173 用户服务，测试服务由用例自动清理；不推送、不发布、不改 GOAL、不执行 auto 系列 skill。

以下为此前交接：

## 最新接续：Combobox、MultiSelect、Menu 已完成，v0.0.57，54/92 组件。

- 更新：2026-11-17 07:03（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。WORKTREE 基准 `54efdfc7d6976ad060c564582574ce434cc92b55`，实际提交由包含本节的提交确定。
- 用户已明确恢复并授权完成交接中的全部 11 件高优组件。本批见[计划](plans/PLAN-20261117-009-model-unknown-choice-and-menu.md)、[结果](plans/PLAN-20261117-009-model-unknown-choice-and-menu-OUTCOME.md)。
- review、类型/架构/设计、构建、真实 0.0.57 安装消费（严格类型、SSR、隔离/预算）通过；4/4 实际例子浏览器检查通过（4.4 秒），覆盖 query/业务 key、IME/229、required/reset、远端候选、Tag 回焦及菜单键盘/链接。首轮多选用例定位重复按钮，已改为按已选区域定位并通过复验。日志 .artifacts/choice-{build,consumer,browser}.log。未运行全量、设备矩阵或截图。
- required 按已确认业务值校验，搜索草稿不能提交成选择；跨候选隐藏值保留，reset 只处理非受控状态。六组独立例子已运行。当前已完成本次 7/11 件；尚余 Drawer、ConfirmDialog、FileUpload、ToastRegion。界面确认、真实系统 IME 及扩展测试继续跟踪原 TODO。
- 原用户编辑保留；只提交本任务的代码、文档新增节与验证。保留 4173 用户服务，测试服务由用例自动清理；不推送、不发布、不改 GOAL、不执行 auto 系列 skill。

以下为此前交接：

## 最新接续：DataTable 已完成，v0.0.54，51/92 组件。

- 更新：2026-11-17 06:54（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。WORKTREE 基准 `9197fd32e5ade8222f6785f63cff0778a517d41e`，实际提交由包含本节的提交确定。
- 用户已明确恢复并授权完成交接中的全部 11 件高优组件。本批见[计划](plans/PLAN-20261117-008-model-unknown-data-table.md)、[结果](plans/PLAN-20261117-008-model-unknown-data-table-OUTCOME.md)。
- review、类型/架构/设计、构建、真实 0.0.54 安装消费（严格泛型、SSR、独立闭包/预算）通过；2/2 实际例子浏览器检查通过（3.8 秒），覆盖排序意图、半选、禁用行、跨页保留与加载空体。日志 .artifacts/data-table-{build,consumer,browser}.log。未运行全量、设备矩阵或截图。
- 无新增长期缺陷；界面确认与扩展测试继续沿用原 TODO。
- 原用户编辑保留；只提交本任务的代码、文档新增节与验证。保留 4173 用户服务，测试服务由用例自动清理；不推送、不发布、不改 GOAL、不执行 auto 系列 skill。

以下为此前交接：

## 最新接续：Popover、Dialog、Tooltip 已完成，v0.0.53，50/92 组件。

- 更新：2026-11-17 06:48（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。WORKTREE 基准 `b54a164d9397fe0b60a9f62ae5750de383336670`，实际提交由包含本节的提交确定。
- 用户已明确恢复并授权完成交接中的全部 11 件高优组件。本批见[计划](plans/PLAN-20261117-007-model-unknown-overlay-foundations.md)、[结果](plans/PLAN-20261117-007-model-unknown-overlay-foundations-OUTCOME.md)。
- 代码 review、类型/架构/设计检查、29 项现有工具检查、构建与真实 0.0.53 安装消费（严格类型、SSR、独立闭包/预算）通过；4/4 基本浏览器用例通过（5.3 秒）。最终修复后重新构建并重新安装消费。日志 .artifacts/overlay-{check,build,consumer,browser}.log。Popover 内部关闭回焦的 ref 清理顺序问题已修复并复验。未运行全量回归、设备矩阵或截图。
- 原生 top layer 替代 Portal 草案，未增加 react-dom peer；遮罩只开放原生 ::backdrop 的背景色变量。Popover/Dialog/Tooltip 完整闭包 gzip 分别约 2.9/4.2/2.4 KB。其余 8 件高优组件继续后续计划；界面确认和跨浏览器扩展仍待后续处理。
- 原用户编辑保留；只提交本任务的代码、文档新增节与验证。保留 4173 用户服务，测试服务由用例自动清理；不推送、不发布、不改 GOAL、不执行 auto 系列 skill。

以下为此前交接：

## 当前交接：本阶段完成，按用户要求暂停

- 更新：2026-11-17 06:11（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。当前代码提交 `370f95cb498df9b35ef3ba04e20888dbbe8ba641`，v0.0.50、47/92组件、186组例子；本文与测试缺口索引为随后整理的WORKTREE文档。45项核心及Markdown runtime未完成，不能把总目标标记为完成。
- 用户当前指令：先完成本批NumberText/PriceText/TrendIndicator/Statistic的必要测试，记录哪些组件测试不足，写交接后暂停。用户明确币种/精确金额并非紧急下一步，要求恢复前先系统思考优先级。不继续新增组件或扩大补测；只有明确恢复指令后再开展后续工作。
- 最终必要检查：6/6格式化、4/4浏览器（5.7秒），最终构建、实际0.0.50安装/类型/SSR/隔离/预算通过。日志.artifacts/numeric-stage-final-{unit,browser}.log、numeric-build.log、numeric-consumer.log；[本阶段结果](plans/PLAN-20261117-006-model-unknown-numeric-display-OUTCOME.md)。没有未处理的必要验证失败。
- 新建[测试缺口TD-20261117-0611-001](todos/TD-20261117-0611-001-component-test-gaps.md)：19件新增组件仅基本验证、8件共享焦点更新后未全面复验；逐件列已有检查与待覆盖内容。四个数值组件的本阶段必要测试已经完成，扩展缺口不代表本阶段还欠必跑项。既有IME/设备预览条目不重复创建。

### 恢复后第一项：按真实消费场景明确P1

已知事实：GOAL要求独立React组件、最小依赖和三端例子；47件已有独立入口/例子及真实tgz消费证据。当前不足不是“数量还少”这一条，还包括首个真实宿主闭环缺少验收证据、界面待用户确认，以及具体交互覆盖不完整。Markdown读写器是已明确需求，但现有TD-20261115-2154-002仍缺宿主路径、准确包版本、围栏/流式/事务接口等事实；不能假装已经接通。

| 顺序 | 高优先级工作 | 依据、价值和可检查交付 |
| --- | --- | --- |
| 1 / P1，恢复后的第一项 | 只读核对首个真实消费入口，选一个高频任务做最小闭环 | 优先依据用户的真实工程与任务；普通网页候选为“检索列表→详情/编辑”，Markdown候选为Button/Input/Card的读取、草稿及动作。交付明确的主线、首批组件、宿主事实、阻塞项与验收点，避免按目录继续添加组件。缺少决定结果的宿主事实时再具体澄清。 |
| 2 / P1 | 沿选定主线收敛通用交互和必要设计 | 重点是Button/Input/Select/FormField、分页/分区/展开的焦点、受控值、键盘、空/错误与宿主动作。用实际页面确认高频状态，再按测试缺口做定向验证；不强制47件先全部定稿或做完整设备矩阵。 |
| 3 / 按主线排P1或P2 | 只补闭环真正欠缺的组合/适配能力 | 网页若确需排序/选择，优先评估DataTable及必要列表/详情/编辑组合；Markdown若是首个消费者，Button/Input/Card最小adapter与真实宿主验证立即进入主线。产出能实际使用的薄切片，不把新增组件数当成功指标。 |

金额扩展、更多金融展示、图表与交易区块排后；目前没有已确认的阻断产品缺陷，不虚构紧急P0。上述为有依据的建议顺序，不代表已获新的开发/发布授权。恢复后先完成第一项优先级评审，再按明确主线推进。

### 未完成通用组件的优先级（2026-11-17 06:33补充）

- 来源：用户询问高优组件缺口后，要求将本轮建议写入交接。记录模型：Codex，基于GPT-6，完整模型ID未提供；核对基准提交为 6981011eb21bd8bbe72997b6b696f5d21897f7c7，当前仍为47/92组件、v0.0.50。本节是后续建议，不表示用户已经恢复开发；前文真实消费主线评审仍有效。
- 排序依据：跨场景通用价值、当前能力缺口和可解锁的后续依赖。进入组件实现时，建议下一批范围限定为 **Popover、Dialog、DataTable**。

| 优先组件（均未实现） | 选择理由 | 现有依赖与后续作用 |
| --- | --- | --- |
| Popover | 补齐非模态浮层的定位、关闭与关联基础 | 设计无视觉组件依赖；支撑Menu、Combobox、MultiSelect和DatePicker |
| Dialog | 补齐模态编辑、查看与确认操作的基础 | IconButton已有；支撑ConfirmDialog和Drawer，Drawer进一步支撑ActionSheet |
| DataTable | 现有Table只有基础展示，通用列表仍缺排序意图和行选择能力 | Table、Checkbox、Button均已有；支撑后续数据列表与业务表格，排序/请求继续由宿主决定 |

随后按实际主线选择：

1. **Combobox、MultiSelect**：可搜索单选与多选，先具备Popover。
2. **Menu**：行操作与更多操作，先具备Popover。
3. **ConfirmDialog、Drawer**：确认删除/放弃修改及详情/编辑面板，先具备Dialog。
4. **FileUpload、ToastRegion、Tooltip**：附件选择、操作反馈和辅助说明，在首批基础能力之后按真实需求安排；Tooltip设计不依赖Popover组件，不为顺序安排增加无必要的依赖。

设计依据：[完整组件规格](design/component-system-20261115-detailed-design.md)，具体条目位于项目根相对路径docs/design/component-system-20261115-detailed-design.md:273、:274、:280、:292、:307、:308、:309、:310、:311、:314、:325。Markdown最小接入属于实际消费链路目标，与本节组件补齐顺序分层考虑；金额、金融展示、图表和交易类扩展继续后排。恢复后仍只做review和基本必要验证，界面最终确认留给用户。

### 工作区、服务和接续约束

- 当前组件/例子/验证已提交；本次暂停交接和TODO随后独立文档提交，最终文档commit见任务结束回复。原用户未提交编辑仍保留：docs/HANDOFF.md、docs/TODOS.md、Markdown TODO详情；AGENTS.md、GOAL.md、docs/memo/仍未跟踪。提交只暂存本次交接新增节和索引新增行/事件时间，不夹带用户原编辑。
- 53999测试服务已结束；4173用户预览未停止/重启，其旧进程可能缺新路由。examples/html/index.html及47件离线HTML已生成；不要以旧预览进程的路由表判断新组件是否存在。
- 不调用auto系列skill、不修改GOAL、不推送/发布。仅review和基本必要测试；未执行的扩展用例不能记为通过。用户恢复前保持暂停，不自动继续余下45项。

以下为本阶段与此前交接：

## 最新接续：数值与指标四组件已实现

- 更新：2026-11-17 05:59（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。WORKTREE基准 `91a5ca9250494b36cb32c8d6a7df5b737091170a`，提交前快照。v0.0.50、47组件/186组，仍45项核心及Markdown adapter未实现。
- NumberText/PriceText/TrendIndicator/Statistic依次计0.0.47–0.0.50，044–047独立例子各三组。标准数值保留完整精度、币种/未知状态明确、涨跌文字/符号与市场色分开，指标保留前后缀及宿主加载；无新运行时依赖。见[计划006](plans/PLAN-20261117-006-model-unknown-numeric-display.md)、[结果](plans/PLAN-20261117-006-model-unknown-numeric-display-OUTCOME.md)。
- review、最终构建、真实0.0.50安装/严格类型/SSR/隔离/预算及6项格式化通过；四项基本浏览器通过，相关修改只复验compact单项和Statistic单项。未扩跑全量、设备矩阵或截图，界面仍待用户确认。
- TD-20261117-0317-001仍进行中，已补记前批实际commit。不调用auto系列skill、不改GOAL、不推送/发布。原用户编辑保持，交接仅暂存本节、TODO索引仅暂存本条时间。
- 53999任务测试已结束；4173用户预览未停止/重启，新离线HTML已生成，旧进程路由表可能尚不含新入口。后续继续依赖就绪组件，不能将47件完成代替92项总目标；实际commit由提交后回复报告。

以下为此前交接：

## 最新接续：基础数据展示三组件已实现

- 更新：2026-11-17 04:55（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。WORKTREE基准 `3107c519e24c0700c0425fedf871abd23626e3d1`，提交前快照。v0.0.46、43组件/174组，仍49项及Markdown adapter未实现。
- 新增List/DescriptionList/Table（0.0.44–0.0.46）及041–043独立例子；稳定业务键、零/缺失与原生表格、局部滚动均已接入。三件L2无视觉或第三方运行时依赖；见[计划004](plans/PLAN-20261117-004-model-unknown-data-foundations.md)、[结果](plans/PLAN-20261117-004-model-unknown-data-foundations-OUTCOME.md)。计划004此前因图3反馈暂停，现按实际基线恢复并完成。
- review、最终构建、真实0.0.46安装/严格类型/SSR/隔离/预算及3项基本浏览器用例（4.5秒）通过。未扩跑全量、设备矩阵或截图；不把代表用例当作全部平台认证。
- 界面继续由用户后续确认，TD-20261117-0317-001仍进行中，已追加前次焦点实际commit；不调用auto系列skill、不改GOAL、不推送/发布。
- 用户原有编辑保持；交接只暂存本节、TODO索引仅暂存本条时间。53999测试服务已结束，4173用户预览未重启，路由表可能仍缺新入口；examples/html/index.html及三件离线HTML已生成。后续继续依赖已就绪项，实际commit由提交后回复报告。

以下为此前交接：

## 最新接续：用户图3焦点反馈已修正

- 更新：2026-11-17 04:36（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。WORKTREE基准 `7c3e181cf2c318586d507676c0713f7f62e00831`，本节为提交前快照。当前v0.0.43，仍40组件/165组，52项及Markdown仍未实现。
- 用户优先反馈Pagination/Accordion输入焦点，已统一五类输入字段和分页大小select为单线边框与浅晕；指针改值后结束select焦点，键盘来源保持焦点。构建/真实消费、两项专项与必要旧断言通过，两个局部截图已查看，4173实际返回当前构建。见[计划005](plans/PLAN-20261117-005-model-unknown-field-focus.md)、[结果](plans/PLAN-20261117-005-model-unknown-field-focus-OUTCOME.md)。
- TD-20261117-0317-001由待实施转为进行中，只记录本次明确的焦点设计，其他界面未确认。继续仅review与基本必要测试，不默认全量/设备矩阵/截图；本次局部截图专用于用户提供的视觉参考。auto系列skill不调用、不改GOAL、不推送/发布。
- 计划004仅调研和草案，尚未实现或提交，预留版本已取消，后续须以实际HEAD/版本重读后继续。该未跟踪计划不随本次焦点改动提交。
- 原用户TODO索引及交接已有编辑保持，提交只包含本轮行/节，Markdown条目、AGENTS、GOAL和memo不变；计划独立中文提交，实际commit由提交后回复报告。53999任务服务关闭，4173用户预览未停止/重启。

以下为此前交接：

## 最新接续：反馈与结果六组件已完成

- 更新：2026-11-17 04:05（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。WORKTREE基准 `b0db1d1b2ed6a85087a95c7e03805681a2c6217d`，本节为提交前快照，下文保留前批及用户原交接。
- 当前v0.0.42、40组件/165组，新增Spinner/Skeleton/Progress/Alert/EmptyState/ErrorState及035–040独立例子（共14组）；剩余52项与Markdown adapter未实现，总目标保持未完成。
- 已做review、构建、真实0.0.42安装/类型/SSR/隔离/预算和6项基本浏览器（6.3秒），无失败或待修复问题。四个L2无视觉依赖，两个L3只依赖Button；无新运行时依赖或资源监听。详见[计划](plans/PLAN-20261117-003-model-unknown-feedback-states.md)、[结果](plans/PLAN-20261117-003-model-unknown-feedback-states-OUTCOME.md)。
- 用户最新约束继续有效：界面待本人后续确认，仅review与基本必要测试，不默认全量/设备矩阵/截图；不调用auto系列skill，不改GOAL。设计确认沿用TD-20261117-0317-001；未新增需长期跟踪的确认缺陷。
- 原有五项用户内容保持不变；交接仅追加本节并单独暂存，原编辑保留。53999任务测试已关闭，4173用户预览未停止/重启，六件离线HTML已生成。按计划独立中文提交，不推送/发布，实际commit由提交后回复报告。
- 后续继续依赖就绪的W1；List/DescriptionList/Table及数值展示链路尚未实现。保持独立依赖和既有例子布局，按风险选择最小必要验证，不能把已有通过结果当作所有未来实现的证明。

以下为此前交接：

## 最新接续：页面结构三组件已完成

- 更新：2026-11-17 03:36（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。WORKTREE基准 `eb3a887d3d00343f9336cae8fa321ca42670577f`，本节为提交前快照；下文保留前一批和用户原交接内容。
- 当前v0.0.36、34组件/151组，新增NavList（0.0.34）、Accordion（0.0.35）、PageHeader（0.0.36）及032–034独立例子；剩余58项与Markdown adapter未实现，总目标保持未完成。
- 最新用户约束继续有效：界面待用户后续确认，当前只做review和基本必要测试，不默认全量/设备矩阵/截图，不调用auto系列skill，不修改GOAL.md。设计确认仍跟踪TD-20261117-0317-001。
- 本批review、最终构建、真实0.0.36安装/类型/SSR/隔离/预算与3项基本浏览器用例通过（5.3秒）；没有扩跑全量。实现与验证见[计划](plans/PLAN-20261117-002-model-unknown-page-structure.md)、[结果](plans/PLAN-20261117-002-model-unknown-page-structure-OUTCOME.md)。重点复核了卸载后回焦、最外层隐藏面板及嵌套owner；无新待跟踪的确认缺陷。
- 五项用户原有内容保持不变；交接只追加本节并单独暂存，原有未提交修改保留。按计划中文独立提交，不推送或发布，最终实际commit由提交后回复报告。
- 53999仅供本任务基本用例，测试结束已关闭；4173用户预览未停止/重启，旧进程可能尚未加载新路由。新增离线HTML已生成，可在需要时重新启动独立预览，先核实端口归属。后续继续选依赖已就绪的W1，保持必要验证。

以下为此前交接：

## 当前接续：导航基础已完成，界面待确认

- 更新：2026-11-17 03:17（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。WORKTREE基准 `bf6ffceaa179ace6233d895ed704dc68801ddcc8`；本节为本计划提交前快照，下面的旧交接保留历史事实。
- 用户“继续”已恢复开发；其后明确**界面设计将来由用户确认，可能继续改动，当前所有代码仅做review和基本必要测试，不要过度测试**。不默认执行完整回归、设备矩阵或截图验收；无须现在增加确认关卡。该指令取代下文历史暂停状态和完整验收默认安排。auto系列skill仍不调用/执行，GOAL.md不改。
- 本轮 Breadcrumb→0.0.31、Tabs→0.0.32、Pagination→0.0.33，当前31组件/139组例子。三件独立JS/CSS入口、029–031独立例子已构建；Tabs新增私有L1焦点能力，无新增运行时依赖。核心92项尚余61项，Markdownadapter未实现，不能标记总目标完成。
- 已做本批代码review，修正Tabs主动失焦追踪及嵌套面板归属。当前构建与真实0.0.33安装消费/类型/SSR/隔离/预算通过，最终两项焦点复验通过；首轮25专项21通过4测试假设错误，修正后仅做必要代表复验，没有最终全量/完整设备矩阵或截图结果。详见[计划](plans/PLAN-20261117-001-model-unknown-navigation-foundations.md)、[结果](plans/PLAN-20261117-001-model-unknown-navigation-foundations-OUTCOME.md)。
- 界面确认新增[TD-20261117-0317-001](todos/TD-20261117-0317-001-interface-confirmation.md)；原三项TODO保持原状态。后续依赖就绪的W1仍可接续，验证遵守最新投入约束，界面定稿需用户意见。
- 4173在本轮期间出现新的pnpm demo预览，未停止/重启；最终复验使用53999，测试工具已关闭本任务服务。预览地址可进入 /breadcrumb、/tabs、/pagination；再次操作前仍应核实实际监听状态。
- 当前原有五项用户内容完整保留；TODOS只追加本轮条目、交接只追加本节。提交只暂存新增行/新增节，原索引及原交接未提交修改不混入；其他本轮文件按计划提交，不推送或发布。最终实际commit由提交后回复报告。

以下为接续前的历史交接：

- 更新时间：2026-11-17 02:44（Asia/Shanghai）。
- 记录者：Codex，基于GPT-6，完整模型ID未提供。
- 当前HEAD：`bf6ffceaa179ace6233d895ed704dc68801ddcc8`，v0.0.30。组件、例子、测试及工程实现均已纳入该提交。
- 分析范围：上述已提交实现及WORKTREE中的交接、用户原有文档。五项用户内容尚未提交，不能把HEAD描述为整个工作区的固定版本。
- 本次仅按用户“写交接文档”更新本文件；未修改组件、重跑功能验收、暂存、提交、推送或重启服务。

## 1. 当前用户要求：开发保持暂停

用户此前要求“本组件完成后，先停止”，计划021已完成验收并提交，开发已停止。此次“写交接文档”只授权整理交接，不代表恢复开发；未获用户明确恢复指令前，不开始新组件或计划。整体92项核心目标尚未完成，不能标为完成。

**今后不再主动调用或执行任何auto系列skill。** 不运行流程、不自动写入经验或技能目录。本次未调用或执行这些skill。

持续约束：先全文读GOAL.md；没有目标文件修改授权不能改它；每功能先计划、后OUTCOME、review/修复/测试与实际例子验收，再按计划独立中文提交。每feature版本末位+1，修复/测试不重复计数。允许批次实现后统一测试。后续例子仍用Select任务分组、宽屏左代码右UI、窄屏上下；只有Switch保留设备框样板，其余设备框延期。

## 2. 项目背景与入口

独立自包含React组件集合，React19是唯一peer，无第三方运行时依赖、必需Provider或根聚合入口。L0纯工具/类型、L1按需行为、L2基础视觉、L3组合、L4场景；源码按功能域组织，元数据/源码/CSS依赖自动核对，禁止向上依赖或循环。组件通常为types、实现、index、style.css、component.meta.json五文件；ESM内部路径使用.js。CSS与组件各自子路径，主题可选，实例变量重置且主题语义继承。

阅读入口：[README](../README.md)、[扩展指南](../CONTRIBUTING.md)、[独立例子](../examples/basic/README.md)、[完整规格](design/component-system-20261115-detailed-design.md)、[依赖设计](design/component-dependencies-20261115-overview.md)、[Markdown协议](design/markdown-components-20261115-protocol.md)、[计划索引](plans/INDEX.md)、[TODO索引](TODOS.md)。

## 3. 已完成与版本

- 上一批交付：`3c129ba3e5fceea4badf34e62eca3bd0dad00fb3`，PasswordInput/DateInput与三端例子，v0.0.26；[计划020](plans/PLAN-20261116-020-model-unknown-password-date-input.md)、[结果020](plans/PLAN-20261116-020-model-unknown-password-date-input-OUTCOME.md)。228个构建/例子/消费文件与实际验收快照一致后提交，未推送。
- 当前计划021：NumberInput→0.0.27、TimeInput→0.0.28、FormField→0.0.29、Form→0.0.30；实际外部安装/验收包0.0.30，无分别发布中间版本。见[计划021](plans/PLAN-20261116-021-model-unknown-form-foundations.md)、[结果021](plans/PLAN-20261116-021-model-unknown-form-foundations-OUTCOME.md)。已独立提交为 `bf6ffceaa179ace6233d895ed704dc68801ddcc8`（2026-11-16 22:59，Asia/Shanghai），56个文件变更；此前会话未执行推送或发布，本次亦未执行。无需重做本批次或重复计版本。
- 当前28组件、127组逻辑例子，源码图28组件/119模块/161边；完整设计92目录/92API/117边一致。其余64组件及Markdown adapter未实现。

已实现：Button、IconButton、ButtonGroup、Link、Icon、Text、Heading、Stack、Grid、Divider、Card、Image、Avatar、Badge、Tag、Input、Textarea、PasswordInput、NumberInput、Checkbox、RadioGroup、Switch、Select、DateInput、TimeInput、FormField、Form、SearchField。

本批次接口依据：NumberInput草稿/提交/表单值 `packages/core/src/forms/number-input/NumberInput.tsx:11`、`:71`、`:131`，精确十进制 `packages/core/src/internal/utils/decimal.ts:28`、`:51`、`:69`；TimeInput `packages/core/src/forms/time-input/TimeInput.tsx:13`、`:24`；FormField明确关联 `packages/core/src/forms/form-field/FormField.tsx:18`、`:35`；Form事件与submitter `packages/core/src/forms/form/Form.tsx:15`、`:23`。025至028例子各四组且只用公开入口，源码互不依赖。

## 4. 已执行的验收与证据

下表为2026-11-16交付前实际执行的验收，结果对应当前已提交实现。本次已核对日志与真实消费报告版本0.0.30，没有重跑功能测试；文档整理完成后只执行文档链接/设计一致性及diff检查。忽略目录中的日志和截图是本机证据，新环境可能需要重新生成。

| 检查 | 结果 | 证据 |
| --- | --- | --- |
| pnpm check | 类型/架构/设计/23工具/构建通过 | .artifacts/forms-check-final.log |
| pnpm verify:consumer | 真实0.0.30离线安装、严格类型、147SSR边界、hydration、导出/隔离/预算及组合去重通过 | .artifacts/forms-consumer-final.log、.artifacts/consumer-result.json |
| 最终全量浏览器 | 263/263通过，4.4分钟；包含本批次36专项、28离线HTML与目录导航 | .artifacts/forms-regression.log |
| 焦点修复复验 | 10/10通过，10.6秒；此后完整回归通过 | .artifacts/forms-focus-fix.log |
| 每组三端例子 | PC1280×900、移动390×844触屏、PAD820×1180/1180×820触屏，每组操作/布局/44px与无页面横向溢出通过 | tests/browser/number-input.spec.ts:75、tests/browser/time-input.spec.ts:27、tests/browser/form-field.spec.ts:25、tests/browser/form.spec.ts:32 |
| 可视复核 | 四组件各四视口共16张完整页面已逐张查看，ff30及其子context已关闭 | .artifacts/{number-input,time-input,form-field,form}-final-*.png |

完整JS+CSS gzip（React peer外置/minify/gzip9）：NumberInput5475、TimeInput1583、FormField1411、Form1370 bytes；NumberInput+Input+Button5491，28件组合21813，实际tgz49725。上轮验收环境为Node24.14.1/pnpm12.3.4、React19.3.1/TS5.9.3、macOS/Chrome150；触屏模拟不是实际iPad/Safari认证。

## 5. 需要保留的行为与诊断边界

- NumberInput不经浮点数，最多1000字符；显示位数0–20，只改变失焦显示。直接FormData读取最后已确认值；未确认编辑由可见输入customValidity拦截requestSubmit。reset在事件分发后的任务恢复以尊重取消，受控重置由宿主负责。依据：`packages/core/src/internal/utils/decimal.ts:2`、`packages/core/src/forms/number-input/NumberInput.tsx:22`、`:32`、`:38`、`:42`、`:131`。
- 原生select先触发focus再设置全选，格式化输入不能立即在focus里改值。当前通过微任务等原生选择完成、映射选区，再于布局阶段恢复；见`packages/core/src/forms/number-input/NumberInput.tsx:97`、`:102`、`:84`。原始、同步赋值两次失败过程与最终复验保留在结果，不应回退成重新聚焦或删除金额替换断言。
- NumberInput迟到compositionend在失焦后确认最新草稿，任务会清理；只读字段的原生Enter不因越界显示值被拦截。依据：`packages/core/src/forms/number-input/NumberInput.tsx:59`、`:114`、`:127`；IME/229有模拟测试，真实系统IME仍需平台验证。
- TimeInput只表达一天内时间，跨午夜显式allowOvernight，原生UI受浏览器/系统影响；FormField需要调用者实际应用render prop；Form没有schema/网络/自动抢焦点，调用者不得嵌套form。依据分别见第3节实现入口及[TimeInput设计](design/time-input-20261116-api.md)、[FormField设计](design/form-field-20261116-api.md)、[Form设计](design/form-20261116-api.md)。
- PasswordInput既有失焦改type的下一帧可取消选区补偿保留；普通reset只重置密码值，显隐由宿主按需一起重置；依据：`packages/core/src/forms/password-input/PasswordInput.tsx:31`、`:37`、`:48`及[密码设计](design/password-input-20261116-api.md)。
- 原日期整库长页面hover瞬态根因仍未知；原测试隔离后通过，2026-11-16的263项全量回归也通过，不据此宣称根因已消除或确认产品CSS缺陷。无新KNOWN-ISSUES条目，不预造空目录。

## 6. 用户内容保护与工作区

下列五项为用户原有内容，本次已核对仍与原保护快照一致，必须保留且不随交接整理暂存：`AGENTS.md`、`GOAL.md`、`docs/TODOS.md`、`docs/todos/TD-20261115-2154-002-markdown-integration.md`、`docs/memo/20261116-0115-markdown-realtime-styling.md`。前两项及memo为原未跟踪文件，TODO两项有原未提交修改。不要批量暂存、回滚或清理编辑临时文件。

当前分支为`main`，暂存区为空。本次整理后唯一新增的已跟踪文件改动为`docs/HANDOFF.md`；原有TODO两项修改和三个未跟踪入口（AGENTS.md、GOAL.md、docs/memo/）均保留，组件/例子/测试没有未提交改动。本地跟踪信息显示`origin/main [gone]`，本次未fetch或查询远端，不能据此推断远端实际状态。

计划021的四组件、decimal工具、025至028例子、消费/浏览器/工具测试、包入口/版本、路由及相关文档均已包含在bf6ffce，不再待提交。生成物`.artifacts/`、`packages/core/dist/`、`examples/html/`及测试输出仍为忽略内容，不作为源码提交。本次交接文档更新尚未提交，未推送。

## 7. 预览、命令和未完成范围

2026-11-17 02:43只读核实：`http://127.0.0.1:4173`仍由PID75323监听，命令为`node scripts/serve-fixture.mjs --port=4173`；/number-input、/time-input、/form-field、/form均返回HTTP200。53999无监听，上轮测试服务已关闭。此次没有启动、停止或重启任何服务；再次操作前仍须核实PID和命令归属。

根命令：pnpm check、pnpm verify:consumer、pnpm test:browser；默认测试要求4173空闲。已有预览时可确认后使用53999和忽略目录配置.artifacts/playwright-current.config.ts，不能抢占用户服务。离线HTML从各独立TSX通过pnpm examples:build生成。

保留TODO：TD-20261115-2154-001当前索引仍为进行中，TD-20261115-2154-002 Markdown为待评估，TD-20261116-1657-001其他设备框延期；详情见原索引，不自动覆盖用户状态。Markdown真实宿主/版本/扩展入口和写回事务仍须实际证据，不能按网上同名项目猜接入。当前按照用户指令暂停，未获恢复前不开发余下64项或创建下一计划。

## 8. 用户恢复后如何接续

1. 先确认用户已明确恢复开发，再全文读取GOAL.md与AGENTS.md，核对实际HEAD、工作区、TODO索引和完整规格，保留上述用户内容；此次交接请求不撤销暂停。
2. 计划020、021均已交付，无需继续其提交收尾或重复升版本。依恢复时实际版本递增；当前0.0.30基线的下一feature为0.0.31。新计划按创建当天检查日期和序号，不直接沿用历史编号。
3. 从完整规格中选依赖已就绪的未实现W1组件，再按先计划/设计复核、实现、例子、review与测试、OUTCOME、独立提交推进。设备预览延期和Markdown真实宿主接入仍按原TODO及用户后续指令处理，不自行扩大范围。
