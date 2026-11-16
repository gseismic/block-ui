# React 组件体系详细设计：场景、分层、组件契约与主题

- 创建时间：2026-11-15 20:08（Asia/Shanghai）；文档时间统一使用该时区。
- 更新时间：2026-11-16 16:25（Asia/Shanghai）；同步Switch/v0.0.21与GOAL三端要求，保留完整设计目录。
- 模型：Codex，环境说明基于 GPT-6；具体模型 ID 未知。
- 分析版本：当前WORKTREE，基准完整提交 `5c2796bfabae75b9a0df68e6f5816e527a6d7e07`；Switch与版本/接线在工作区，其余二十件已提交。用户当前GOAL新增三端自适应/例子要求，文件未跟踪且本次未修改；旧设计基准 `d831319c1f48224b5945c25495aa495b21653185`。
- 需求依据：`GOAL.md:2`、`GOAL.md:4`；本次用户要求另起详细设计文件，覆盖所有主要场景、逐组件数据/代码职责/绘制偏好，并同时支持统一主题与实例属性覆盖。
- 对应计划：[初次详细设计](../plans/PLAN-20261115-002-model-unknown-component-system-design.md)、[本次双入口修订与交接](../plans/PLAN-20261115-003-model-unknown-react-markdown-handoff.md)。
- 配套设计：[分层与依赖设计](component-dependencies-20261115-overview.md)、[Markdown 声明与读写器协议](markdown-components-20261115-protocol.md)。本文定义普通 React 组件；协议文档定义可选声明适配，两者共享 UI 实现。文件中的路径与接口均为拟实施契约。
- 状态：整体详细设计；C001 Button、C002 IconButton、C003 ButtonGroup、C004 Link、C005 Icon、C006 Text、C007 Heading、C008 Stack、C009 Grid、C010 Divider、C011 Card、C012 Image、C013 Avatar、C014 Badge、C015 Tag、C016 Input、C017 Textarea、C020 Checkbox、C021 RadioGroup、C022 Switch、C034 SearchField 已实现并自动化验证，其余 71 项仍是规格。第 9 节保留参考代码，实际源码和结果见第 14–33 节；不能把目录总数当成实现数量。

## 1. 设计输入与范围

已确认的需求：独立自包含 React 组件；尽量少依赖和小体积导入；未来支持数百至数千组件；覆盖后台、一般 Web、金融业务、消费与移动场景；逐组件设计接口和实现职责，附代表性代码；统一主题，同时允许某个实例单独覆盖颜色、圆角等属性。普通网页直接使用传统 React API；同时用于 LLM 生成的 Markdown，通过用户自控的 `plugin-xxx` 代码围栏解析与 React 渲染接入基于 live-markdown 的读写器。简单组件默认写法短，复杂需求逐步展开。

本文所有未由用户直接指定的具体选择均为 **[设计假设]**，供后续产品验证：采用 Web/响应式 React，移动场景指移动浏览器而非 React Native；中文文案为例，接口允许本地化；组件不内置请求、交易或支付服务；首版使用普通 DOM/SVG，重绘制引擎独立交付。覆盖场景不代表第一阶段实现整个目录。

“一个定义好的组件”仍包括 **内容/值模型 + View UI 代码 + 绘制偏好**，另有状态、事件、无障碍、依赖和样式入口。这是设计分类，不意味着所有 React props 都必须包进 `data` 与 `ui`。Button 用 children/onClick/variant，Input 用 value/onChange，Table 用 rows/columns；复杂图表可用有实际含义的 data/encoding。Markdown 作者接口才以可序列化字段表达其中一个受约束的子集，适配器负责映射到正常 React props。

核心定位是可独立使用的 React UI 库。声明协议是额外入口；普通网页不需要安装或了解解析器、schema、动作 registry 和 live-markdown。本文取代早期强制 data/ui 包装的设计，尚无已发布 API 或存量组件需要迁移。

## 2. 从真实任务推导组件

以下场景来自常见产品工作流与公开设计系统的对照，不是本项目真实访问日志。G 表示跨场景高频，D 表示领域内高频，M 表示常见但依赖具体场景；均为定性设计判断。

| 场景 | 用户任务流与信息主次 | 核心组件 | 频率依据 |
| --- | --- | --- | --- |
| S01 后台数据管理 | 定位记录 → 搜索/筛选 → 看列表 → 看详情或编辑；列表为主体，创建为主行动 | SearchField、FilterBar、DataTable、Pagination、DetailPanel | 工作台反复发生，G |
| S02 录入与设置 | 填写 → 检查错误 → 提交 → 获得反馈；字段为主体，提交为主行动 | Form、FormField、Input、Select、Checkbox、Button、Alert | 后台、注册、结算、设置共有，G |
| S03 查看详情和文档 | 识别对象 → 阅读分组信息 → 按需展开或操作 | Heading、DescriptionList、Card、Tabs、Accordion、Timeline | 跨业务阅读任务，G |
| S04 导航与定位 | 识别当前位置 → 选择目的地 → 返回或切换 | AppShell、NavList、Breadcrumb、Tabs、Menu、SearchField | 页面切换与对象定位，G |
| S05 指标与报告 | 看关键指标 → 比较变化 → 查看明细 | Statistic、MetricGrid、LineChart、BarChart、DataTable | 管理和分析产品内高频，D |
| S06 内容与媒体 | 浏览列表 → 看正文/图片 → 继续浏览或反馈 | List、Image、Avatar、Tag、Carousel、InfiniteList | 内容产品内高频，D |
| S07 商品与结算 | 浏览商品 → 选规格/数量 → 加入购物车 → 核对结算 | ProductCard、ProductGallery、Rating、ShoppingCart、CheckoutPanel | 消费产品内高频，D |
| S08 移动操作 | 触摸导航 → 看内容 → 打开操作面板 → 刷新/继续加载 | BottomNav、ActionSheet、Drawer、PullToRefresh、InfiniteList | 移动浏览器内高频，D |
| S09 行情观察 | 搜索标的 → 看报价/涨跌 → 看走势与盘口 | QuoteList、QuoteCard、PriceText、TrendIndicator、CandlestickChart、OrderBook | 金融信息产品内高频，D |
| S10 交易与持仓管理 | 查看条件 → 输入意图 → 核对 → 由业务执行 → 看状态 | TradeForm、ConfirmDialog、PositionTable、Alert、NumberInput | 有交易功能的系统内高频，D |

G 的判断是组件跨多个工作流反复出现，D 是至少一个领域关键路径必需；M 用于补充任务。频率与实现顺序分开：Dialog 使用频率高，但焦点管理复杂，依赖能力完成后再交付；CandlestickChart 对金融高频，不应迫使普通表单安装图表引擎。

常见表单与确认流程可参考 [GOV.UK 模式目录](https://design-system.service.gov.uk/patterns/)；列表操作、筛选与分页的组合参考 [Carbon 数据表格指南](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines)。这些资料用来核对任务覆盖，不证明本项目的使用频率。

### 页面组合与布局约束

| 页面 | 主体与主行动 | 次级区域 | 窄屏处理 |
| --- | --- | --- | --- |
| 列表页 | 结果列表；“新建”或任务指定的一个主行动 | 筛选、批量操作、分页 | 筛选折入 Drawer；表格横向滚动或使用明确配置的摘要卡片 |
| 编辑页 | 表单与提交 | 说明、取消、局部验证 | 单列字段；提交区保留空间，避免遮住输入与错误 |
| 详情页 | 标题、关键状态、详情 | 历史、相关对象、次级操作 | DescriptionList 改纵向；Tabs 必要时滚动 |
| 指标页 | 关键指标与时间范围 | 趋势、明细和导出 | MetricGrid 减列；图表保留可读轴和文本摘要 |
| 商品页 | 商品与价格、当前主行动 | 规格、评价、关联内容 | 图片与购买区域纵向组织；底部行动区考虑安全区 |
| 行情/交易页 | 当前标的、价格或订单意图 | 走势、盘口、持仓 | 明确切换区域，避免把桌面多列压缩为不可读小字 |

这些是结构约束，不是已确认的高保真页面。组件允许被不同页面组合，但不会强制每页必须包含整套模块。

## 3. 为什么分层，以及如何判定归属

分层解决三个具体问题：共享变化的影响范围可追踪；轻量组件不会反向拉入场景区块和重依赖；上千组件有稳定的组合与维护规则。层级用于依赖检查，功能域用于查找，发布包用于安装和版本边界。

| 层级 | 判定问题 | 典型内容 | 依赖范围 |
| --- | --- | --- | --- |
| L0 工具 | 是否脱离 React/DOM 也成立？ | key 校验、日期字符串校验、十进制展示辅助、类型 | L0 有向依赖；首版无第三方运行时依赖 |
| L1 交互能力 | 是否表达可复用交互而没有品牌外观？ | 受控状态、焦点、键盘列表、定位、Portal | L0、明确声明的 L1、必要 React peer |
| L2 基础视觉 | 是否是一个可独立使用的语义元素或简单容器？ | Button、Input、Card、Text、原生 Select | L0/L1、明确声明的 L2 |
| L3 通用组合 | 是否形成业务无关的完整交互或数据呈现？ | SearchField、Dialog、DataTable、DatePicker | L0–L2、明确声明的 L3 |
| L4 场景区块 | 是否表达“查记录/编辑对象/看报价”等完整任务片段？ | DataListPanel、CheckoutPanel、TradeForm | L0–L3、明确声明的 L4 |

归属不按代码行数判断：复杂焦点处理仍是 L1；原生 Select 是 L2，自绘带搜索的 Combobox 是 L3；Table 是 L2 的语义表格，含选择排序的 DataTable 是 L3，带业务筛选和操作区域的 DataListPanel 是 L4。

所有层禁止向上依赖；同层只允许目录中列出的具体有向边，禁止环；可跳层。React peer、标准 DOM、构建工具不属于组件目录层级。L4 应用适配入口可以依赖业务 SDK，但通用 L4 区块只收数据并发出事件。

L0/L1 不是必须给使用者增加的包装组件。以下能力按真实需要建立，默认私有：`controllable-state`、`stable-id`、`merged-refs`、`focus-scope`、`dismiss-layer`、`roving-focus`、`floating-position`、`live-region`、`collection-key`、`number-format`、`local-date`。每项独立模块；Portal/DOM 能力不得由 Button 等不需要它的组件引入。当前仅实现实际需要的 L0 纯类型和类名工具，L1 能力尚未建立。

## 4. 统一的组件定义

### 4.1 按受众区分接口，按语义区分内容

| 部分 | 装什么 | 不装什么 |
| --- | --- | --- |
| 内容/值 props | children、label、rows、items、value、币种/时区；根据组件语义选名 | 不为追求形式一致而强制包进 data |
| 配置/绘制 props | variant、size、density、columns、encoding 等各有明确含义的配置 | 不把业务行为、权限与运行时状态放进视觉配置 |
| `View` | 语义 DOM、状态映射、事件处理、样式类与可访问性 | 自动联网、全库注册、隐式业务状态 |
| 顶层状态/行为 props | disabled、loading、open/defaultOpen、selectionMode、事件回调 | 同一个值的第二份来源 |
| 内容与局部 renderer | children、icon、header、footer、renderItem、renderCell 等具名 ReactNode/函数 | 不为了可序列化限制普通网页使用 React 能力 |
| `className/style/ref` | 根节点扩展、普通 CSS 最后覆盖、原生节点引用 | 不受约束的任意内部 DOM 选择器承诺 |

Button 内容用 children，外观用 variant/tone/size，状态用 disabled/loading，激活用原生 onClick。DataTable 的 rows 是业务记录，columns 是字段到单元格的映射，sort/selectedKeys 是运行时状态，density 是绘制偏好，selectionMode 是交互能力。这些字段可以同处 props 顶层，语义上仍分开；无需通过嵌套才能表达边界。

React API 允许 ReactNode、回调、泛型 Row、renderCell 和 File 对象。只有 Markdown 作者格式必须是可序列化数据：label 映射到 children，action 映射为宿主处理器，单元格 renderer 只允许已注册的格式名。协议不能从 JSX 的任意 props 自动生成可靠 schema，必须为每类组件设计精选子集。

| 接口 | 受众 | 最短 Button | 复杂度和兼容边界 |
| --- | --- | --- | --- |
| React 公开 API | 普通网页开发者 | `<Button onClick={refreshReport}>刷新报告</Button>` | 传统 props、函数、children、ref、原生属性；库版本管理 |
| Markdown 作者 API | 人和 LLM | `{"label":"刷新报告","action":"refreshReport"}` | 围栏已选类型；ui/action 对象等按需增加；声明协议版本管理 |
| 适配内部 API | 解析、校验、渲染模块 | 已校验的 descriptor + 宿主上下文 | 内部携带类型、稳定身份、版本、来源、状态和动作绑定；不要求作者照抄 |

图表的借鉴价值在于区分数据、字段映射和绘制选择。[ECharts dataset](https://echarts.apache.org/handbook/en/concepts/dataset/) 与 [Vega-Lite specification](https://vega.github.io/vega-lite/docs/spec.html) 可用于理解这类分离；本项目不把任何图表库的整份 option 作为所有 UI 的共同 API。Button、表单、导航、图表各有不同的领域模型；共同统一的是主题、依赖、状态约定和适配生命周期。

可序列化不等于应该持久化：密码、一次性验证码等仅在必要的内存状态中存在，不因适配支持 JSON 而进入文档、日志或持久配置。

### 4.2 基础类型与统一约定

下列是共享语义的设计类型，不是强制公共包装或运行时注册机制。各组件 Props 和声明 UI 类型分别列出支持字段；禁止通用 any 或任意字符串索引吞掉拼写错误。

```ts
type Key = string;
type Tone = "neutral" | "primary" | "success" | "warning" | "danger";
type ControlSize = "sm" | "md" | "lg";
type Density = "compact" | "comfortable";
type Radius = "none" | "sm" | "md" | "lg" | "full" | number;
type DecimalString = string; // 十进制普通记法；输入校验禁止 NaN/Infinity/指数歧义
type LocalDate = string;     // YYYY-MM-DD，须验证真实日期，不隐含时区
type Instant = string;       // 带 Z 或明确偏移的 ISO 8601 时间
type LoadState = "idle" | "loading" | "ready" | "error";
type Item = { key: Key; label: string; disabled?: boolean };
type Action = { key: Key; label: string; disabled?: boolean; intent?: "normal" | "destructive" };
type SurfaceOverride = {
  color?: string; background?: string; borderColor?: string;
  radius?: Radius; shadow?: "none" | "sm" | "md" | "lg";
};
type ComponentAppearance = SurfaceOverride & {
  states?: { hover?: SurfaceOverride; active?: SurfaceOverride; disabled?: SurfaceOverride };
  focusRingColor?: string;
};
// 这是语义词汇；React 接口以 props/style、必要的具名部位提供能力。
// 作者 ButtonUI 在自己的适配模块定义，不进入核心 ButtonProps。
```

- 列表 key 使用稳定业务 ID，禁止以数组下标维持跨排序选择。数字字段注明单位，百分比统一以 ratio 表示 0–1；缺失值为 null，零是有效值。
- 金融精确值使用 DecimalString，不在绘制组件内把字符串强制转成浮点数做结算；整数计数可使用 number。绘制格式不修改提交值。
- value 与 defaultValue 互斥；checked 与 defaultChecked、open 与 defaultOpen、selectedKeys 与 defaultSelectedKeys 同理。首版受控/非受控模式在生命周期内固定；只读受控值需显式 readOnly，交互受控值需回调。
- 原生 Input/Checkbox 等保留顶层 value/defaultValue、checked/defaultChecked、原生事件和约束；不另设 data.value。`onChange` 接原生 React 事件，组合组件的 `onValueChange` 接业务值。视觉尺寸命名 `controlSize` 以避开原生 Input/Select 的数字 size；Button 无该原生冲突，可用 size。React 对受控输入的约束见 [官方 input 文档](https://react.dev/reference/react-dom/components/input)。
- 回调描述用户意图，不自动等待 Promise 或默认发请求；宿主管理 loading、错误与结果。涉及提交或删除的区块必须显式回调才能执行。
- 集合异步状态由 loadState 管理，空态由 ready 且 items 为空派生；已有数据刷新时保留内容，用 isRefreshing 标记；失败但有旧数据时保留旧内容并展示错误/过期提示。
- `undefined` 表示采用默认/继承值；覆盖对象中的 null 无特殊“清空”语义。数组整体替换；明确嵌套字段逐字段合并，不递归合并任意用户对象。

### 4.3 文件和发布单元

每项必须导出 `{Name}` 和 `{Name}Props`。复杂数据模型按业务语义命名，如 TableColumn、Metric、QuoteSnapshot；只有独立复用有价值时才导出模型类型，不为 Button 人为制造 ButtonData。目录中 XData 的缩写只是模型说明，交叉引用在实现时改成已命名的数据类型。作者 schema/type 属于可选适配包，不能成为核心组件的类型依赖。拟定结构：

```text
packages/<package>/src/<domain>/<kebab-name>/
  types.ts          # 正常 React props、必要模型、事件与具名内容接口
  <Name>.tsx        # UI 实现，只有本组件需要的 import
  style.css         # 自身样式及必要子组件样式引用
  index.ts          # 明确的公共导出
  component.meta.json # 构建期层级、入口、依赖、预算；不进入运行时
  <Name>.test.tsx   # 有价值的行为验证
```

下文每项的“代码”指定该文件渲染什么和负责什么；完整路径按此规则生成，所有路径均是拟建路径。简单组件不经过通用 defineComponent 工厂。全目录元数据仅用于文档、依赖分析与构建；Markdown 可建立宿主显式挑选的小 registry，不能自动导入全目录。具体适配包文件结构与 schema 版本见协议设计。

## 5. 主题与实例覆盖：统一但不僵硬

### 5.1 四级设计变量与覆盖顺序

采用原始 tokens → 语义 tokens → 组件样式规则 → 实例覆盖。有限绘制 props 选择组件规则；CSS 变量以“组件默认值 < 当前主题/嵌套主题 < 实例变量”解析；普通 style 的具体 CSS 属性遵循行内样式优先级。className 按正常 CSS 层叠参与，不能与 style/CSS 变量简单写成任意情况下都成立的全序。库不使用 `!important`。Markdown ui 映射到相同 props 和实例变量，不另外运行一套主题系统。

| 级别 | 内容 | 作用范围 |
| --- | --- | --- |
| 原始 tokens | 调色板、字阶、间距、圆角等级 | 主题编译输入 |
| 语义 tokens | surface、text、border、primary、danger、focus、market-up/down | 当前主题区域及其子树 |
| 组件规则 | Button 各变体、Input 边框、Card 面板、Table 选中行 | 某类组件 |
| 实例绘制 props | 当前组件的 variant、size/controlSize、density 等 | 当前实例 |
| 实例样式 | style/className、公开的组件变量、必要的部位样式 | 当前实例的指定部位；作者侧入口为 ui |

主题以 CSS 自定义属性为主，根容器用 class/data 属性选择主题，可嵌套局部主题。基础组件 CSS 自带同一套 token 默认值，无主题文件仍可用；主题样式是可选入口，所有组件不依赖运行时 ThemeProvider。需要 Portal 的组件必须复制主题上下文标记/变量或使用指定容器，不能让弹层逃出当前主题后变色。

可选配置对象用于生成主题样式或设置容器 CSS 变量，不作为全库运行时依赖。动态切换主题只更新容器属性；SSR 输出确定初始属性，不能在服务端渲染时访问 window。system 模式通过媒体查询处理，避免首屏颜色跳变。

### 5.2 统一 tokens 与推荐风格组合

以下均为 [设计假设]，是视觉起点，需在组件实现时验证对比度与真实排版。

| 维度 | 初始规则 |
| --- | --- |
| 间距 | 0 / 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 px；变量支持主题替换 |
| 字体 | 系统字体栈；正文 16、紧凑桌面 14、辅助 12、标题 20/28，共五档；金融数值支持等宽数字 |
| 控件高度 | sm=32、md=40、lg=48 px；触屏命中区至少按设计目标 44px，视觉尺寸和命中区可分开 |
| 圆角 | none=0、sm=4、md=8、lg=12、full=9999 px；实例可用非负 number 覆盖 |
| 层次 | 背景、内容面板、浮层三类表面；阴影 none/sm/md/lg；浮层有统一层级变量 |
| 浅色 | 背景 #f8fafc，内容 #fff，正文 #0f172a，次要正文 #475569，primary #1d4ed8，danger #b91c1c |
| 深色 | 背景 #0f172a，内容 #1e293b，正文 #f8fafc，次要正文 #cbd5e1；primary 文本与实心按钮前景/背景分别配对 |
| 动效 | 0 / 120 / 200 ms；遵循 prefers-reduced-motion；不以动效阻塞交互 |
| 涨跌色 | market-up、market-down、market-flat 独立于 success/danger；由业务配置 red-up/green-up，数字符号和文字保持含义 |

推荐三套组合，使用同一组件 API：`standard`（通用浅色、40px、8px 圆角）、`compact`（桌面数据密集、32px、4px 圆角）、`soft`（消费内容、48px、12px 圆角）。配色模式 light/dark、金融涨跌色约定与风格组合独立。移动端不会因为选择 compact 就缩小必要命中范围。

正文对比度以 4.5:1 为验收基线；大字阈值与例外按 [WCAG 文字对比度说明](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)。44px 是本设计的触屏目标，不混同于 WCAG 2.2 AA 的 24px 最小目标及间距例外，后者见 [目标尺寸说明](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)。任意自定义颜色无法自动保证对比度，应提供预览与对比度检查，不悄悄改写用户指定颜色。

### 5.3 Button 的多种偏好与协调规则

| 轴 | 可选值 | 默认及规则 |
| --- | --- | --- |
| variant | solid / soft / outline / ghost | 默认 solid；同页主行动通常 solid，次级 outline/ghost |
| tone | neutral / primary / success / warning / danger | 默认 primary；danger 表达风险意图的视觉反馈，不执行危险行为 |
| size | sm / md / lg | 未给定时采用主题控件尺寸；同一表单 Button 与 Input 同高 |
| radius | React style/CSS 变量；声明 ui.radius 使用 token 或 number | 继承主题，允许当前实例改成 14、full 等 |
| fullWidth | false / true | 默认 false；移动提交区可 true |
| iconPosition | start / end | 默认 start；React icon 为 ReactNode，声明 icon 为已注册名称 |
| 局部颜色 | color / background / borderColor | 仅覆盖当前实例；未指定项继续按 theme + variant + tone 解析 |
| 状态颜色 | hover / active / disabled / focusRingColor | 逐状态显式覆盖；未配置状态保留既有状态规则，不假设任意自定义基色都能推导合格颜色 |

例如同页的搜索框 Input 使用默认 md 圆角，搜索 Button 用 solid primary，清空 Button 用 ghost neutral，详情 Card 使用同一面板和圆角 tokens；确认删除 Button 可以 danger，而错误 Alert 共享 danger 语义色。金融下跌值使用 market-down，不借用 danger 造成“下跌等于系统出错”的混淆。

### 5.4 实例覆盖的精确语义

声明侧直接写 `ui.background`、`ui.color`、`ui.radius`，不再增加 overrides 层。color 明确表示文字/图标前景，不表示同时自动换背景、边框或语义 tone。radius 为 token 或非负有限 px 数值。适配器将这些字段映射为组件 CSS 变量，作用于组件公开主体：Button 是 button 根，Input 是输入框，Dialog 是面板而非遮罩；未覆盖属性继续跟随主题。

基础前景/背景/边框变量覆盖默认状态，hover/active 未指定时继承这些实例值，仍可用阴影/轮廓给交互反馈；disabled 默认采用专门禁用色，避免颜色例外抹掉禁用提示。`ui.states.hover/active/disabled` 只覆盖该状态；radius 默认在所有状态继承基础值。focusRingColor 独立控制焦点环，不能移除焦点表示。第 9 节 CSS 明确实现这一顺序。状态覆盖不能让 disabled 按钮重新可点击。

多部位组件的 React API 使用严格类型的 `partStyles`/`partClassNames`，例如 Dialog 为 panel/header/body/footer/overlay，DataTable 为 header/body/row/cell。简单 Button 不暴露此结构。声明侧对应 `ui.parts`，字段白名单逐部位定义；`ui.parts.panel.radius` 优先于 Dialog 主体 radius。禁止将任意嵌套键当 DOM 路径。交互元素替换 renderer 另有语义/ref/事件传递契约，不与外观部位混同。

`style={{ color: "...", borderRadius: 14 }}` 是普通 React 根节点的直接出口；它会按正常 CSS 优先级覆盖状态规则对应属性，使用者须自行维护状态色。需要“默认颜色 + 单独 hover/disabled”时，React 改用公开组件变量，例如 `--bu-button-fg`、`--bu-button-hover-fg`；声明 ui 正是映射到此路径。这是两种明确的覆盖能力，不声称普通行内 color 与 ui.color 在禁用状态完全相同。

实例 CSS 变量按组件命名并在每个组件根重置为 initial，防止同类型嵌套时继承上一个实例的例外；状态变量同样重置。主题变量继续继承。想改变整片区域时设置主题作用域，不用单实例私有变量代替。某个组件开放的变量名属于公开样式契约，内部 `--_` 变量不属于稳定 API。

variant/tone、布局等有限值由组件 CSS 实现；局部任意颜色/圆角写入少量实例 CSS 变量，不引入运行时 CSS-in-JS 引擎。组件只携带自身规则，不把所有主题和所有组件样式捆在一起。

## 6. 组件目录阅读约定

每项均给出 **内容/值模型 / UI 代码 / 绘制偏好 / 状态与事件 / 直接依赖**。字段后的 `?` 为可选；默认值写在绘制部分。这些是完整语义分类，模型中的字段通常直接成为同名 React props；不要求传 `data={...}` 或 `ui={...}`。第 7.12 节逐项固定真实入口及例外，实施时两节一起读。布局类 `{}` 表示无独立业务数据，内容直接用 children。目录中的 slots.x 是“具名内容区域”的概念写法，实际 prop 名称以 7.12 为准；纯布局没有 disabled 状态。

各组件只支持真正有意义的样式变量和部位，不强加 CommonUI 全集。列宽、编码等属于映射配置；值、选择和展开状态保持顶层。目录中旧的 XData 引用是模型简称，最终导出名称按 7.12 及实现类型定义，不依赖声明协议类型。

包记号：core=轻量主包，charts=图表扩展，commerce=消费区块扩展，finance=金融区块扩展，mobile=移动交互扩展。每项的功能域随小节指定。领域包不得让 core 反向引用它。后续具体包名发布前再核实。

优先顺序：W0=四个架构验证样本；W1=跨场景基本能力；W2=常用复杂组合与消费/移动；W3=领域扩展。该顺序表达依赖和交付波次，不把领域高频误写成低价值。下面给出目录规格。

## 7. 逐组件详细目录

表中“依赖”仅列直接视觉组件依赖；所需 L0/L1 能力在代码职责中注明，React peer 不重复列出。“无”指无其他视觉组件依赖，不代表没有 React。静态依赖必须真实计入体积；通过 slots 提供的内容由调用方负责导入。实例样式与声明 ui 映射按第 5 节处理，不在每行重复。

### 7.1 动作与文字（core/actions、core/typography；S01–S10）

| ID / 组件 / 层级·频率·波次 | 内容/值模型 | UI 组件代码与职责 | 绘制偏好：选项与默认 | 状态、事件与直接依赖 |
| --- | --- | --- | --- | --- |
| C001 Button / L2·G·W0 | `{label:string; loadingLabel?:string}` | `Button.tsx` 渲染原生 button、label、可选 icon；保留 type/form/ref，默认 type=button；loading 保留可访问名称 | variant=solid，tone=primary；size 继承主题；fullWidth=false；iconPosition=start；实例样式控制按钮自身 | disabled/loading 默认 false；onClick 为原生事件；loading 时抑制激活；依赖：无，忙碌图形用本地 CSS |
| C002 IconButton / L2·G·W1 | `{label:string}`，label 是必需的可访问名称 | `IconButton.tsx` 使用 Button，图形由 slots.icon 提供；视觉上不显示 label，提供 aria-label | variant=ghost，tone=neutral；size 继承；shape=square/circle 默认 square | 同 Button；Tooltip 不自动引入；依赖：Button |
| C003 ButtonGroup / L3·G·W1 | `{actions:Action[]; label:string}` | `ButtonGroup.tsx` 渲染有名称的 group 和 Button；普通按钮组不冒充 toolbar；保持每项禁用状态 | orientation=horizontal；gap=8；attached=false；size 继承；wrap=true | onAction(key,event)；某项 loading 由 pendingKey 指定；依赖：Button |
| C004 Link / L2·G·W1 | `{label:string; href:string; target?:"_self"/"_blank"}` | `Link.tsx` 渲染 a；由浏览器导航，路由适配在外部；新窗口补安全 rel，保留原生键盘行为 | underline=hover/always/none 默认 hover；tone=primary；外链标记 showExternal=false | onClick 原生事件，可 preventDefault；没有伪 disabled 链接；依赖：无 |
| C005 Icon / L2·G·W1 | `{label?:string}` | `Icon.tsx` 包裹 slots.graphic 的 SVG/图形；有 label 时提供名称，否则装饰性 aria-hidden；不捆整套图标库 | size=16，可选 12/16/20/24/number；color=currentColor；strokeWidth 可选 | 无受控状态和业务事件；依赖：无；不把远程 URL 当内联 SVG 执行 |
| C006 Text / L2·G·W1 | `{text:string}` | `Text.tsx` 渲染 span/p，由 as 限定语义；保留换行策略、长文本和选择能力 | size=body；tone=default/muted/danger；weight=regular；wrap=true；lineClamp 未设 | 无事件；复制能力由宿主实现；依赖：无；空串显示为空，null 由调用者转占位 |
| C007 Heading / L2·G·W1 | `{text:string; level:1/2/3/4/5/6}` | `Heading.tsx` 根据 level 渲染 h1–h6；视觉大小可独立于语义层级 | scale=section；weight=semibold；truncate=false；对齐 start | 无状态；不根据字体大小自动改标题层级；依赖：无 |

### 7.2 布局与内容基础（core/layout、core/content；S01–S10）

| ID / 组件 / 层级·频率·波次 | 内容/值模型 | UI 组件代码与职责 | 绘制偏好：选项与默认 | 状态、事件与直接依赖 |
| --- | --- | --- | --- | --- |
| C008 Stack / L2·G·W1 | `{}`；slots.children 为内容 | `Stack.tsx` 使用 flex 容器；as 限定 div/section/nav 等原生语义，不包装业务卡片 | direction=column；gap=16；align=stretch；justify=start；wrap=false；响应式值按命名断点 | 无交互状态；依赖：无；min-width:0 防止长内容撑破 |
| C009 Grid / L2·G·W1 | `{}`；slots.children | `Grid.tsx` 使用 CSS Grid，列变化由 CSS 断点完成，不监听窗口逐帧设状态 | columns=1；gap=16；可指定 `{base:1,md:2,lg:3}`；minItemWidth 可选且与 columns 模式互斥 | 无事件；依赖：无；不以屏幕缩小为由隐藏关键数据 |
| C010 Divider / L2·G·W1 | `{label?:string}` | `Divider.tsx` 使用 hr 或具明确 separator 语义的垂直分隔；带字时组织文本与线 | orientation=horizontal；tone=muted；inset=0；labelPosition=center | 无交互；装饰线可 aria-hidden；依赖：无 |
| C011 Card / L2·G·W0 | `{title?:string; description?:string}` | `Card.tsx` 渲染标题区、body、可选 footer/actions 插槽；标题存在时关联区域名称；不默认整卡可点 | variant=outlined/filled/elevated 默认 outlined；padding=16；radius 继承；parts=header/body/footer | 无隐式点击；可通过明确定义的链接内容导航；依赖：无；空标题区不占位 |
| C012 Image / L2·G·W1 | `{src:string; alt:string; srcSet?:string; sizes?:string; width?:number; height?:number}` | `Image.tsx` 渲染 img，预留比例；错误时显示 slots.fallback 或替代文字；装饰图 alt="" | fit=cover；aspectRatio 未设；radius 继承 | loading=lazy 是顶层加载策略；onLoad/onError；src 变化重置错误；依赖：无；不自动下载未选图片 |
| C013 Avatar / L2·G·W1 | `{name:string; src?:string}` | `Avatar.tsx` 组合 Image 与缩写 fallback；重复姓名场景可显式装饰模式 | size=32，允许 24/32/40/48/number；shape=circle/square 默认 circle | 图片失败回退姓名缩写，不无限重试；依赖：Image |
| C014 Badge / L2·G·W1 | `{text?:string; count?:number}`，两者互斥 | `Badge.tsx` 绘制行内标签或计数；count=0 按 showZero 处理；最大计数只改变显示 | tone=neutral；variant=soft；maxCount=99；showZero=false；size=sm | 不承担点击或删除；依赖：无；超大计数保留完整可访问文本 |
| C015 Tag / L2·G·W1 | `{key?:Key; label:string}` | `Tag.tsx` 绘制标签与可选原生关闭按钮；removable 是能力 prop，selected/disabled 是状态 prop | tone=neutral；variant=soft；size=sm；radius 继承 | onRemove(key)、onClick 按已启用能力；删除按钮有名称；依赖：无；不得嵌套 button |

### 7.3 表单与输入（core/forms；S01、S02、S04、S07、S09、S10）

表单域的 `value?` 与 `defaultValue?` 遵守互斥规则。label 由 FormField 或 aria-label 提供，placeholder 不替代 label。约束如 min、max、required、readOnly 属于数据校验/行为 props，不放 ui。

| ID / 组件 / 层级·频率·波次 | 内容/值模型 | UI 组件代码与职责 | 绘制偏好：选项与默认 | 状态、事件与直接依赖 |
| --- | --- | --- | --- | --- |
| C016 Input / L2·G·W0 | `{value?:string; defaultValue?:string; name?:string; placeholder?:string}` | `Input.tsx` 渲染 input，受支持 type=text/email/tel/url/search/password；透传 id、ref、aria、原生约束；不得在输入时格式化并移动光标 | variant=outlined/filled/unstyled 默认 outlined；controlSize 继承；fullWidth=true；textAlign 由 style 控制 | disabled/readOnly/invalid；onChange 原生事件；焦点与输入法状态内部处理；依赖：无 |
| C017 Textarea / L2·G·W1 | 同 Input 的字符串模型 | `Textarea.tsx` 渲染 textarea；支持原生长度限制，必要 autosize 在布局阶段测量并清理监听 | rows=3；resize=vertical/none/both 默认 vertical；autosize=false，启用时 minRows=3、maxRows=8 | onChange、onBlur 原生事件；保留换行；依赖：无 |
| C018 NumberInput / L3·G·W1 | `{value?:DecimalString\|null; defaultValue?:DecimalString\|null; name?:string}` | `NumberInput.tsx` 保留编辑草稿如空串、负号和小数点；提交/失焦时校验并提交有效十进制值；Input 配 inputMode | size 继承；align=end；showSteppers=false；grouping=false；fractionDigits 仅影响显示 | min/max/step 为 DecimalString 行为约束；onValueChange(value)、onInvalidDraft(text)；不静默把非法值改成 0；依赖：Input、Button |
| C019 PasswordInput / L3·G·W1 | Input 字符串模型 | `PasswordInput.tsx` 使用 Input 与 IconButton，type=password/text；保留 autoComplete；可见状态内部或显式受控 | size 继承；revealPlacement=end；variant=outlined | onChange；visible/defaultVisible、onVisibleChange；切换保持光标；依赖：Input、IconButton；不存储密码 |
| C020 Checkbox / L2·G·W1 | `{checked?:boolean; defaultChecked?:boolean; label:string; value?:string; name?:string}` | `Checkbox.tsx` 原生 input type=checkbox 与 label；indeterminate 通过 DOM 属性同步，不能只画横线 | size 继承；tone=primary；labelPosition=end | indeterminate/disabled/required；onChange 原生事件；Space 切换；依赖：无 |
| C021 RadioGroup / L2·G·W1 | `{items:Item[]; value?:Key; defaultValue?:Key; name?:string; label:string}` | `RadioGroup.tsx` 使用 fieldset/legend 和同名 radio；实现原生分组焦点，不引入通用选项引擎 | orientation=vertical；gap=8；variant=radio/cards 默认 radio | disabled、onValueChange(key)；选项删除后不暗选首项；依赖：无 |
| C022 Switch / L2·G·W1 | `{checked?:boolean; defaultChecked?:boolean; label:string; name?:string}` | `Switch.tsx` 使用 checkbox + switch 语义；可见状态文案不能替代固定可访问名称 | size 继承；tone=primary；labelPosition=start；showStateText=false | disabled、onChange 原生事件；不能仅因请求开始就假定后端成功；依赖：无 |
| C023 Select / L2·G·W1 | `{items:Item[]; value?:Key; defaultValue?:Key; placeholder?:string; name?:string}` | `Select.tsx` 使用原生 select/option；浏览器负责菜单交互；自定义复杂选项转 Combobox | variant=outlined/filled 默认 outlined；size 继承；width=full | disabled/required/invalid；onChange 原生事件；空选项有明确空值约定；依赖：无 |
| C024 Combobox / L3·G·W2 | `{items:Item[]; value?:Key\|null; defaultValue?:Key\|null; query?:string; defaultQuery?:string; placeholder?:string}` | `Combobox.tsx` 使用 Input、Popover、L1 列表键盘能力；当前值与搜索词分开；维护 active descendant | size 继承；placement=bottom-start；maxMenuHeight=280；highlightMatch=true | onValueChange、onQueryChange；loadState；远端筛选由宿主更新 items，组件不联网；Esc/方向键/Enter 与输入法处理；依赖：Input、Popover |
| C025 MultiSelect / L3·G·W2 | `{items:Item[]; selectedKeys?:Key[]; defaultSelectedKeys?:Key[]; query?:string; defaultQuery?:string; placeholder?:string}` | `MultiSelect.tsx` 用 Input、Popover、Tag 和 L1 多选集合/键盘能力；复用底层查询能力，不把单选 Combobox 当多选状态容器 | size 继承；maxVisibleTags=3；summary=counter；placement=bottom-start | onSelectionChange(keys)、onQueryChange；disabled/loadState；选中后菜单保持打开，Esc 关闭；删除 Tag 恢复输入焦点；依赖：Input、Popover、Tag |
| C026 Slider / L2·D·W2 | `{value?:number; defaultValue?:number; min:number; max:number; step?:number; label:string}` | `Slider.tsx` 首版单值使用原生 range；双端范围以后独立组件，避免复杂模式常驻 | orientation=horizontal；showValue=true；tone=primary；trackSize=4 | onValueChange、onValueCommit；min<max，step>0；disabled；依赖：无 |
| C027 DateInput / L2·G·W1 | `{value?:LocalDate\|""; defaultValue?:LocalDate\|""; name?:string}` | `DateInput.tsx` 使用原生 input type=date，值为无时区日期；浏览器决定原生日期 UI | size 继承；variant=outlined；width=full | min/max 为 LocalDate；onChange 原生事件；无效日期拒绝；依赖：无 |
| C028 DatePicker / L3·D·W2 | `{value?:LocalDate\|null; defaultValue?:LocalDate\|null; locale:string}` | `DatePicker.tsx` 使用 Input、Popover、Button 与 L1 日历键盘能力；显示格式与标准提交值分开 | size 继承；placement=bottom-start；weekStartsOn=locale；showWeekNumbers=false；displayFormat=locale | onValueChange；min/max、disabledDates 由参数/谓词明确提供；选月和焦点可恢复；依赖：Input、Popover、Button |
| C029 DateRangePicker / L3·D·W2 | `{value?:{start:LocalDate\|null;end:LocalDate\|null}; defaultValue?:同结构; locale:string}` | `DateRangePicker.tsx` 两个 DatePicker 共享范围草稿；选择未完成不伪造结束日期；结束不得早于开始 | layout=inline/stacked 默认响应式；separator="至"；size 继承 | onValueChange(range)、onCommit(完整范围)；约束与错误文案明确；依赖：DatePicker |
| C030 TimeInput / L2·D·W2 | `{value?:string; defaultValue?:string; name?:string}`，HH:mm 或启用秒时 HH:mm:ss | `TimeInput.tsx` 使用原生 time；表示一天内时间，不独立推断日期和时区 | size 继承；variant=outlined；显示制式遵循 locale/浏览器 | stepSeconds 默认 60，min/max；onChange；依赖：无；跨午夜范围需业务明确 |
| C031 FileUpload / L3·G·W2 | `{files:{key:Key;name:string;sizeBytes:number;status:"queued"/"uploading"/"done"/"error";progress?:number;error?:string}[]}` | `FileUpload.tsx` 原生 file input、Button、文件列表与 Progress；提供选择和拖放入口，不发上传请求 | variant=button/dropzone 默认 button；showSize=true；listLayout=rows | accept/multiple/maxSizeBytes 为约束；onFilesSelect(File[])、onRemove(key)、onRetry(key)；依赖：Button、Progress |
| C032 FormField / L3·G·W1 | `{label:string;description?:string;error?:string;required?:boolean;controlId:string}` | `FormField.tsx` 组织 label、control 插槽、说明、错误；给 control 传 id/aria-describedby/aria-invalid，不依赖运行时克隆未知节点 | labelPosition=top/start 默认 top；labelWidth=auto；gap=8；errorPlacement=below | invalid 由 error/显式状态表达；fieldset 模式支持组；依赖：无；slot 必须接收并应用关联属性 |
| C033 Form / L3·G·W1 | `{name?:string; errorSummary?:{fieldId:string;message:string}[]}` | `Form.tsx` 渲染 form 和可选错误摘要，字段由 children 组合；不自建 schema 引擎；每个 field 管值，onValuesSubmit 提供 FormData | layout=vertical；gap=16；labelWidth 只作为显式传入约定，不注入全局状态 | onSubmit(event)、onValuesSubmit(FormData,event)、onReset；submitting 状态由宿主提供；禁嵌套 form；依赖：无；文件值不被 JSON 化 |
| C034 SearchField / L3·G·W0 | `{value?:string;defaultValue?:string;placeholder?:string;submitLabel?:string}`，submitLabel 默认“搜索” | `SearchField.tsx` 使用 Input、Button；内部不渲染 form，以便嵌入表单；按钮/Enter 发搜索意图，过滤输入法组合回车 | size 继承；variant=outlined；buttonVariant=solid；fullWidth=true | onValueChange、onSearch(query)；disabled/loading；清空能力为 allowClear prop；依赖：Input、Button |

### 7.4 导航与页面骨架（core/navigation；S01、S03、S04、S06、S08）

| ID / 组件 / 层级·频率·波次 | 内容/值模型 | UI 组件代码与职责 | 绘制偏好：选项与默认 | 状态、事件与直接依赖 |
| --- | --- | --- | --- | --- |
| C035 Breadcrumb / L3·G·W1 | `{items:{key:Key;label:string;href?:string}[]}` | `Breadcrumb.tsx` 使用 nav/ol/Link，末项 aria-current=page；截断保留完整可访问路径 | separator="/"；collapseAfter 未设；size=sm | onNavigate(key,event) 可拦截；依赖：Link；不要把最后项渲染成无意义链接 |
| C036 Tabs / L3·G·W1 | `{items:Item[];value?:Key;defaultValue?:Key}`；slots.panel(key) | `Tabs.tsx` 使用 tablist/tab/tabpanel 与 L1 roving-focus；隐藏非当前面板，保留关联 ID | variant=line/pill 默认 line；orientation=horizontal；size 继承；overflow=scroll | onValueChange；activationMode=manual 默认，自动模式需无明显加载延迟；mountPolicy=keepMounted 默认；依赖：无 |
| C037 Pagination / L3·G·W1 | `{page:number;pageSize:number;total:number}`，page 从 1 开始 | `Pagination.tsx` 使用 Button，计算页码和省略区；零条结果仍有稳定区域，不发自动变页事件 | siblingCount=1；showTotal=true；size 继承；variant=numbered/prev-next 默认 numbered | onPageChange(page)；pageSize 选择为显式能力且由宿主控制；依赖：Button；越界给清晰状态而非反复回调 |
| C038 Menu / L3·G·W2 | `{items:(Action & {group?:string;href?:string})[];label:string}` | `Menu.tsx` 使用 Popover、Button、L1 菜单键盘行为；动作与链接语义区分 | placement=bottom-end；density 继承；showShortcuts=false | open/defaultOpen、onOpenChange、onAction；关闭回焦；依赖：Popover、Button；导航列表优先 NavList |
| C039 NavList / L3·G·W1 | `{items:{key:Key;label:string;href:string;children?:同结构[]}[];currentKey?:Key}` | `NavList.tsx` 使用 nav/list/Link；可展开分组保持普通链接 Tab 顺序，不冒充 Menu | orientation=vertical；density 继承；indent=16；showGroupHeadings=true | expandedKeys/defaultExpandedKeys、onExpandedChange、onNavigate；依赖：Link；活跃项 aria-current |
| C040 Stepper / L3·D·W2 | `{steps:{key:Key;label:string;status:"pending"/"current"/"done"/"error"}[];currentKey:Key}` | `Stepper.tsx` 顺序列表，当前步骤 aria-current=step；可跳转时使用 Button，否则文本 | orientation=horizontal，窄屏 vertical；labelPlacement=below；showNumbers=true | onStepRequest(key)；allowNavigation 行为 prop，不自动越过校验；依赖：Button |
| C041 Accordion / L3·G·W1 | `{items:{key:Key;title:string;disabled?:boolean}[];expandedKeys?:Key[];defaultExpandedKeys?:Key[]}`；slots.content(key) | `Accordion.tsx` 标题中 button 对应 region，保留 aria-expanded/controls；按需卸载内容由 mountPolicy 决定 | variant=divided/cards 默认 divided；density 继承；iconPlacement=end | mode=single/multiple 默认 single；onExpandedChange；依赖：无；折叠时恢复内部焦点 |
| C042 AppShell / L4·G·W2 | `{title?:string}`；slots.header/navigation/main/footer | `AppShell.tsx` landmark 容器、跳转主内容链接、可折叠导航区域；不内置 router 或 NavList | navigationWidth=240；headerHeight=56；contentMaxWidth=none；mobileNavigation=collapse/slot 默认 collapse | navigationOpen/defaultNavigationOpen、onNavigationChange；需要移动 Drawer 时由 slots 显式提供；依赖：无 |
| C043 PageHeader / L3·G·W1 | `{title:string;subtitle?:string;breadcrumbs?:{key:Key;label:string;href?:string}[]}` | `PageHeader.tsx` 使用 Heading、Breadcrumb，actions 插槽；标题与页面状态分区 | align=start；density 继承；sticky=false；separator=true | 无隐式请求；依赖：Heading、Breadcrumb；操作按钮由调用方提供，防止全部业务动作常驻 |

### 7.5 反馈与浮层（core/feedback、core/overlay；S01–S10）

| ID / 组件 / 层级·频率·波次 | 内容/值模型 | UI 组件代码与职责 | 绘制偏好：选项与默认 | 状态、事件与直接依赖 |
| --- | --- | --- | --- | --- |
| C044 Spinner / L2·G·W1 | `{label:string}`，可见文字可选 | `Spinner.tsx` 本地 CSS/SVG，提供 status 名称；父级已有状态播报时允许装饰模式 | size=16；tone=primary；showLabel=false；motion 遵循系统 | 无业务状态；依赖：无；禁用动效时保留静态忙碌符号 |
| C045 Skeleton / L2·G·W1 | `{lines?:number}` 默认 1 | `Skeleton.tsx` 保留占位布局，aria-hidden；父区域负责 aria-busy | shape=text/rect/circle 默认 text；width=full；height=按行；animated=true 但尊重减少动效 | 无事件；依赖：无；不随机生成 SSR 不同宽度 |
| C046 Progress / L2·G·W1 | `{value:number\|null;max?:number;label:string}`，max 默认 100 | `Progress.tsx` 原生 progress 或等效语义，null 表示不确定；超范围输入按错误契约处理而不错误播报 | variant=linear/circular 默认 linear；size=md；showValue=false；tone=primary | 无回调；依赖：无；value=0 有效、max 必须正数 |
| C047 Alert / L2·G·W1 | `{title?:string;message:string;severity:"info"/"success"/"warning"/"error"}` | `Alert.tsx` 信息区与可选关闭按钮；紧急内容才 role=alert，普通提示 status/region；icon 为可选插槽 | variant=soft/outlined 默认 soft；showIcon=true（未提供图形时用本地语义标记） | closable=false；onClose；severity 决定默认色，实例样式可局部改色但不改含义；依赖：无 |
| C048 ToastRegion / L3·G·W2 | `{items:{key:Key;message:string;severity:string;durationMs?:number}[]}`，severity 限 Alert 四值 | `ToastRegion.tsx` 使用 Alert 和局部 live region；由宿主持有队列，不提供全局单例 toast() | placement=bottom-end；maxVisible=3；gap=8 | onDismiss(key,reason)；计时在失焦/悬停策略下暂停；重要内容可 duration=0；依赖：Alert；不能替代持续错误信息 |
| C049 Tooltip / L3·G·W2 | `{text:string}`；slots.trigger 接关联属性/ref | `Tooltip.tsx` L1 定位、描述关联和显隐；仅非交互文本；焦点及 hover 均能触发 | placement=top；maxWidth=240 | delayMs=300；open/defaultOpen、onOpenChange；Esc 关闭，移动不作为唯一信息源；依赖：无；不使用模态 Dialog |
| C050 Popover / L3·G·W2 | `{label?:string}`；slots.trigger/content | `Popover.tsx` L1 定位、dismiss-layer 与原生 top layer，默认非模态；公开 trigger/content 关联约定 | placement=bottom-start；offset=8；maxWidth=360；parts=panel/arrow；arrow=false | open/defaultOpen、onOpenChange；closeOnOutside=true；焦点处理按内容语义；依赖：无；继承主题并清理订阅 |
| C051 Dialog / L3·G·W2 | `{title:string;description?:string}`；slots.body/footer | `Dialog.tsx` 模态面板、标题、关闭控件；原生 dialog/showModal 提供焦点约束与背景 inert，L1 负责滚动锁及回焦；留在原 DOM 继承主题 | width=md（480）；size=sm/md/lg/full；parts=panel/header/body/footer/overlay；radius 继承 | open/defaultOpen、onOpenChange(reason)；closeOnEscape=true、closeOnOutside=false；依赖：IconButton；关闭回焦，卸载清理锁 |
| C052 Drawer / L3·G·W2 | Dialog 的标题/描述模型 | `Drawer.tsx` 复用 Dialog 的模态行为和面板结构，滚动体与固定页脚分开 | placement=end/start/bottom 默认 end；width=400；bottomHeight=auto；parts 同 Dialog | open/defaultOpen、onOpenChange；依赖：Dialog；移动安全区；不得手势关闭后仍残留背景锁 |
| C053 EmptyState / L3·G·W1 | `{title:string;description?:string;action?:Action}` | `EmptyState.tsx` 说明将出现什么及可采取行动；可选插图插槽；action 使用 Button | size=md；align=center；illustration=slot/none 默认 none；tone=neutral | onAction(key)；依赖：Button；区分首次无数据与筛选无结果的文案 |
| C054 ErrorState / L3·G·W1 | `{title:string;message:string;retryLabel?:string;referenceId?:string}` | `ErrorState.tsx` 错误说明与 Button 重试；不展示堆栈；referenceId 是可选业务追踪信息 | size=md；align=center；variant=inline/panel 默认 panel | onRetry；retrying 状态由宿主给出；依赖：Button；不可恢复错误不显示无效重试 |
| C055 ConfirmDialog / L3·G·W2 | `{title:string;message:string;confirmLabel:string;cancelLabel?:string;intent?:"normal"/"destructive"}`，cancelLabel 默认“取消” | `ConfirmDialog.tsx` Dialog 与两个 Button；破坏性确认默认焦点在取消，发出确认意图后由宿主决定成功关闭 | confirmVariant=solid；intent 控制默认 tone；size=sm | onConfirm、onCancel；pending/error 显式；依赖：Dialog、Button；不自动执行删除或靠 Promise 自动推断结果 |

### 7.6 数据与数值展示（core/data；S01、S03、S05、S06、S09、S10）

普通 React 的 Row 为泛型记录，要求稳定 key；不限制业务字段必须 JSON。声明适配中的行才限制为 JsonValue。React TableColumn 包含 key/title/field/renderCell/width/align/wrap，直接字段或 renderer 不存在第二份 ui.columns；声明列的格式器为注册格式名，详见协议设计。树节点使用 children，禁止循环结构。

| ID / 组件 / 层级·频率·波次 | 内容/值模型 | UI 组件代码与职责 | 绘制偏好：选项与默认 | 状态、事件与直接依赖 |
| --- | --- | --- | --- | --- |
| C056 List / L2·G·W1 | `{items:Row[];label?:string}`；slots.item(row,index) | `List.tsx` 语义 ul/ol，默认显示 row.label 或 key；item renderer 可组合任意卡片 | variant=plain/divided 默认 plain；orientation=vertical；gap=8；density 继承 | onItemAction 仅在调用方提供对应可操作内容时使用；依赖：无；不自动把 li 变按钮 |
| C057 DescriptionList / L2·G·W1 | `{items:{key:Key;label:string;value:string/number/null}[]}` | `DescriptionList.tsx` 使用 dl/dt/dd；特殊值由 slots.value(item) 渲染 | columns=1（响应式可设）；labelPlacement=start；labelWidth=120；emptyText="—"；bordered=false | 无默认交互；依赖：无；0 与空值区分，长值换行 |
| C058 Table / L2·G·W1 | `{rows:Row[];columns:Column[];caption?:string}` | `Table.tsx` 原生 table/thead/tbody/th/td；默认仅绘制基本值，复杂单元格走 slots.cell；支持列头插槽供 DataTable 扩展 | density 继承；striped=false；border=horizontal；stickyHeader=false；columns 各项设置 width/align/wrap | 无内置排序、选择和请求；依赖：无；语义表格不自动标 role=grid；空体由调用方提供说明 |
| C059 DataTable / L3·G·W2 | TableData 加 `{sort?:{columnKey:Key;direction:"asc"/"desc"}[];selectedKeys?:Key[]}` | `DataTable.tsx` Table、Checkbox、Button；维护表头排序意图和选中状态，默认排序/分页交给宿主；不默认虚拟化 | density 继承；striped=false；stickyHeader=false；parts=header/body/row/cell；selectedRowTone=primary | selectionMode=none/single/multiple，sortMode=manual 默认；onSortChange、onSelectionChange；loadState；依赖：Table、Checkbox、Button；跨页选择按 key 保留且策略显式 |
| C060 Tree / L3·D·W2 | `{nodes:{key:Key;label:string;children?:同结构[];isLeaf?:boolean}[];selectedKeys?:Key[];expandedKeys?:Key[]}` | `Tree.tsx` L1 tree 键盘能力、节点级展开；懒加载由宿主回填，不通过 children 为空猜测加载结束；多选使用 Checkbox | indent=16；showLines=false；density 继承 | selectionMode=none/single/multiple 默认 none；onExpandChange、onSelectionChange、onLoadRequest(key)；依赖：Checkbox；避免海量全树同步渲染 |
| C061 Timeline / L3·D·W2 | `{items:{key:Key;title:string;description?:string;time?:Instant;status?:string}[]}` | `Timeline.tsx` ol 与时间节点；按输入顺序展示，时间使用明确 locale/timeZone，正文可 slot | orientation=vertical；align=start；showConnector=true；markerVariant=dot | onItemAction 由插槽具体动作触发；依赖：无；缺失时间显示占位，不擅自重新排序 |
| C062 Statistic / L3·D·W1 | `{label:string;value:DecimalString/number/null;unit?:string;deltaRatio?:number\|null;locale:string}` | `Statistic.tsx` 标题、NumberText、可选 TrendIndicator；数据缺失和 0 区分 | size=md；align=start；precision=auto；showDelta=true；valueTone=default | loading 由外部状态给出，不自动计数动画；依赖：NumberText、TrendIndicator |
| C063 NumberText / L2·G·W1 | `{value:DecimalString/number/null;unit?:string;locale:string}` | `NumberText.tsx` L0 格式化，显示缺失/异常值；金融字符串保持精度；不含财务运算 | fractionDigits=auto；grouping=true；notation=standard/compact 默认 standard；signDisplay=auto；emptyText="—"；tabular=true | 无事件；依赖：无；compact 只作绘制，完整值可用 accessibleText |
| C064 PriceText / L2·D·W1 | `{amount:DecimalString\|null;currency:string;locale:string}` | `PriceText.tsx` 使用 NumberText 与币种格式；币种小数位由业务提供或已定义规则，金额不转 float 运算 | currencyDisplay=symbol/code 默认 symbol；fractionDigits=currency；signDisplay=auto；emptyText="—" | 无事件；依赖：NumberText；未知币种展示 code，不猜转换汇率 |
| C065 TrendIndicator / L2·D·W1 | `{direction:"up"/"down"/"flat"/"unknown";ratio?:number;label?:string}` | `TrendIndicator.tsx` 符号、方向文本与百分比；不根据字符串颜色猜涨跌；不内置行情计算 | colorConvention=inherit；showArrow=true；showSign=true；precision=2；variant=inline/badge 默认 inline | 无事件；依赖：无；unknown 有明确占位，涨跌符号不随主题改变 |
| C066 ChartFrame / L3·D·W2 | `{title:string;description?:string;summary:string}`；slots.chart/legend/toolbar | `ChartFrame.tsx` 图表标题、绘制区域和可访问文本摘要；不带任何图表引擎 | aspectRatio=16/9；minHeight=240；legendPosition=bottom；parts=header/plot/legend | loadState/error；依赖：EmptyState、ErrorState；空、错误与既有图表保留策略统一 |

### 7.7 通用场景区块（core/blocks；S01–S05）

| ID / 组件 / 层级·频率·波次 | 内容/值模型 | UI 组件代码与职责 | 绘制偏好：选项与默认 | 状态、事件与直接依赖 |
| --- | --- | --- | --- | --- |
| C067 FilterBar / L4·G·W2 | `{query:string;activeFilters:{key:Key;label:string;displayValue:string}[]}`；slots.filters | `FilterBar.tsx` SearchField、Tag、Button；表达搜索、已生效条件、清空意图，具体筛选控件由调用方组合 | layout=inline/wrap 默认 wrap；density 继承；showActiveTags=true；clearVariant=ghost | onQueryChange、onSearch、onRemoveFilter、onClear；loading；依赖：SearchField、Tag、Button；不动态加载所有字段控件 |
| C068 DataListPanel / L4·G·W2 | `{title:string;rows:Row[];columns:Column[];page:number;pageSize:number;total:number}`；slots.filters/actions | `DataListPanel.tsx` PageHeader、DataTable、Pagination、EmptyState、ErrorState；协调区域布局，不获取数据 | density 继承；bordered=true；toolbarPosition=top；paginationPosition=bottom | onPageChange、onSortChange、onSelectionChange、onRetry；loadState/isRefreshing；依赖：PageHeader、DataTable、Pagination、EmptyState、ErrorState |
| C069 DetailPanel / L4·G·W2 | `{title:string;sections:{key:Key;title:string;items:DescriptionListData["items"]}[]}`；slots.section/actions | `DetailPanel.tsx` PageHeader、Card、DescriptionList；空节策略明确，复杂节由渲染插槽替换 | columns=1，桌面可 2；sectionGap=24；labelPlacement=start；sectionVariant=outlined | loadState、onRetry、onAction(key) 仅经已提供动作；依赖：PageHeader、Card、DescriptionList、ErrorState |
| C070 EditFormPanel / L4·G·W2 | `{title:string;submitLabel?:string;cancelLabel?:string;errorSummary?:FormModel["errorSummary"]}`；slots.fields | `EditFormPanel.tsx` PageHeader、Form、Button；只做编辑工作流容器，字段类型和值由调用者管理 | contentWidth=640；actionsAlign=end；stickyActions=false；submitVariant=solid | onValuesSubmit(FormData,event)、onCancel；submitting；依赖：PageHeader、Form、Button；不含动态表单 schema 运行时 |
| C071 MetricGrid / L4·D·W2 | `{items:(StatisticData & {key:Key})[]}` | `MetricGrid.tsx` Grid + Statistic；不把每个指标变成固定高度的大卡片 | columns={base:1,md:2,lg:4}；gap=16；density 继承；divider=false | loadState；依赖：Grid、Statistic；数据差异通过指标文案和单位表达 |
| C072 ChartPanel / L4·D·W2 | ChartFrameData 加 `{rangeLabel?:string;updatedAt?:Instant}`；slots.chart/controls | `ChartPanel.tsx` ChartFrame、Button 刷新入口；范围选择由 controls 提供；不根据字符串注册图表种类 | height=320；toolbarAlign=end；showUpdatedAt=true | onRefresh；loadState/isRefreshing；依赖：ChartFrame、Button；图表 engine/日期控件由调用方独立导入 |
| C073 LoginPanel / L4·G·W2 | `{account:string;password:string;title?:string;error?:string}` | `LoginPanel.tsx` Form、FormField、Input、PasswordInput、Button；处理输入和提交展示，不保存凭据、不请求认证 | width=400；density=comfortable；submitFullWidth=true；slots.brand/footer | onAccountChange、onPasswordChange、onSubmit；submitting；依赖：Form、FormField、Input、PasswordInput、Button；多因素和第三方登录由独立区块扩展 |

### 7.8 消费与商品（commerce/product、commerce/checkout；S06–S08）

| ID / 组件 / 层级·频率·波次 | 内容/值模型 | UI 组件代码与职责 | 绘制偏好：选项与默认 | 状态、事件与直接依赖 |
| --- | --- | --- | --- | --- |
| C074 ProductCard / L4·D·W2 | `{key:Key;title:string;href:string;image?:ImageData;price:PriceTextData;badge?:string;available:boolean}` | `ProductCard.tsx` Card、Image、Link、PriceText、Badge、Button；商品链接与加购按钮分开，禁止嵌套交互目标 | imageRatio=1；titleLines=2；layout=vertical；showAction=true；actionVariant=solid | onAdd(key)、onNavigate；pending；依赖：Card、Image、Link、PriceText、Badge、Button；不可售说明可见 |
| C075 ShoppingCart / L4·D·W2 | `{lines:{key:Key;title:string;unitPrice:PriceTextData;quantity:DecimalString;lineTotal:PriceTextData;available:boolean}[];total:PriceTextData}` | `ShoppingCart.tsx` List、NumberInput、PriceText、Button；显示业务计算的行价与总价，不自行结算折扣/税费 | layout=rows；density 继承；summaryPosition=end/bottom 默认响应式；showUnitPrice=true | onQuantityChange(key,value)、onRemove(key)、onCheckout；pendingKeys；依赖：List、NumberInput、PriceText、Button |
| C076 CheckoutPanel / L4·D·W2 | `{summary:{key:Key;label:string;amount:PriceTextData}[];total:PriceTextData;submitLabel:string;error?:string}`；slots.address/payment | `CheckoutPanel.tsx` Form、DescriptionList、PriceText、Button、Alert；收集提交意图，支付和地址控件通过显式插槽接入 | layout=split/stacked 默认响应式；summarySticky=false；primaryFullWidth=true | onSubmitIntent、submitting；依赖：Form、DescriptionList、PriceText、Button、Alert；不存银行卡数据，不内置支付 SDK |
| C091 ProductGallery / L3·D·W2 | `{images:(ImageData & {key:Key})[];value?:Key;defaultValue?:Key}` | `ProductGallery.tsx` Image、Button 与缩略图选择；原图放大为独立能力，不默认加载弹层和手势引擎 | thumbnails=bottom/start 默认 bottom；aspectRatio=1；fit=contain | onValueChange；方向键及缩略图按钮；依赖：Image、Button；图加载失败可切换，保持 alt |
| C092 Rating / L2·D·W2 | `{value:number;max?:number;count?:number;label:string}`，max 默认 5 | `Rating.tsx` 绘制只读评分图形与文本；不是可编辑星级输入；图形为本地 SVG | size=16；showCount=true；precision=1；tone=warning；symbol=star/dot 默认 star | 无选值事件；依赖：无；value 缺失由调用方用明确占位，不显示成 0 分 |

### 7.9 移动交互（mobile/navigation、mobile/content；S06–S08）

| ID / 组件 / 层级·频率·波次 | 内容/值模型 | UI 组件代码与职责 | 绘制偏好：选项与默认 | 状态、事件与直接依赖 |
| --- | --- | --- | --- | --- |
| C077 BottomNav / L3·D·W2 | `{items:{key:Key;label:string;href:string;badge?:string}[];currentKey:Key}`；slots.icon(key) | `BottomNav.tsx` nav、Link、Badge；当前页可识别；内容区由宿主预留底部高度 | labelVisibility=always；safeArea=true；position=fixed/sticky 默认 fixed；itemWidth=equal | onNavigate；依赖：Link、Badge；建议 3–5 项是布局假设，超出用其他导航而非缩小命中区 |
| C078 ActionSheet / L3·D·W2 | `{title?:string;actions:Action[];cancelLabel?:string}` | `ActionSheet.tsx` Drawer + Button，动作纵向排列；共享模态焦点与关闭逻辑 | placement=bottom；groupSpacing=8；radius=lg；safeArea=true | open/defaultOpen、onOpenChange、onAction；依赖：Drawer、Button；破坏性动作仍由宿主决定是否确认 |
| C079 PullToRefresh / L3·D·W2 | `{label?:string;refreshingLabel?:string}`；slots.content | `PullToRefresh.tsx` 触摸/指针状态机与顶部指示；只在滚动顶部触发，不阻止普通滚动；提供 Button 替代入口 | indicatorPosition=top；showFallbackButton=true | thresholdPx=64；refreshing、onRefresh；同次手势只触发一次；依赖：Spinner、Button；卸载取消监听，不替代浏览器全部触控行为 |
| C080 InfiniteList / L3·D·W2 | `{items:Row[];hasMore:boolean;total?:number;loadMoreLabel?:string;endLabel?:string}`，文案默认“加载更多”/“已显示全部”；slots.item | `InfiniteList.tsx` List、Button、Spinner；观察末端并请求下一页，同时保留可键盘使用的加载按钮 | gap=8；showEndLabel=true；density 继承 | loading/error、onLoadMore；同一请求在 pending 时去重，错误后等待重试；依赖：List、Button、Spinner；不内置虚拟化 |
| C081 Carousel / L3·D·W2 | `{items:{key:Key;label:string}[];index?:number;defaultIndex?:number}`；slots.slide | `Carousel.tsx` CSS scroll-snap + Button；支持键盘前后翻，当前页与总数可读 | aspectRatio=16/9；showDots=true；showArrows=true；gap=0 | onIndexChange；autoplay=false 为行为 prop，启用需暂停控件并尊重减少动效；依赖：Button；不会预下载全部媒体 |

### 7.10 图表（charts/cartesian、charts/financial；S05、S09）

`Point={x:number|string;y:number|null}`；序列 key 稳定，x 的含义由 xType=category/time/number 显式指定，时间点使用 epoch 毫秒。图表数据先由宿主聚合；大样本预算和降采样属于能力边界，不藏进视觉选项。各图表共用薄引擎适配模块，不从全图表聚合入口引用；具体引擎在实施时按体积与功能选择。

| ID / 组件 / 层级·频率·波次 | 内容/值模型 | UI 组件代码与职责 | 绘制偏好：选项与默认 | 状态、事件与直接依赖 |
| --- | --- | --- | --- | --- |
| C088 LineChart / L3·D·W3 | `{series:{key:Key;label:string;points:Point[]}[];xType:"category"/"time"/"number";xUnit?:string;yUnit?:string;summary:string}` | `LineChart.tsx` ChartFrame + 按需折线模块；空点表示缺失，可选择连接但默认保留断点；清理引擎实例和 resize 观察 | curve=linear；showPoints=false；showLegend=true；palette=theme；grid=horizontal；connectNulls=false | onPointSelect(seriesKey,index)；loadState；依赖：ChartFrame；引擎为 charts 依赖，不进入 core |
| C089 BarChart / L3·D·W3 | 与 LineChart 同序列结构，类别顺序由 data 决定 | `BarChart.tsx` ChartFrame + 柱状模块；分组/堆叠一致处理正负数，标签避免遮挡 | orientation=vertical；mode=grouped/stacked 默认 grouped；barRadius=sm；showValues=false；palette=theme | onBarSelect；loadState；依赖：ChartFrame；堆叠零和缺失分别处理 |
| C090 DonutChart / L3·D·W3 | `{items:{key:Key;label:string;value:number}[];summary:string}`，value 为有限非负值 | `DonutChart.tsx` ChartFrame + 环图模块；总值为零显示空态；提供文本数值列表或摘要 | innerRadiusRatio=.6；legendPosition=end；showPercent=true；palette=theme；minLabelAngle=按实现预算 | onSegmentSelect(key)；loadState；依赖：ChartFrame；比例由精确输入计算展示，不能隐含负数 |
| C087 CandlestickChart / L3·D·W3 | `{symbol:string;interval:string;bars:{time:number;open:DecimalString;high:DecimalString;low:DecimalString;close:DecimalString;volume?:DecimalString}[];timeZone:string;summary:string}` | `CandlestickChart.tsx` ChartFrame + K 线适配；校验时间顺序和 OHLC 关系；绘图投影可用数值，但原始精确值保留给 tooltip | marketColors=theme；showVolume=true；crosshair=true；grid=both；priceScale=linear/log 默认 linear | onRangeChange、onCrosshairChange；loadState；依赖：ChartFrame；log 模式拒绝非正价格；历史加载由宿主处理 |

### 7.11 金融业务区块（finance/market、finance/trading；S09、S10）

行情快照统一携带 `asOf:Instant`、币种/单位、可选 stale 标记；不凭动画颜色推断最新性。实时连接和增量合并在宿主/适配包，组件消费已整理的快照。交易类仅表达订单意图，实际校验、授权和执行属于业务服务。

| ID / 组件 / 层级·频率·波次 | 内容/值模型 | UI 组件代码与职责 | 绘制偏好：选项与默认 | 状态、事件与直接依赖 |
| --- | --- | --- | --- | --- |
| C082 QuoteCard / L4·D·W3 | `{symbol:string;name:string;last:DecimalString\|null;currency:string;changeRatio:number\|null;direction:TrendIndicatorData["direction"];asOf:Instant;stale?:boolean}` | `QuoteCard.tsx` Card、PriceText、TrendIndicator；标的名称、现价、变化、数据时间按层级展示 | density 继承；showTimestamp=true；showCurrency=true；flashOnChange=false | onSelect(symbol) 仅有显式动作时；loadState；依赖：Card、PriceText、TrendIndicator；过期状态不能只靠变灰 |
| C083 QuoteList / L4·D·W3 | `{items:(QuoteCardData & {key:Key})[];selectedKey?:Key}` | `QuoteList.tsx` Table + PriceText/TrendIndicator 单元格；按宿主顺序，不自动按每次 tick 重排 | density=compact；columns=symbol/last/change 默认三列；showTimestamp=false；marketColors=theme | onSelect、onSortRequest；loadState；依赖：Table、PriceText、TrendIndicator；批量快照更新避免全列表闪烁 |
| C084 OrderBook / L4·D·W3 | `{symbol:string;asks:{price:DecimalString;quantity:DecimalString}[];bids:同结构[];asOf:Instant;stale?:boolean;priceTick:DecimalString}` | `OrderBook.tsx` Table、NumberText；买卖盘独立区，深度背景只是可视化；由宿主保证序列/快照一致 | levels=10；layout=stacked/side-by-side 默认 stacked；showCumulative=false；depthShading=true；buy/sell tokens 独立于 market-up/down | onPricePick(side,price)；loadState；依赖：Table、NumberText；零量、缺边、过期需可识别；不撮合或聚合订单 |
| C085 TradeForm / L4·D·W3 | `{symbol:string;side:"buy"/"sell";orderType:"market"/"limit";quantity:DecimalString\|null;price:DecimalString\|null;available?:DecimalString;currency:string;priceTick:DecimalString;quantityStep:DecimalString}` | `TradeForm.tsx` Form、FormField、RadioGroup、NumberInput、Button、Alert；价格/数量草稿到订单意图；市价模式不提交隐藏限价 | density=comfortable；layout=vertical；showAvailable=true；submitFullWidth=true；buy/sell 外观走独立语义 tokens | onDraftChange、onSubmitIntent；submitting/error；依赖：Form、FormField、RadioGroup、NumberInput、Button、Alert；确认由宿主组合 ConfirmDialog，不直接下单 |
| C086 PositionTable / L4·D·W3 | `{rows:{key:Key;symbol:string;quantity:DecimalString;averageCost:DecimalString\|null;marketValue:PriceTextData;pnl:PriceTextData;pnlRatio:number\|null}[];asOf:Instant}` | `PositionTable.tsx` DataTable、NumberText、PriceText、TrendIndicator；只展示宿主计算的持仓与损益 | density=compact；columns 默认 symbol/quantity/cost/value/pnl；showRatio=true；marketColors=theme | onRowAction(key,actionKey)、onSortChange；loadState；依赖：DataTable、NumberText、PriceText、TrendIndicator；无自动清仓或估值逻辑 |

目录合计 92 项（C001–C092）；ID 用于文档和元数据追踪，展示顺序按功能域排列，不代表运行时编号。未覆盖的富文本、代码编辑、流程编排、地图、视频剪辑等专用能力需要各自领域设计，不能以一个无边界的“万能组件”填补。金融及图表的外部 API、市场规则和引擎版本尚未选定，不作为本设计已验证结论。

命名例外：Form 的数据类型用 `FormModel`，避免与浏览器原生 `FormData` 重名；事件中的 FormData 始终指浏览器类型。所有表格中的 `/` 表示类型/枚举备选的简写，实施时应写成合法 TypeScript 联合类型。

### 7.12 逐组件普通 React API 映射

本表补全 7.1–7.11 的语义规格，不替代或删减其渲染职责、默认值、状态和依赖。每行给出普通网页直接使用的内容/值 props，以及需要特别命名的扩展入口。**未列出的绘制字段按前表同名顶层 props 提供**；仅以下例外按本表转换：原生输入/选择的视觉 size → controlSize；overrides → 第 5 节公开组件变量；parts → partStyles/partClassNames；slots → 此表具名 props。数据字段与绘制字段同名时不能机械展开，须按下表或组件专用类型消歧。

事件和受控状态保持前表约定的顶层位置；普通 DOM 属性在对应原生根上保留。复杂组件须列出 root ref 指向；不把 wrapper ref 与 input/table ref 混为一谈。React 的 key/ref 是框架接口，业务 ID 使用 itemKey/productKey 或集合项 key，不能指望组件从 props.key 读取业务值。集合项内容可以使用 ReactNode，但行为、label 可访问名称必须有明确语义。所有回调都来自宿主代码，普通网页不必注册 action 字符串。

| ID / 组件 | 内容、值和配置的实际 props | 具名内容、状态或接口例外 |
| --- | --- | --- |
| C001 Button | children、loadingLabel；variant/tone/size | icon、iconPosition；onClick；原生 type/form/ref；无 label/data/ui 包装 |
| C002 IconButton | 必填 aria-label；variant/tone/size/shape | icon；复用 Button；作者 label 映射 aria-label，不新增重复 label prop |
| C003 ButtonGroup | actions、label、pendingKey | onAction(key,event)；actions 中的 ButtonGroupAction 为普通动作描述，无宿主 registry 依赖 |
| C004 Link | children、href、target、rel | onClick/ref；路由封装由应用提供 |
| C005 Icon | children 为 SVG/图形；label 可选 | label 缺省为装饰性；size/color 为视觉 props |
| C006 Text | children、as | size/tone/weight/wrap/lineClamp；允许富文本子节点 |
| C007 Heading | children、level | scale/weight/truncate/align；不将 level 塞进视觉 size |
| C008 Stack | children、as | direction/gap/align/justify/wrap；响应式值属于绘制配置 |
| C009 Grid | children | columns 或 minItemWidth 互斥；gap |
| C010 Divider | label | orientation/tone/inset/labelPosition；标签可为 ReactNode |
| C011 Card | title、description、children | footer、actions；partStyles/partClassNames；root ref 指外容器 |
| C012 Image | src、alt、srcSet、sizes、width、height | fallback；原生 loading/onLoad/onError；ref 指 img |
| C013 Avatar | name、src | decorative；size/shape；图像替代规则保持前表 |
| C014 Badge | text 或 count 互斥 | maxCount/showZero；正文 text 可 ReactNode，count 为数值 |
| C015 Tag | children、itemKey | removable、selected、disabled；onRemove(itemKey)；不从 props.key 取值 |
| C016 Input | value/defaultValue、name、placeholder、type | 原生 onChange/ref；视觉 controlSize，原生 size 保留数字含义 |
| C017 Textarea | value/defaultValue、name、placeholder | 原生 rows/onChange/ref；resize/autosize/minRows/maxRows |
| C018 NumberInput | value/defaultValue、name、min/max/step | onValueChange/onInvalidDraft；controlSize；inputRef 指实际输入 |
| C019 PasswordInput | value/defaultValue、name、placeholder | onChange、visible/defaultVisible/onVisibleChange；controlSize、inputRef |
| C020 Checkbox | checked/defaultChecked、label、value、name | 原生 onChange；indeterminate；controlSize；ref 指 input |
| C021 RadioGroup | items、value/defaultValue、name、label | onValueChange；orientation/variant；ref 指 fieldset |
| C022 Switch | checked/defaultChecked、label、name | 原生 onChange；controlSize；ref 指 input |
| C023 Select | items、value/defaultValue、placeholder、name | 原生 onChange/ref；视觉 controlSize；原生 size 为可见选项数 |
| C024 Combobox | items、value/defaultValue、query/defaultQuery、placeholder | onValueChange/onQueryChange；controlSize；renderOption；inputRef |
| C025 MultiSelect | items、selectedKeys/defaultSelectedKeys、query/defaultQuery | onSelectionChange/onQueryChange；controlSize；renderOption；inputRef |
| C026 Slider | value/defaultValue、min/max/step、label | onValueChange/onValueCommit；原生 range ref |
| C027 DateInput | value/defaultValue、name、min/max | 原生 onChange/ref；controlSize；YYYY-MM-DD |
| C028 DatePicker | value/defaultValue、locale、min/max、disabledDates | onValueChange；disabledDates 为日期集合或谓词的明确联合；controlSize |
| C029 DateRangePicker | value/defaultValue、locale、min/max | onValueChange/onCommit；controlSize；完整与未完成范围分开 |
| C030 TimeInput | value/defaultValue、name、min/max、stepSeconds | onChange/ref；controlSize；组件将 stepSeconds 映射原生 step |
| C031 FileUpload | files、accept、multiple、maxSizeBytes | onFilesSelect(File[])/onRemove/onRetry；文件元信息不包含浏览器 File |
| C032 FormField | label、description、error、required、controlId | children 为 `(controlProps) => ReactNode`；必须应用 id/aria 关联 |
| C033 Form | name、errorSummary、children、submitting | 原生 onSubmit(event) 保留；可选 onValuesSubmit(FormData,event) 为便利回调，二者同时存在时先 onSubmit，未 preventDefault 才自动阻止默认并调用 onValuesSubmit；onReset 原生 |
| C034 SearchField | value/defaultValue、placeholder、submitLabel | onValueChange/onSearch；controlSize、buttonVariant、allowClear；root 非 form，inputRef 指 input |
| C035 Breadcrumb | items | onNavigate；separator 可 ReactNode |
| C036 Tabs | items、value/defaultValue | renderPanel(key)、onValueChange、activationMode、mountPolicy |
| C037 Pagination | page、pageSize、total | onPageChange/onPageSizeChange；size；不自动请求数据 |
| C038 Menu | items、label | trigger、open/defaultOpen/onOpenChange/onAction；trigger 采用定义好的 render prop 以接收交互属性/ref |
| C039 NavList | items、currentKey、expandedKeys/defaultExpandedKeys | onExpandedChange/onNavigate；嵌套项仍为链接列表 |
| C040 Stepper | steps、currentKey | onStepRequest、allowNavigation；步骤状态由应用提供 |
| C041 Accordion | items、expandedKeys/defaultExpandedKeys | renderContent(key)、mode、mountPolicy、onExpandedChange |
| C042 AppShell | title、children 为 main | header、navigation、footer、mobileNavigationContent；navigationOpen/defaultNavigationOpen/onNavigationChange |
| C043 PageHeader | title、subtitle、breadcrumbs | actions；Heading 语义层级显式 headingLevel，默认 1 |
| C044 Spinner | label | decorative；showLabel/size/tone |
| C045 Skeleton | lines | shape/width/height/animated；非业务数据 |
| C046 Progress | value、max、label | value=null 为不确定进度；状态保持前表 |
| C047 Alert | title、children、severity | icon、actions；variant；closable/onClose；children 对应模型 message，支持 ReactNode |
| C048 ToastRegion | items | onDismiss；每个 item 为消息模型；无全局 toast 单例 |
| C049 Tooltip | content | children 为触发 render prop；open/defaultOpen/onOpenChange；不得把不可聚焦 div 当默认触发 |
| C050 Popover | children 为浮层内容 | trigger 为 render prop；open/defaultOpen/onOpenChange；原生 top layer 保留原 DOM |
| C051 Dialog | title、description、children | footer；open/defaultOpen/onOpenChange；initialFocusRef；ref 指原生 dialog 面板 |
| C052 Drawer | title、description、children | footer；复用 Dialog 状态/焦点契约；placement/size 为面板绘制含义 |
| C053 EmptyState | title、description、action | illustration；onAction(key)，未提供时不出现可执行动作 |
| C054 ErrorState | title、message、retryLabel、referenceId | details；onRetry、retrying；可恢复错误由宿主决定 |
| C055 ConfirmDialog | title、message、confirmLabel、cancelLabel、intent | open/onOpenChange/onConfirm/onCancel；pending/error；不自执行业务 |
| C056 List | items | renderItem(item,index)；getKey(item) 或已包含 item.key 的明确契约；不隐式 JSON.stringify |
| C057 DescriptionList | items | item.value 可 ReactNode；columns/labelWidth/emptyText 等为绘制配置 |
| C058 Table | rows、columns、caption | TableColumn<Row> 的 title/renderCell 可 ReactNode/函数；ref 指 table |
| C059 DataTable | rows、columns、caption、sort/defaultSort、selectedKeys/defaultSelectedKeys | onSortChange/onSelectionChange；selectionMode；详见 9.3 |
| C060 Tree | nodes、expandedKeys/defaultExpandedKeys、selectedKeys/defaultSelectedKeys | renderLabel、onExpandChange/onSelectionChange/onLoadRequest；selectionMode |
| C061 Timeline | items | renderContent；时间是 Instant，格式由 locale/timeZone 控制 |
| C062 Statistic | label、value、unit、deltaRatio、locale | prefix/suffix；value 精确模型与 NumberText 一致；loading |
| C063 NumberText | value、unit、locale | notation/grouping/fractionDigits/signDisplay；缺失为 null，0 保持有效 |
| C064 PriceText | amount、currency、locale | currencyDisplay/fractionDigits/signDisplay；精度不用于结算 |
| C065 TrendIndicator | direction、ratio、label | showArrow/showSign/colorConvention；不从正负色推断业务方向 |
| C066 ChartFrame | title、description、summary、children | legend、toolbar；loadState/error；partStyles/partClassNames；不选择图表引擎 |
| C067 FilterBar | query、activeFilters | filters、actions；onQueryChange/onSearch/onRemoveFilter/onClear |
| C068 DataListPanel | title、rows、columns、page、pageSize、total | filters、actions；sort/selectedKeys 及对应事件明确透传 DataTable，不藏内部第二份状态 |
| C069 DetailPanel | title、sections | renderSection、actions；onRetry/onAction；只读默认 |
| C070 EditFormPanel | title、submitLabel、cancelLabel、errorSummary、children 为字段 | onValuesSubmit(FormData,event)、onCancel；submitting；可用 formProps.onSubmit 接原生事件 |
| C071 MetricGrid | items | 每项为 Metric 模型；columns/gap/density/divider；loadState |
| C072 ChartPanel | title、description、summary、rangeLabel、updatedAt、children 为图表 | controls、onRefresh；不接一个隐式加载所有引擎的 type prop |
| C073 LoginPanel | account、password、title、error | brand、footer；onAccountChange/onPasswordChange/onSubmit；仅内存状态 |
| C074 ProductCard | productKey、title、href、image、price、badge、available | onAdd(productKey)/onNavigate；pending；业务 key 不是 React key |
| C075 ShoppingCart | lines、total | onQuantityChange/onRemove/onCheckout；pendingKeys |
| C076 CheckoutPanel | summary、total、submitLabel、error | address、payment；onSubmitIntent、submitting；不承担支付处理 |
| C077 BottomNav | items、currentKey | renderIcon(key)；onNavigate；安全区留白由布局共同负责 |
| C078 ActionSheet | title、actions、cancelLabel | open/defaultOpen/onOpenChange/onAction；动作名属于应用语义 |
| C079 PullToRefresh | label、refreshingLabel、children | refreshing/onRefresh/thresholdPx；清理手势监听 |
| C080 InfiniteList | items、hasMore、total、loadMoreLabel、endLabel | renderItem；loading/error/onLoadMore；首版不虚拟化 |
| C081 Carousel | items、index/defaultIndex | renderSlide；onIndexChange/autoplay；启用自动播放须暂停控制 |
| C082 QuoteCard | symbol、name、last、currency、changeRatio、direction、asOf、stale | onSelect；不在组件内订阅行情 |
| C083 QuoteList | items、selectedKey | onSelect/onSortRequest；columns 为金融列选择，与 TableColumn 类型分开命名 |
| C084 OrderBook | symbol、asks、bids、asOf、stale、priceTick | onPricePick；levels/layout/depthShading；展示整合后的快照 |
| C085 TradeForm | symbol、side、orderType、quantity、price、available、currency、priceTick、quantityStep | onDraftChange/onSubmitIntent；submitting/error；不自行下单 |
| C086 PositionTable | rows、asOf、sort/defaultSort | onRowAction/onSortChange；columns 为领域列配置；不自动估值 |
| C087 CandlestickChart | symbol、interval、bars、timeZone、summary | onRangeChange/onCrosshairChange；图表包单独导入 |
| C088 LineChart | series、xType、xUnit、yUnit、summary | onPointSelect；当前规范化点模型无需额外 encoding；未来原始 records 模式另行设计互斥输入 |
| C089 BarChart | series、xType、xUnit、yUnit、summary | onBarSelect；orientation/mode；与 LineChart 共用点模型 |
| C090 DonutChart | items、summary | onSegmentSelect；innerRadiusRatio/legendPosition/showPercent |
| C091 ProductGallery | images、value/defaultValue | onValueChange；thumbnails/aspectRatio/fit |
| C092 Rating | value、max、count、label | 只读；size/showCount/precision/tone/symbol |

这张表也划定声明适配边界：ReactNode、函数、DOM ref、File、Portal 容器都不能直接写入 JSON。可序列化 adapter 只为具体用例开放可表达的替代形式；未设计适配的组件仍可在普通网页正常使用，不能因此修改它的核心 API。表单事件的显式命名覆盖早期目录中 `Form.onSubmit(FormData,event)` 的简称，实际原生 onSubmit 不能偷偷改签名；CheckoutPanel 使用 onSubmitIntent 避免与内层 Form 原生事件混淆。

## 8. 依赖图与大规模组织

以下图中的箭头为“依赖”。完整直接边以第 7 节每项的依赖列为准，构建时生成同层白名单，不靠图示猜测所有边。

```mermaid
flowchart TD
  DataListPanel --> DataTable
  DataListPanel --> Pagination
  DataTable --> Table
  DataTable --> Checkbox
  DataTable --> Button
  FilterBar --> SearchField
  SearchField --> Input
  SearchField --> Button
  TradeForm --> NumberInput
  NumberInput --> Input
  NumberInput --> Button
  MultiSelect --> Input
  MultiSelect --> Popover
  MultiSelect --> Tag
  ConfirmDialog --> Dialog
  ConfirmDialog --> Button
  Drawer --> Dialog
  ActionSheet --> Drawer
  Dialog --> IconButton
  IconButton --> Button
  QuoteCard --> PriceText
  PriceText --> NumberText
```

同层复用包含 `IconButton → Button`、`Avatar → Image`、`PriceText → NumberText` 等 L2 边，以及 `ConfirmDialog → Dialog`、`Drawer → Dialog`、`DateRangePicker → DatePicker` 等 L3 边。这些复用有明确接口，不开放反向依赖。布局不强制包一层 Stack，简单 DOM 可以直接写，避免为了图形整齐增加组件树。

每个新组件必须归属一个功能域、一个层级、一个发布包，并声明直接依赖。没有任何上层组件的名字出现在 L0/L1 公共类型里；若某共享类型带场景含义，应留在该场景层，通过泛型/回调传递稳定数据边界。

首版使用单主包的组件子路径；charts、commerce、finance、mobile 只在实际开发对应功能时创建。共享模块保留静态 ESM 图，库构建不为每个入口内联重复的整套运行时。源码引用可以共享，发布产物能否去重必须检查单组件和组合使用两种情况。

## 9. 代表性接口与实现样本

### 9.1 Button：普通 React API，原生语义和局部扩展

以下为参考实现，重点演示接口和样式边界；使用 forwardRef 形式，实际 React 支持矩阵在开发时确定。代码不依赖 Markdown、schema 或全局 Provider，也不为了统一结构增加 data/ui prop。所有公开变量会在组件根重置，主题 tokens 保持继承。

```tsx
// 用途：传统 React Button，支持 children、原生事件、ref、有限绘制 props 与 CSS 变量。
// 准备：React、React 类型与 TSX 构建环境；代码是参考模块，样式见下段。
// 预期：最少 <Button onClick={handler}>标签</Button>，实例外观不影响其他组件。
import { forwardRef, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";

type StyleProperty = "fg" | "bg" | "border" | "radius" | "shadow";
type StyleState = "hover-" | "active-" | "disabled-" | "";
export type ButtonStyle = CSSProperties & Partial<Record<
  `--bu-button-${StyleState}${StyleProperty}` | "--bu-button-focus", string
>>;
export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "style"> & {
  variant?: "solid" | "soft" | "outline" | "ghost";
  tone?: "neutral" | "primary" | "success" | "warning" | "danger";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  iconPosition?: "start" | "end";
  icon?: ReactNode;
  loading?: boolean;
  loadingLabel?: string;
  style?: ButtonStyle;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { children, variant = "solid", tone = "primary", size, fullWidth = false,
    iconPosition = "start", icon, loading = false, loadingLabel,
    disabled = false, className, style, type = "button", ...native }, ref,
) {
  return (
    <button
      {...native}
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || native["aria-busy"]}
      className={["bu-button", className].filter(Boolean).join(" ")}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-full-width={fullWidth || undefined}
      data-icon-position={iconPosition}
      style={style}
    >
      {loading ? <span className="bu-button__busy" aria-hidden="true">…</span> : null}
      {icon ? <span className="bu-button__icon" aria-hidden="true">{icon}</span> : null}
      <span>{loading ? loadingLabel ?? children : children}</span>
    </button>
  );
});
```

下面是对应的核心 CSS 规则，展示 fallback、实例状态覆盖与主题关系。完整交付还应验证所有 tone 色对、浏览器状态和视觉回归矩阵；不能据此声称整个组件已验收。

```css
.bu-button {
  --bu-button-fg: initial;
  --bu-button-bg: initial;
  --bu-button-border: initial;
  --bu-button-radius: initial;
  --bu-button-shadow: initial;
  --bu-button-hover-fg: initial;
  --bu-button-hover-bg: initial;
  --bu-button-hover-border: initial;
  --bu-button-hover-radius: initial;
  --bu-button-hover-shadow: initial;
  --bu-button-active-fg: initial;
  --bu-button-active-bg: initial;
  --bu-button-active-border: initial;
  --bu-button-active-radius: initial;
  --bu-button-active-shadow: initial;
  --bu-button-disabled-fg: initial;
  --bu-button-disabled-bg: initial;
  --bu-button-disabled-border: initial;
  --bu-button-disabled-radius: initial;
  --bu-button-disabled-shadow: initial;
  --bu-button-focus: initial;
  --_solid: var(--bu-primary-solid, #1d4ed8);
  --_on-solid: var(--bu-primary-on-solid, #fff);
  --_text: var(--bu-primary-text, #1d4ed8);
  --_soft: var(--bu-primary-soft, #eff6ff);
  --_bg: var(--_solid);
  --_fg: var(--_on-solid);
  --_border: transparent;
  --_radius: var(--bu-radius-md, 8px);
  --_height: var(--bu-control-height, 40px);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--bu-space-2, 8px);
  min-height: var(--_height);
  padding: 0 var(--bu-control-padding, 16px);
  font: inherit;
  border: 1px solid var(--bu-button-border, var(--_border));
  border-radius: var(--bu-button-radius, var(--_radius));
  color: var(--bu-button-fg, var(--_fg));
  background: var(--bu-button-bg, var(--_bg));
  box-shadow: var(--bu-button-shadow, none);
  cursor: pointer;
}
.bu-button[data-tone="neutral"] {
  --_solid: var(--bu-neutral-solid, #334155);
  --_on-solid: var(--bu-neutral-on-solid, #fff);
  --_text: var(--bu-neutral-text, #334155);
  --_soft: var(--bu-neutral-soft, #f1f5f9);
}
.bu-button[data-tone="danger"] {
  --_solid: var(--bu-danger-solid, #b91c1c);
  --_on-solid: var(--bu-danger-on-solid, #fff);
  --_text: var(--bu-danger-text, #b91c1c);
  --_soft: var(--bu-danger-soft, #fef2f2);
}
.bu-button[data-tone="success"] {
  --_solid: var(--bu-success-solid, #15803d);
  --_on-solid: var(--bu-success-on-solid, #fff);
  --_text: var(--bu-success-text, #15803d);
  --_soft: var(--bu-success-soft, #f0fdf4);
}
.bu-button[data-tone="warning"] {
  --_solid: var(--bu-warning-solid, #92400e);
  --_on-solid: var(--bu-warning-on-solid, #fff);
  --_text: var(--bu-warning-text, #92400e);
  --_soft: var(--bu-warning-soft, #fffbeb);
}
.bu-button[data-variant="soft"] { --_bg: var(--_soft); --_fg: var(--_text); }
.bu-button[data-variant="outline"] { --_bg: transparent; --_fg: var(--_text); --_border: var(--_text); }
.bu-button[data-variant="ghost"] { --_bg: transparent; --_fg: var(--_text); }
.bu-button[data-size="sm"] { --_height: 32px; }
.bu-button[data-size="md"] { --_height: 40px; }
.bu-button[data-size="lg"] { --_height: 48px; }
.bu-button[data-full-width] { width: 100%; }
.bu-button[data-icon-position="end"] .bu-button__icon { order: 1; }
.bu-button:hover:not(:disabled) {
  background: var(--bu-button-hover-bg, var(--bu-button-bg, var(--_bg)));
  color: var(--bu-button-hover-fg, var(--bu-button-fg, var(--_fg)));
  border-color: var(--bu-button-hover-border, var(--bu-button-border, var(--_border)));
  border-radius: var(--bu-button-hover-radius, var(--bu-button-radius, var(--_radius)));
  box-shadow: var(--bu-button-hover-shadow, inset 0 0 0 1px currentColor);
}
.bu-button:active:not(:disabled) {
  background: var(--bu-button-active-bg, var(--bu-button-bg, var(--_bg)));
  color: var(--bu-button-active-fg, var(--bu-button-fg, var(--_fg)));
  border-color: var(--bu-button-active-border, var(--bu-button-border, var(--_border)));
  border-radius: var(--bu-button-active-radius, var(--bu-button-radius, var(--_radius)));
  box-shadow: var(--bu-button-active-shadow, inset 0 0 0 1px currentColor);
}
.bu-button:disabled {
  background: var(--bu-button-disabled-bg, var(--bu-disabled-bg, #e2e8f0));
  color: var(--bu-button-disabled-fg, var(--bu-disabled-fg, #64748b));
  border-color: var(--bu-button-disabled-border, transparent);
  border-radius: var(--bu-button-disabled-radius, var(--bu-button-radius, var(--_radius)));
  box-shadow: var(--bu-button-disabled-shadow, none);
  cursor: not-allowed;
}
.bu-button:focus-visible { outline: 2px solid var(--bu-button-focus, var(--bu-focus, #2563eb)); outline-offset: 2px; }
@media (pointer: coarse) { .bu-button { min-height: max(44px, var(--_height)); min-width: 44px; } }
```

### 9.2 协调与例外可以共存

下面是可独立放入已有 React/TSX 演示项目的使用例子。主按钮跟随主题；第二个按钮使用用户熟悉的普通 style；第三个展示需要精确状态控制时的组件变量。不依赖业务后端或其他示例初始化。

```tsx
// 用途：同一主题下普通样式覆盖和状态覆盖。
// 准备：将上一节保存为 Button.tsx、button.css，安装 React 与 TSX 构建工具。
// 运行：在已有演示项目入口渲染 Example，再执行该项目的 pnpm dev。
// 预期：三个按钮分别显示主题样式、局部例外、状态例外；点击更新文字。
import { useState, type CSSProperties } from "react";
import { Button } from "./Button";
import "./button.css";

export function Example() {
  const [message, setMessage] = useState("");
  const refreshReport = () => setMessage("已请求刷新报告");
  const theme = {
    "--bu-primary-solid": "#1d4ed8",
    "--bu-primary-on-solid": "#ffffff",
    "--bu-radius-md": "8px",
    "--bu-control-height": "40px",
    display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap",
  } as CSSProperties;
  return (
    <section style={theme} aria-label="操作示例">
      <Button onClick={refreshReport}>刷新报告</Button>
      <Button variant="outline" style={{ color: "#6d28d9", borderRadius: 14 }}
        onClick={refreshReport}>局部样式</Button>
      <Button variant="outline" style={{
        "--bu-button-fg": "#6d28d9", "--bu-button-radius": "14px",
        "--bu-button-hover-fg": "#5b21b6",
      }} onClick={refreshReport}>状态样式</Button>
      <p role="status">{message}</p>
    </section>
  );
}
```

普通 style 的 color 会持续覆盖该 CSS 属性；组件变量保留 disabled 的默认语义，适合声明 ui 的映射。color 不自动改 outline 边框，需同时改边框时明确设置 borderColor 或对应变量。这里的本地模块只用于独立验证设计参考代码，不鼓励消费项目引用私有源码。当前可运行的公开子路径例子位于 examples/basic，已经由真实 pack 和浏览器检查验证；本节参考代码与生产源码不要求逐字一致，见第 14 节。

### 9.3 DataTable：业务记录、列映射、交互状态与绘制偏好

以下是尚未实现的DataTable公开接口样本。静态Table已在0.0.46实现，实际TableColumn见[Table API](table-20261117-api.md)；DataTable将复用该类型并增加排序与选择，虚拟化、列拖动、导出独立增强。columns 可含函数，这是普通网页的合理能力；Markdown 适配另有可序列化列格式，不序列化函数。

```ts
import type { ReactNode, CSSProperties, Ref } from "react";
type RowKey = string;
type Sort = { columnKey: string; direction: "asc" | "desc" };
export type TableColumn<Row> = {
  key: string;
  title: ReactNode;
  field?: keyof Row;
  renderCell?: (row: Row) => ReactNode;
  width?: number | string;
  align?: "start" | "center" | "end";
  wrap?: boolean;
};
export interface DataTableProps<Row extends { key: RowKey }> {
  rows: readonly Row[];
  columns: readonly TableColumn<Row>[];
  caption?: ReactNode;
  sort?: readonly Sort[];
  defaultSort?: readonly Sort[];
  selectedKeys?: readonly RowKey[];
  defaultSelectedKeys?: readonly RowKey[];
  selectionMode?: "none" | "single" | "multiple";
  density?: "compact" | "comfortable";
  striped?: boolean;
  stickyHeader?: boolean;
  selectedRowTone?: "neutral" | "primary";
  loadState?: "idle" | "loading" | "ready" | "error";
  onSortChange?: (next: readonly Sort[]) => void;
  onSelectionChange?: (next: readonly RowKey[]) => void;
  className?: string;
  style?: CSSProperties;
  partStyles?: Partial<Record<"header" | "body" | "row" | "cell", CSSProperties>>;
  partClassNames?: Partial<Record<"header" | "body" | "row" | "cell", string>>;
  ref?: Ref<HTMLTableElement>;
}
```

columns 的宽度或对齐不改变 rows；sort 改变只通知宿主，组件不默默改变传入的记录顺序。宿主决定本地排序还是请求服务。selectedKeys 引用稳定 row.key，不复制行对象。field 与 renderCell 同时存在时 renderCell 决定展示，field 仍可用于排序元信息；两者都没有则允许空白/操作列，但不能擅自 stringify 整行。选择列使用 Checkbox，普通单元格不自动获得 spreadsheet 键盘模型。value/defaultValue 类互斥规则同样适用于 sort/defaultSort 等成对配置，实施类型应表达并运行时检查该契约。

## 10. 统一状态、交互与错误边界

| 家族 | 必须覆盖的状态 | 可访问性与恢复要求 |
| --- | --- | --- |
| 动作 | 默认、hover、active、focus-visible、disabled、loading | 原生键盘激活；icon-only 必须有名称；loading 不造成布局跳动或重复提交 |
| 输入 | 空值、有值、聚焦、只读、禁用、非法草稿、验证错误、输入法组合 | label 与错误关联；placeholder 不是 label；不因格式化破坏光标；错误恢复后保留输入 |
| 选择/导航 | 当前项、无选择、禁用项、部分选中、展开、空集合 | 键盘顺序和语义一致；选项删除不擅自选新值；隐藏内容不会继续获取焦点 |
| 列表/区块 | 初次加载、无记录、筛选无结果、刷新、失败、旧数据、极端长文本 | 空态解释下一步；失败可重试；刷新保留可用数据；更新不意外丢失焦点与选择 |
| 浮层 | 关闭、打开、内部滚动、嵌套、关闭中/卸载 | 明确初始焦点、退出路径和回焦；背景锁引用计数；弹层卸载清理监听和 DOM |
| 图片/媒体 | 有图、无图、加载失败、比例差异、缩略图切换 | alt 文本；不布局抖动；失败可回退；自动播放有控制 |
| 图表 | 空数据、全零、缺点、异常值、长标签、重叠序列、窄屏 | 文本摘要/表格替代；颜色之外有形状/标签；数据变化不自动重置用户选区 |
| 金融 | 零值、负值、高精度、缺价、过期快照、乱序输入、行情刷新 | 时间和单位可见；数据异常不伪装为 0；涨跌与错误语义分离；组件不自行补算真实交易结果 |

交互行为参考 WAI-ARIA 模式，但优先使用原生元素。模态 Dialog 需要将焦点置于内部、限制 Tab 顺序并在关闭后恢复合理焦点；Combobox 需区分输入文本、候选列表与当前选择。[Dialog 模式](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)、[Combobox 模式](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)。其他家族按 [APG 模式目录](https://www.w3.org/WAI/ARIA/apg/patterns/) 逐项验收，不把加 role 当成已实现交互。

非法配置与用户输入错误分开：重复 key、循环树、无效 radius、负 max 等属于调用契约错误，开发环境给明确诊断；用户输入到一半的数字、缺少必填项属于可恢复表单状态，不能直接抛出错误卸载页面。原始异常不得被 UI 自动吞掉后显示成正常数据。

布局与主题同样进入状态矩阵：light/dark × standard/compact/soft × 默认/局部覆盖 × 窄屏/宽屏。颜色覆盖不允许组件内部再擅自修改指定值；验收工具报告不合格组合，使用者调整或采用已验证预设。

### Portal 与主题继承的实现约束

L1 Portal 在使用指定容器时继承该容器作用域；默认挂到 body 时，需要从最近的主题作用域复制已声明的主题 tokens、dir 和主题标记到门户根，并在打开期间响应相关主题属性/变量变化以及 system 模式变化。只复制主题变量，不复制某个 Button 的实例私有覆盖。所有观察在关闭/卸载时清理，模块导入阶段不访问 DOM。主题快照读取、嵌套浮层及 SSR hydration 需专门测试，不能仅复制一次 class 就声称支持动态主题。

## 11. 体积、性能与依赖控制

- 继续采用原设计的首阶段预算：Button、Input、Card 各自完整闭包 JS+CSS gzip ≤3 KiB；SearchField ≤8 KiB，React peer 外置。Button/Input 当前实测分别 1,711/1,103 bytes，Card/SearchField 尚未实现；详见第 14 节。
- 图表、金融、电商、移动区块有各自入口和依赖闭包；消费某个扩展不自动加载其他扩展。配置某个 prop 关闭某能力不等于静态 import 已被裁剪，重能力需独立入口。
- 多种颜色/圆角由 tokens 和实例 CSS 变量表达；不会为每种颜色生成一个组件，也不为覆盖一处属性引入通用主题运行时。
- 组件样式引用实际依赖，组合入口提供完整 CSS。共同使用 Input 和 SearchField 时检查 CSS/JS 共享，禁止按每个入口复制整套基础样式。
- 普通列表、表格默认不虚拟化，避免把复杂滚动机制传给所有使用者；达到实施时约定的数据规模预算后使用独立虚拟化入口，并明确高度、焦点和屏幕阅读器边界。
- 实时行情由外部状态层节流、合并更新，组件按稳定 key 消费快照；不在每个 QuoteCard 建 websocket。图表卸载销毁引擎、订阅和观察器。
- 构建期检查层级、实际 import/CSS 图、同层白名单、无环、包导出、类型声明与运行时依赖；共享模块改变时通过反向依赖图确定验证范围。

## 12. 交付顺序与验收标准

| 波次 | 交付目标 | 验收重点 |
| --- | --- | --- |
| W0 | Button、Input、Card、SearchField；基础 tokens、实例覆盖、打包安装测量 | 单组件独立接入、跨层复用、主题协调与局部例外共存，体积可复现 |
| W1 | 目录中跨场景基础输入、展示、导航、状态组件 | 能组合完成常见录入/详情/简单列表，原生语义和错误恢复可靠 |
| W2 | 复杂交互、数据区块、消费/移动组件 | 表单、筛选列表、商品结算和移动操作完整；焦点与触控专项验证 |
| W3 | 图表与金融扩展 | 引擎/业务适配隔离，高精度、时区、实时状态及数据异常处理明确 |

用户最新要求完成设计后实施一两个常用组件作为样板。当前选择 W0 的 Button、Input 先实现，连同真实需要的底层模块、工程结构、样式和验证；Card、SearchField 是后续补齐项，不能把两件样板完成当作整个 W0 四件套已完成。Markdown 的 M0/M1 优先级见协议设计，首批不自动引入读写器运行时。每个实施阶段验证后独立提交。

每个组件的完成定义：

1. 普通 React props、模型、绘制配置、事件和具名内容接口与目录及 7.12 映射一致；声明适配另有 schema，不反向约束核心。必填字段、默认值和受控规则可查。
2. 单独安装发布包后，组件及 CSS 入口可用；无需全局 Provider 或隐式初始化。
3. 默认样式协调；实例颜色、圆角、状态覆盖与 style 的优先级通过验证；兄弟实例不受影响。
4. 相应状态矩阵、键盘/触摸/辅助技术语义、极端内容和资源清理通过测试。
5. 依赖闭包与声明一致，体积满足该组件预算；组合使用不产生不合理重复。
6. 有一个面向真实任务的最短示例；复杂配置由类型、文档和必要专项示例承载，不为每种颜色复制例子。

## 13. 本次设计复核与未决边界

已据设计自查修正：MultiSelect 复用 L1 多选能力而非把单选 Combobox 强制转为多选；AppShell 不默认引入移动 Drawer；Table 列的宽度/对齐属于列配置；SearchField 的按钮文案为 submitLabel 内容 prop；Form 模型命名避开浏览器 FormData；实例 radius 和颜色覆盖不会通过全局 token 泄漏给其他组件。

尚未覆盖：其他 90 项组件、所有主题色对、复杂控件完整键盘交互、Portal 动态主题跟随、完整 React/TypeScript/浏览器版本矩阵、图表引擎及大数据性能。Button/Input 已有实际消费与浏览器证据；不将其外推到未实现组件。

高频排序的开放依据是实际消费项目：接入后统计组件出现页面数、关键任务覆盖和使用反馈，再调整波次。品牌、精确主题色和各领域扩展名单是 [设计假设]，可按后续项目修改；用户已确认的覆盖范围、三项组件主体与实例可覆盖性保持不变。

本文的外部资料分别用于任务对照、React 行为和可访问性规则，架构、目录、接口、默认值与预算为本项目设计选择；未从外部来源推断任何用户使用统计。

### 历史验证记录（20:26 版本）

2026-11-15 20:26，Codex（具体模型 ID 未知）完成文档与接口自查：

- 92 项组件 ID 唯一且连续，分别为 L2 34 项、L3 42 项、L4 16 项；L0/L1 为按需共享能力，不混入视觉组件数量。
- 117 条目录直接依赖均引用已定义组件；自动检查未发现向上依赖或依赖环。该结论针对设计清单，不替代未来实际 import 图检查。
- 高频分类为 G 60 项、D 32 项，均为场景推导而非统计。W0/W1/W2/W3 分别为 4/42/37/9 项。
- 文档本地链接、表格列、代码围栏、目录字段和行尾格式已校验。
- 从本文提取的类型契约、Button.tsx、Example.tsx 在隔离临时目录通过 TypeScript 7.0.2 严格类型检查，使用 @types/react 19.3.0、@types/react-dom 19.3.0；没有向项目添加依赖。
- 未执行浏览器视觉/交互测试，也未测试 React 18 或真实打包体积；代码示例的运行与整体组件完成状态保持上述边界。

### 当前修订验证（21:16 版本）

92 项详细目录与原依赖边保留，新增 92 项普通 React API 映射；自动检查确认 ID/名称对应完整、117 边无向上依赖和环。主设计与协议里的代表 TS/TSX 严格类型检查通过，6 个作者 JSON 可解析，所有文档的本地链接、表格、围栏和 diff 格式检查通过。检查方法和具体环境见计划 003 的结果，未执行浏览器或真实包体积验证。

用户最新授权下一阶段实施 Button、Input 两件常用样板及核心底层，并按阶段多次提交。本次完整设计仍覆盖 92 项，不因首批范围小而压缩目录；当前没有用文档类型检查冒充实现完成。

## 14. 两组件样板已交付（2026-11-15 21:54）

代码基准为 `106580f3111d0c891d79183a60e4bc8ec5fb833d`。Button 实现位于 `packages/core/src/actions/button/Button.tsx:5`，Input 位于 `packages/core/src/forms/input/Input.tsx:6`；输入互斥类型在 `packages/core/src/forms/input/types.ts:7`。两者普通 React API、独立 types/CSS/meta 和 L0 共享模块已经存在；没有 Markdown runtime 或全局 Provider。

实际工程以 component.meta.json 作为构建期元数据、pnpm workspace 管理单 core 包、tsc 输出 ESM/types、CSS 独立复制；Node 24.14.1、React 19.3.1、TypeScript 5.9.3、系统 Chrome 150 为实测环境。

Button 默认忙碌图形使用覆盖定位保持尺寸；显式 loadingLabel 改变文案时按正常内容排版，宿主可设 minWidth。Input 视觉宽度为 fullWidth，默认 true；controlSize 与原生 size 不冲突。可选 theme.css 已提供 light/dark、compact/comfortable 和 soft 起点，system 模式与完整主题编译仍为后续能力。

完整 `pnpm verify` 已通过：4 项工具测试、8 项浏览器测试、真实包安装与类型/SSR/hydration、实际 import/CSS 图及导入隔离。Button/Input/组合完整 JS+CSS gzip 分别为 1,711/1,103/2,264 bytes；React peer 排除，gzip level 9。详见[阶段 006 结果](../plans/PLAN-20261115-006-model-unknown-input-and-delivery-OUTCOME.md)。

使用者从[独立例子](../../examples/basic/README.md)开始，扩展者阅读[扩展指南](../../CONTRIBUTING.md)。Card/SearchField 和 Markdown 接入分别在[后续索引](../TODOS.md)跟踪；原四件套计划尚未整体完成。目录与接口细节全部保留，首批两件实现不缩减整体设计范围。

## 15. Card 扩展（2026-11-15 23:24）

本节为 WORKTREE，基准 `776887464203d522b16412c340aa02805fe028a8`。Card 的原生 section/ref、标题与说明关联、空区域和部位实现见 `packages/core/src/content/card/Card.tsx:10`；公开类型见 `packages/core/src/content/card/types.ts:9`，样式见 `packages/core/src/content/card/style.css:2`。标题层级可独立选择，actions/footer 由宿主传内容，无其他视觉依赖。

接口取舍与覆盖语义见 [Card 设计](card-20261115-api.md)。五组独立代码/UI 例子位于 `examples/basic/003-card.tsx:47`，在线/离线均使用相同源码。完整验证含 24 项 Chrome 测试，Card 完整 JS+CSS gzip 为 1,243 bytes，Button/Input 保持 1,727/1,103；此时 SearchField 尚未完成。详见[Card 结果](../plans/PLAN-20261115-014-model-unknown-card-OUTCOME.md)。

## 16. SearchField 扩展（2026-11-15 23:42）

本节为 WORKTREE，基准 `d33c3ba30fe1e577b5454718a435cd6aa4185681`。SearchField 的值、非 form 根与 ref 位于 `packages/core/src/forms/search-field/SearchField.tsx:8`；reset 和清理第 23 行，搜索/原生约束第 46 行，Enter/组合过滤第 58 行。原生属性属于 input，根 className/style/ref 与 inputRef、三个样式部位分开；类型见 `packages/core/src/forms/search-field/types.ts:19`，取舍见 [SearchField 设计](search-field-20261115-api.md)。

组合 CSS 从 `packages/core/src/forms/search-field/style.css:1` 静态引入 Input/Button，默认无需调用者再列子样式。六组独立例子位于 `examples/basic/004-search-field.tsx:48`，每组左代码右 UI、窄屏上下。完整 `pnpm verify` 的 34 项 Chrome 测试通过；SearchField/与 Input 并用/四件组合完整 gzip 为 3,263/3,270/4,062 bytes，基础三件保持不变。真实平台输入法全过程未验证，继续在原 TODO 跟踪，详见[结果](../plans/PLAN-20261115-015-model-unknown-search-field-OUTCOME.md)。

## 17. IconButton 扩展（2026-11-16 00:01）

本次为 WORKTREE，基准 `e19ac5247643cc43dd20bdefebb93cafb356e600`。IconButton 复用 Button、原生属性/ref 与方圆形映射见 `packages/core/src/actions/icon-button/IconButton.tsx:7`；必填 aria-label/icon 及样式类型见 `packages/core/src/actions/icon-button/types.ts:7`，不新增重复 label。样式静态复用、尺寸与粗指针规则在 `packages/core/src/actions/icon-button/style.css:1`；接口取舍见 [IconButton 设计](icon-button-20261115-api.md)。

五组独立例子见 `examples/basic/005-icon-button.tsx:49`，宽屏左代码右 UI、窄屏上下，离线正常。40 项 Chrome 测试通过，IconButton 含 Button 完整 JS+CSS gzip 1,961 bytes，其余单入口体积不变；独立端口验证与具体边界见[结果](../plans/PLAN-20261115-016-model-unknown-icon-button-OUTCOME.md)。

## 18. ButtonGroup 扩展（2026-11-16 00:29）

本次 WORKTREE 基准 `ba8f8685285d3e97563718477dffbc8335428ca2`。命名普通 group、原始键/事件、pending/禁用与 ref 见 `packages/core/src/actions/button-group/ButtonGroup.tsx:7`；窄区聚焦完整显示在第 17 行。公开类型见 `packages/core/src/actions/button-group/types.ts:14`，横纵/RTL/单项连体规则及静态依赖见 `packages/core/src/actions/button-group/style.css:1`，不引入 toolbar。连体固定一行并局部滚动，wrap 只用于松散组，取舍见 [ButtonGroup 设计](button-group-20261116-api.md)。

五组例子见 `examples/basic/006-button-group.tsx:56`；48 项 Chrome 与 12 项工具通过。ButtonGroup 完整 gzip 2,489 bytes；因共享 CSS 排序修复 IconButton 选择器，IconButton 当前 gzip 1,963 bytes，其余四件体积不变，六件组合 4,936 bytes。详见[结果](../plans/PLAN-20261116-001-model-unknown-button-group-OUTCOME.md)。该阶段按用户要求暂停，后续已收到恢复并持续完成核心工作的指令。

## 19. Link 扩展（2026-11-16 01:42）

本次 WORKTREE 基准 `edae7f307aa6e34b7d10728abbb35e8b73d9f262`。原生 a/children/href/onClick/ref 见 `packages/core/src/actions/link/Link.tsx:19`，显式新窗口安全 rel 合并在第 5 行；公开类型见 `packages/core/src/actions/link/types.ts:9`，下划线/主题/状态与实例隔离见 `style.css:2`。不提供伪禁用或路由器，取舍见 [Link 设计](link-20261116-api.md)。

五组独立例子在 `examples/basic/007-link.tsx:45`，原生导航/取消、新窗口、实际下载和宽窄屏验证见 `tests/browser/link.spec.ts:10`、`:105`。完整 pnpm verify 通过 55 项浏览器和 12 项工具，Link JS+CSS gzip 911 bytes，七件组合 5,434 bytes，其余单入口不变；详情见[结果](../plans/PLAN-20261116-002-model-unknown-link-OUTCOME.md)。核心持续目标仍进行中。

## 20. Icon 扩展（2026-11-16 02:00）

本次 WORKTREE 基准 `3fd29de5106c4b82b8e013670ffcb580aa428ee0`。图形包装、命名/装饰语义、尺寸和描边边界见 `packages/core/src/typography/icon/Icon.tsx:6`，类型入口见 `packages/core/src/typography/icon/types.ts:9`，直接 SVG/img 规则在 `packages/core/src/typography/icon/style.css:2`；不捆图标库，不替代按钮交互。接口取舍见 [Icon 设计](icon-20261116-api.md)。

五组例子位于 `examples/basic/008-icon.tsx:57`，名称/尺寸/描边/主题/按钮及宽窄屏验证见 `tests/browser/icon.spec.ts:9`、`:77`。完整检查集合通过 61 项浏览器和 12 项工具；Icon 完整 gzip 683 bytes，八件组合 5,751 bytes，其余单入口不变。端口处理、类型约束和测试夹具修复见[结果](../plans/PLAN-20261116-003-model-unknown-icon-OUTCOME.md)。

## 21. Text 扩展（2026-11-16 02:22）

本次 WORKTREE 基准 `8d6f519ce49290640071f67d38a7eb5c6f2ce221`。有限原生标签/HTMLElement ref、富文本和纯 CSS 截行见 `packages/core/src/typography/text/Text.tsx:5`，类型见 `packages/core/src/typography/text/types.ts:6`。根实例颜色与区域字阶见 `packages/core/src/typography/text/style.css:1`，正文 compact/comfortable 的14/16px 在 `packages/core/src/theme/theme.css:65`、`:66`，深浅配色不重置字号。接口取舍与行数/换行优先级见 [Text 设计](text-20261116-api.md)。

五组例子位于 `examples/basic/009-text.tsx:50`，原生语义/样式/密度/截行和宽窄屏验证见 `tests/browser/text.spec.ts:9`、`:101`。完整检查集合通过68项浏览器与12项工具；Text完整gzip 741 bytes，九件组合6,143 bytes，其他单入口不变。默认文字与surface的六种配色对比度均大于4.5:1；自定义配色和实际读屏器未全量验收。详细修订、hover验证现象和测量见[结果](../plans/PLAN-20261116-004-model-unknown-text-OUTCOME.md)。

## 22. Heading 扩展（2026-11-16 02:45）

本次 WORKTREE 基准 `1475d96bfbc97ff00ec6593d79ea5e029593eff3`。h1–h6 与字号独立、原生ref和无效层级拒绝见 `packages/core/src/typography/heading/Heading.tsx:5`、`:8`，类型见 `packages/core/src/typography/heading/types.ts:6`，主题/字重/逻辑对齐/截断见 `packages/core/src/typography/heading/style.css:1`。接口取舍见 [Heading 设计](heading-20261116-api.md)。

四组例子位于 `examples/basic/010-heading.tsx:50`，六级语义/样式/展开和宽窄屏验证见 `tests/browser/heading.spec.ts:9`、`:75`。完整检查集合通过74项浏览器、12项工具和 `tests/consumer/server.tsx:6` 的九种非法层级SSR单元；Heading完整gzip701 bytes，十件组合6,474 bytes，其余单入口不变。详细验证与边界见[结果](../plans/PLAN-20261116-005-model-unknown-heading-OUTCOME.md)。

## 23. Stack 扩展（2026-11-16 03:15）

本次WORKTREE基准 `ee18c0a8debd5b8b7fb1169ac5ae460be0b2b069`。原生语义与五项响应式参数见 `packages/core/src/layout/stack/Stack.tsx:16`，类型见 `packages/core/src/layout/stack/types.ts:9`；纯编码器在 `packages/core/src/internal/utils/responsive-variables.ts:4`。媒体查询与实例隔离见 `packages/core/src/layout/stack/style.css:1`，子项收缩/按钮自然宽度在第35/36行；不读取窗口或重建children。断点/非法值/样式边界见 [Stack设计](stack-20261116-api.md)。

五组例子在 `examples/basic/011-stack.tsx:53`，逐断点与控件/原生语义验证见 `tests/browser/stack.spec.ts:9`、`:34`、`:79`、`:90`，五组宽窄屏见第111行。完整检查集合通过82项浏览器和15项工具；Stack完整gzip1,111 bytes，十一件组合7,242 bytes，其他单入口不变。首轮按钮收缩修复、SSR/类型/闭包和离线验收见[结果](../plans/PLAN-20261116-006-model-unknown-stack-OUTCOME.md)。

## 24. Grid 扩展（2026-11-16 03:30）

本次WORKTREE基准 `0bb934aa456b102772beefa79bd32aace22b98d4`。两种列模式互斥、数值验证与原生div/ref见 `packages/core/src/layout/grid/Grid.tsx:10`、`:13`、`:16`，公开联合类型在 `packages/core/src/layout/grid/types.ts:10`。静态断点、实例重置与auto-fit窄容器上限见 `packages/core/src/layout/grid/style.css:1`；无窗口监听或子状态镜像。取舍见[Grid设计](grid-20261116-api.md)。

四组独立例子在 `examples/basic/012-grid.tsx:36`，行为与宽窄屏验证见 `tests/browser/grid.spec.ts:13`、`:28`、`:45`、`:80`、`:111`。91项浏览器和15项工具、3种模式冲突SSR单元通过，完整gzip994 bytes，十二件组合7,646 bytes；具体复审和验收见[结果](../plans/PLAN-20261116-007-model-unknown-grid-OUTCOME.md)。

## 25. Divider 扩展与版本序列（2026-11-16 03:42）

本次WORKTREE基准 `88f8a67f74ceee75e81da2b2658984d9c4c7b8c5`，包版本v0.0.13。默认hr、带字/竖向separator与自动名称见 `packages/core/src/layout/divider/Divider.tsx:6`、`:17`、`:22`；非交互类型边界在 `packages/core/src/layout/divider/types.ts:6`，CSS样式/方向/隔离见 `packages/core/src/layout/divider/style.css:1`。取舍见[Divider设计](divider-20261116-api.md)。

四组独立例子见 `examples/basic/013-divider.tsx:34`，语义/Tab/名称、几何/RTL、长标签/主题和宽窄屏见 `tests/browser/divider.spec.ts:9`、`:31`、`:61`、`:69`、`:87`；完整98浏览器/15工具和真实安装版本核验通过。Divider完整gzip1,068 bytes，十三件组合8,126 bytes。新增用户规则按已交付12组件计数，从本功能v0.0.13起每feature+1，未重写旧版本；详见[实施结果](../plans/PLAN-20261116-008-model-unknown-divider-OUTCOME.md)。

## 26. Image 扩展（2026-11-16 04:09）

本次WORKTREE基准 `5649d466f99aec03dca14a52078a83f3a522966d`，包版本v0.0.14。原生img/ref、缓存状态读取、占位名称/事件与资源身份隔离见 `packages/core/src/content/image/Image.tsx:7`、`:17`、`:20`、`:29`、`:39`；必填alt/src和框架/图片样式边界见 `packages/core/src/content/image/types.ts:4`，尺寸/比例与实例颜色CSS在 `packages/core/src/content/image/style.css:1`。接口取舍见[Image设计](image-20261116-api.md)。

四组独立例子见 `examples/basic/014-image.tsx:34`；水合前缓存错误、src/srcSet恢复、晚到错误隔离、原生sizes候选随窗口恢复和几何/主题见 `tests/browser/image.spec.ts:23`、`:46`、`:60`、`:73`、`:92`，四组宽窄屏在第114行。完整107浏览器/15工具/真实包版本验证通过，Image完整gzip1,196 bytes，十四件组合8,785 bytes；选图测试前提修正与验收见[实施结果](../plans/PLAN-20261116-009-model-unknown-image-OUTCOME.md)。

## 27. Avatar 扩展（2026-11-16 04:49）

本次WORKTREE基准 `f507f48f1f6b9c1465d425db39265b62308ab83c`，包版本v0.0.15。Image复用、完整姓名/装饰模式、字素缩写与字号/尺寸见 `packages/core/src/content/avatar/Avatar.tsx:6`、`:17`、`:21`、`:23`、`:25`、`:26`；类型边界在 `packages/core/src/content/avatar/types.ts:5`。CSS导入/派生优先级和外框形状类见 `packages/core/src/content/avatar/style.css:1`、`:4`、`:14`，取舍见[Avatar设计](avatar-20261116-api.md)。

四组独立例子见 `examples/basic/015-avatar.tsx:34`；字素/SSR、图像恢复/ref、尺寸/主题、真实触屏与宽窄屏见 `tests/browser/avatar.spec.ts:10`、`:27`、`:40`、`:60`、`:78`。114浏览器/15工具与16项SSR边界通过，Avatar含Image的完整gzip1,723 bytes、十五件组合9,178 bytes；形状绑定修复、触屏夹具前提与交付见[结果](../plans/PLAN-20261116-010-model-unknown-avatar-OUTCOME.md)。

## 28. Badge 扩展（2026-11-16 05:20）

本次WORKTREE基准 `87e50cd7569fb595e95bcb822bb71b098525a492`，版本v0.0.16。原生span/ref、text/count互斥、安全整数与零/阈值、视觉截断与完整辅助文本见 `packages/core/src/content/badge/Badge.tsx:6`、`:9`、`:10`、`:18`；联合类型见 `packages/core/src/content/badge/types.ts:6`，五色/三外观/尺寸与变量隔离见 `packages/core/src/content/badge/style.css:1`。接口取舍见[Badge设计](badge-20261116-api.md)。

四组独立例子见 `examples/basic/016-badge.tsx:32`；原生/边界/完整文本、按钮名称/键盘、样式/长词/触屏及宽窄屏在 `tests/browser/badge.spec.ts:8`、`:21`、`:38`、`:47`、`:68`、`:81`。完整122浏览器/15工具/25 SSR及真实版本核验通过，Badge完整gzip1,376 bytes，十六件组合9,815 bytes；类型测试纠正与结果见[实施结果](../plans/PLAN-20261116-011-model-unknown-badge-OUTCOME.md)。

## 29. Tag 扩展（2026-11-16 05:49）

本次WORKTREE基准 `ccaf7814d4786e9427622daa703a44738ff4ca11`，版本v0.0.17。静态根/ref、回调边界/0键、默认自动名称、两个同级原生按钮及取消/冒泡处理见 `packages/core/src/content/tag/Tag.tsx:6`、`:11`、`:14`、`:21`、`:25`；类型在 `packages/core/src/content/tag/types.ts:16`，主题/尺寸/焦点/触屏CSS在 `packages/core/src/content/tag/style.css:1`。取舍见[Tag设计](tag-20261116-api.md)。

四组独立例子 `examples/basic/017-tag.tsx:33`，自动名/事件/表单/键盘与RTL/样式/触屏和宽窄屏见 `tests/browser/tag.spec.ts:6`、`:17`、`:28`、`:44`、`:52`、`:66`、`:81`。131浏览器/15工具/29 SSR及真实版本核验通过；完整gzip1,873 bytes，十七件组合10,805 bytes，详见[结果](../plans/PLAN-20261116-012-model-unknown-tag-OUTCOME.md)。

## 30. Textarea 扩展（2026-11-16 06:26）

本次WORKTREE基准 `84e41e9a88f60bc2b6ac10134d81caecf8da9118`，版本v0.0.18。原生textarea/ref、有效行数/手动style优先和单一值源见 `packages/core/src/forms/textarea/Textarea.tsx:9`、`:15`、`:16`、`:19`、`:23`；联合类型在 `packages/core/src/forms/textarea/types.ts:12`。私有隐藏测量/行高/盒模型、宽度/字体、外部表单reset与资源清理见 `packages/core/src/forms/textarea/use-textarea-autosize.ts:9`、`:22`、`:31`、`:43`、`:50`、`:56`；取舍见[Textarea设计](textarea-20261116-api.md)。

四组独立例子 `examples/basic/018-textarea.tsx:33`，原生表单/选区/受控、自动尺寸与reset、清理/回退和宽窄屏见 `tests/browser/textarea.spec.ts:6`、`:25`、`:35`、`:44`、`:54`、`:62`、`:74`、`:93`。142浏览器/15工具/31 SSR及真实安装版本核验通过；完整gzip2,547 bytes，十八件组合12,423 bytes，详见[结果](../plans/PLAN-20261116-013-model-unknown-textarea-OUTCOME.md)。

## 31. Checkbox 扩展（2026-11-16 08:17）

本次WORKTREE基准 `3726a222e7e159db045bca20c7a205d92d93ed24`，版本v0.0.19、目录C020。原生ref、真实半选与最新已提交属性同步、label/input边界见 `packages/core/src/forms/checkbox/Checkbox.tsx:6`、`:11`、`:12`、`:14`、`:16`、`:17`；checked联合与aria-checked约束在 `packages/core/src/forms/checkbox/types.ts:5`、`:14`。采用原生appearance/accent-color及三实例变量，CSS从 `packages/core/src/forms/checkbox/style.css:1` 起；取舍见[Checkbox设计](checkbox-20261116-api.md)。

四组公开API例子 `examples/basic/019-checkbox.tsx:33`；表单/键盘/半选/flushSync/主题/方向/高对比/触屏和宽窄屏见 `tests/browser/checkbox.spec.ts:6`、`:17`、`:32`、`:42`、`:52`、`:60`、`:72`。152浏览器/15工具/35 SSR及真实版本核验通过；Checkbox完整gzip1,210 bytes，十九件组合12,925 bytes，见[结果](../plans/PLAN-20261116-014-model-unknown-checkbox-OUTCOME.md)。

## 32. RadioGroup 扩展（2026-11-16 10:25）

本次WORKTREE基准 `638bc1d9030be1cc2d02e38fd89e4779f33f5c0e`，版本v0.0.20。单一选中key、独立原生默认标志、reset延后/取消/清理和输入事件见 `packages/core/src/forms/radio-group/RadioGroup.tsx:10`、`:14`、`:20`、`:49`、`:51`；类型联合在 `packages/core/src/forms/radio-group/types.ts:8`，卡片与原生状态CSS从 `packages/core/src/forms/radio-group/style.css:1` 起。接口与原生name/空项边界见[RadioGroup设计](radio-group-20261116-api.md)。

四组独立例子 `examples/basic/020-radio-group.tsx:34`；原生键盘/表单/受控、动态项、同步reset/取消、样式/方向/触屏和宽窄屏见 `tests/browser/radio-group.spec.ts:6`、`:16`、`:23`、`:31`、`:56`、`:64`、`:71`、`:81`。164浏览器/15工具/46 SSR与真实版本核验通过；完整gzip2,102 bytes、二十件组合13,982 bytes，见[结果](../plans/PLAN-20261116-015-model-unknown-radio-group-OUTCOME.md)。

## 33. Switch 与三端验收（2026-11-16 16:25）

WORKTREE基准 `5c2796bfabae75b9a0df68e6f5816e527a6d7e07`，版本v0.0.21。原生checked/role/ref、固定名称和隐藏视觉文案见 `packages/core/src/forms/switch/Switch.tsx:6`、`:11`、`:13`、`:14`、`:16`；联合类型在 `packages/core/src/forms/switch/types.ts:7`，CSS状态/焦点/触屏/系统色在 `packages/core/src/forms/switch/style.css:26`、`:30`、`:32`、`:40`、`:41`。见[Switch设计](switch-20261116-api.md)。

四组例子 `examples/basic/021-switch.tsx:33`，按当前 `GOAL.md:7`、`:8` 完成PC、移动、PAD横竖屏；逐组业务与布局见 `tests/browser/switch.spec.ts:77`、`:85`、`:86`。178浏览器（完整集合分批核对）、15工具、51 SSR及真实版本通过；完整gzip1,592 bytes、二十一件组合14,755 bytes，见[结果](../plans/PLAN-20261116-016-model-unknown-switch-OUTCOME.md)。其他20件的三端入口/PAD覆盖由下一独立feature补齐，不回写历史结果冒称已测。

## 34. Select 扩展（2026-11-16 18:29）

Codex，基于GPT-6，完整模型ID未提供。WORKTREE基准 `e0d676f1062e4845341dccc00ab6c9b9b6853b26`，v0.0.23、22组件/103组，其余70规格未实现。原生select/ref/事件与双来源/字符串键约束、空项和受控缺失key映射见 `packages/core/src/forms/select/Select.tsx:6`、`:10`、`:18`、`:21`、`:24`、`:28`；公开类型在同目录 `types.ts:6`、`:14`。独立L2无视觉组件依赖，保留原生size，三档视觉controlSize与主题/粗指针样式见 `packages/core/src/forms/select/style.css:31`、`:33`、`:61`；取舍及列表框required差异见[Select设计](select-20261116-api.md)。

四组真实例子 `examples/basic/022-select.tsx:35`，四视口/行为见 `tests/browser/select.spec.ts:6`、`:15`、`:27`、`:42`、`:52`、`:82`、`:97`。199浏览器/15工具/66SSR、真实安装版本/隔离/预算通过；Select完整gzip1,669 bytes、22件组合15,491 bytes，见[结果](../plans/PLAN-20261116-018-model-unknown-select-OUTCOME.md)。用户已在Switch样板任务中明确其他组件的设备预览延期，跟踪TD-20261116-1657-001；上节历史“下一feature补齐”安排不再适用，本次没有推广设备外框。

## 35. PasswordInput、DateInput 批次（2026-11-16 20:22）

Codex，基于GPT-6，完整模型ID未提供。WORKTREE基准 `08c770e0e4254bcc6e3fccf0ac97cc36e9b60cf8`，两个feature分别计v0.0.25/v0.0.26，实际最终包0.0.26；当前24组件/111组，其余68规格仍未实现。PasswordInput的原生Input/IconButton组合、独立显隐、选区事件与下一帧补偿见 `packages/core/src/forms/password-input/PasswordInput.tsx:8`、`:31`、`:37`、`:57`、`:62`；值来源与显隐联合见同目录 `types.ts:5`、`:6`、`:17`。DateInput原生date及无时区/闰年/非法约束验证见 `packages/core/src/forms/date-input/DateInput.tsx:5`、`:15`、`:19`、`:27`；类型 `types.ts:5`、`:9`、`:17`，尺寸/触屏在 `style.css:33`、`:62`。

两例子入口分别 `examples/basic/023-password-input.tsx:33`、`examples/basic/024-date-input.tsx:33`；按用户新要求沿用Select任务分组，先实现两件再统一补测试，每组验证PC/移动/PAD横竖屏。15工具、103SSR、真实0.0.26安装/隔离、223全量和最终22专项通过，完整gzip3,763/1,590 bytes、24件组合17,003 bytes。原生日期方向对照、失焦密码选区时序和测试夹具隔离记录见[结果](../plans/PLAN-20261116-020-model-unknown-password-date-input-OUTCOME.md)；API边界见[密码设计](password-input-20261116-api.md)、[日期设计](date-input-20261116-api.md)。其他组件设备外框继续延期，本批次未推广。

## 36. 表单基础四组件（2026-11-16 22:57）

Codex，基于GPT-6，完整模型ID未提供。WORKTREE基准 `3c129ba3e5fceea4badf34e62eca3bd0dad00fb3`，本批次分别计NumberInput 0.0.27、TimeInput 0.0.28、FormField 0.0.29、Form 0.0.30，实际安装包0.0.30。NumberInput入口/草稿提交/隐藏值见 `packages/core/src/forms/number-input/NumberInput.tsx:11`、`:71`、`:131`；精确工具见 `packages/core/src/internal/utils/decimal.ts:28`、`:51`、`:69`。TimeInput原生入口见 `packages/core/src/forms/time-input/TimeInput.tsx:13`、`:24`；字段render prop与组分支见 `packages/core/src/forms/form-field/FormField.tsx:18`、`:35`；Form原始事件/submitter见 `packages/core/src/forms/form/Form.tsx:15`、`:23`。

各四组独立Select风格例子在 `examples/basic/025-number-input.tsx:34`、`026-time-input.tsx:34`、`027-form-field.tsx:38`、`028-form.tsx:38`；28组件/127组，源码28/119/161，设计92/92/117一致。23工具、147SSR、真实0.0.30包、263全量浏览器及16张三端可视复核通过；完整gzip分别5475/1583/1411/1370 bytes，组合21813 bytes。见[计划](../plans/PLAN-20261116-021-model-unknown-form-foundations.md)和[结果](../plans/PLAN-20261116-021-model-unknown-form-foundations-OUTCOME.md)。用户要求本组件结束后停止，本批次既有四件收尾后暂停；其余64项与Markdown未完成，不据此宣称整体目标完成。其他组件设备框继续按TD-20261116-1657-001延期。

## 37. 导航基础与验证投入调整（2026-11-17 03:17）

Codex，基于GPT-6，完整模型ID未提供。WORKTREE基准 `bf6ffceaa179ace6233d895ed704dc68801ddcc8`，Breadcrumb/Tabs/Pagination分别计0.0.31至0.0.33，当前31组件/139组，剩余61项与Markdown未实现。路径导航见 `packages/core/src/navigation/breadcrumb/Breadcrumb.tsx:30`；Tabs选中/焦点与面板见 `packages/core/src/navigation/tabs/Tabs.tsx:16`、`:21`、`:75`；分页窗口和意图见 `packages/core/src/navigation/pagination/Pagination.tsx:35`、`:52`。API见[breadcrumb](breadcrumb-20261117-api.md)、[tabs](tabs-20261117-api.md)、[pagination](pagination-20261117-api.md)。

用户最新要求界面留待本人确认，当前只做review和基本必要测试，不再默认全量回归、设备矩阵或截图验收。最终构建、真实安装/32项新增非法接口SSR及7项语义、依赖/预算与两项焦点复验通过；首轮25专项21通过4测试假设失败，修正后仅做必要代表复验，未宣称全量通过。闭包gzip 2252/3145/3502 bytes；细节及未执行范围见[本批结果](../plans/PLAN-20261117-001-model-unknown-navigation-foundations-OUTCOME.md)。界面确认跟踪[TD-20261117-0317-001](../todos/TD-20261117-0317-001-interface-confirmation.md)。

## 38. 页面结构批次（2026-11-17 03:36）

Codex，基于GPT-6，完整模型ID未提供；WORKTREE基准 `eb3a887d3d00343f9336cae8fa321ca42670577f`。新增C039 NavList、C041 Accordion、C043 PageHeader，分别计0.0.34至0.0.36，当前34组件/151组。普通链接与独立展开见 `packages/core/src/navigation/nav-list/NavList.tsx:45`、`:47`；Accordion标题及内容策略见 `packages/core/src/navigation/accordion/Accordion.tsx:34`、`:43`、`:47`；页首组合见 `packages/core/src/navigation/page-header/PageHeader.tsx:19`、`:23`、`:26`。源码/元数据直接依赖符合既定目录，无新运行时依赖。代码review、最终构建/真实安装及3项基本用例通过，闭包gzip3313/2692/3514 bytes；[结果](../plans/PLAN-20261117-002-model-unknown-page-structure-OUTCOME.md)。界面仍待用户确认，未运行全量/设备矩阵/截图，其余58项及Markdown未完成。

## 39. 反馈与结果状态批次（2026-11-17 04:05）

Codex，基于GPT-6，完整模型ID未提供；WORKTREE基准 `b0db1d1b2ed6a85087a95c7e03805681a2c6217d`。C044–C047及C053/C054已实现，依次计0.0.37至0.0.42，40组件/165组，剩余52项及Markdown未实现。状态名称/装饰见 `packages/core/src/feedback/spinner/Spinner.tsx:13`；占位形状见 `packages/core/src/feedback/skeleton/Skeleton.tsx:18`；进度原始值/未知见 `packages/core/src/feedback/progress/Progress.tsx:13`、`:15`；播报与关闭见 `packages/core/src/feedback/alert/Alert.tsx:20`、`:27`；空态/错误业务入口见 `packages/core/src/feedback/empty-state/EmptyState.tsx:7`、`packages/core/src/feedback/error-state/ErrorState.tsx:7`。review、构建、真实安装及6项基本用例通过，无新运行时依赖；[结果](../plans/PLAN-20261117-003-model-unknown-feedback-states-OUTCOME.md)。界面仍待用户确认，未运行全量/设备矩阵/截图。同步PageHeader历史映射的headingLevel名称，未改已交付接口。

## 40. 用户图3输入焦点修正（2026-11-17 04:36）

Codex，基于GPT-6，完整模型ID未提供；WORKTREE基准 `7c3e181cf2c318586d507676c0713f7f62e00831`。v0.0.43，仍40组件/165组。输入类焦点改为单线边框与贴边浅晕，见 `packages/core/src/forms/input/style.css:61`；Pagination指针/键盘判断及结束焦点见 `packages/core/src/navigation/pagination/Pagination.tsx:70`、`:77`。区域token见 `packages/core/src/theme/theme.css:29`、`:61`。review、构建/真实消费、两项专项与必要旧断言复验通过；[结果](../plans/PLAN-20261117-005-model-unknown-field-focus-OUTCOME.md)。界面确认条目转为进行中，其他界面尚待确认，计划004数据组件未实施。

## 41. 基础数据展示（2026-11-17 04:55）

Codex，基于GPT-6，完整模型ID未提供；WORKTREE基准 `3107c519e24c0700c0425fedf871abd23626e3d1`。新增C056/C057/C058，依次计0.0.44–0.0.46，43组件/174组，剩余49项及Markdown未实现。List业务键和原生列表见 `packages/core/src/data/list/List.tsx:9`、`:17`、`:23`；DescriptionList分组和值见 `packages/core/src/data/description-list/DescriptionList.tsx:18`、`:21`；Table默认绘制/持续滚动容器及表头/行头见 `packages/core/src/data/table/Table.tsx:6`、`:27`、`:33`、`:41`。三件L2无视觉或第三方运行时依赖。review、最终构建/真实消费与3项基本用例通过；[结果](../plans/PLAN-20261117-004-model-unknown-data-foundations-OUTCOME.md)。界面仍待用户确认，未扩跑全量/设备矩阵/截图。

## 42. 数值与指标展示（2026-11-17 05:59）

Codex，基于GPT-6，完整模型ID未提供；WORKTREE基准 `91a5ca9250494b36cb32c8d6a7df5b737091170a`。新增C063/C064/C065/C062，依次计0.0.47–0.0.50，47组件/186组，其余45项及Markdown未实现。精确格式化见 `packages/core/src/internal/utils/format-number.ts:34`、摘要辅助文本见 `packages/core/src/data/number-text/NumberText.tsx:14`；金额币种策略见 `packages/core/src/data/price-text/PriceText.tsx:11`、方向契约见 `packages/core/src/data/trend-indicator/TrendIndicator.tsx:13`；指标分组/前后缀见 `packages/core/src/data/statistic/Statistic.tsx:18`、`packages/core/src/data/statistic/Statistic.tsx:22`。按既定NumberText/PriceText/TrendIndicator/Statistic依赖交付，无新增运行时包；review、构建、真实安装及基本检查通过，界面待用户确认。[结果](../plans/PLAN-20261117-006-model-unknown-numeric-display-OUTCOME.md)。

## 2026-11-17 高优浮层基础

Popover、Dialog、Tooltip 的具体契约见[浮层 API](overlay-20261117-api.md)。原生 top layer 替代早期 Portal 草案，不提供 portalContainer；Dialog 的 overlay 使用原生 ::backdrop，仅开放 partStyles.overlay.backgroundColor 和 --bu-dialog-overlay，不提供伪造的遮罩 className。三个组件保持原设计视觉依赖与 React 唯一 peer。
