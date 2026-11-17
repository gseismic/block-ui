# Markdown 组件声明、React 适配与读写器协议

> 状态更新：2026-11-17 12:30（Asia/Shanghai），Codex（基于 GPT-6，完整模型 ID 未提供），WORKTREE 基准 `a280bd95ea6c71c396df0d848bcdcacab5e468a6`。用户明确本项目保持普通 React 组件库；本 JSON 作者协议与专用适配方向已取消，本文保留为历史设计。Markdown 宿主负责通用 React 接入。见 [取消记录](../plans/PLAN-20261117-018-model-unknown-markdown-m0.md)。


- 创建时间：2026-11-15 21:08；更新时间：2026-11-15 21:54（Asia/Shanghai），补充核心已实现、适配未实现的准确状态。
- 模型：Codex，环境说明基于 GPT-6；具体模型 ID 未知。
- 分析范围：`WORKTREE`；基准提交 `d831319c1f48224b5945c25495aa495b21653185`。本文为新增设计，配套更新主设计、依赖设计及待实施计划；尚无适配包或读写器代码。
- 需求来源：用户指定 LLM 生成 Markdown、读写器可渲染 React、自控 `plugin-xxx` 围栏解析、基于 live-markdown；明确 Button 应渐进复杂，JSON 只是额外编译接口，普通网页仍使用 UI 库。
- 关联：[组件体系详细设计](component-system-20261115-detailed-design.md)、[依赖设计](component-dependencies-20261115-overview.md)、[修订计划](../plans/PLAN-20261115-003-model-unknown-react-markdown-handoff.md)。
- 状态：拟实施协议；本文中的接口名是设计，不是现有 live-markdown API。具体 live-markdown 仓库、版本、扩展点未确认，不能把网上同名项目当成用户环境。

## 1. 定位与方案取舍

React 组件库为普通网页提供独立组件。Markdown 是额外的声明式使用方式，作者写结构化内容，适配器校验并产生同一 React 组件树。“编译”在这里指解析、校验、归一化与 props 映射，不需要生成 JavaScript、编译 TSX 或 eval。

| 方案 | 普通网页 | Markdown 作者负担 | 取舍 |
| --- | --- | --- | --- |
| 全组件统一接收 type/data/option | 原生 children、事件、泛型被迫绕行 | 每个简单组件也要填写通用外壳 | 不采用；图表的语义分离可借鉴，但不强制对象形状一致 |
| JSON 完全复制全部 React props | React API 自由 | 函数、ReactNode、ref、事件无法可靠 JSON 化 | 不采用；不能从任意 Props 自动获得作者协议 |
| 为 Markdown 重写一套组件 | 两套实现独立 | 作者可以简短 | 不采用；主题、行为、修复和体积重复维护 |
| 普通 React 核心 + 按组件声明适配 | 传统 React API | 高频短写法，复杂能力逐步开放 | 采用；额外维护精选 schema、映射和读写器边界 |

普通网站只装 UI 包。读写器额外装适配包，并明确选用的插件；所有业务动作、数据获取、编辑器事务由宿主掌管。核心不认识 Markdown、LLM、文档 ID 或动作名称。

## 2. 真实使用场景与双重优先级

主设计保留全部 92 项组件及十类 Web 场景。Markdown 的优先顺序单独评估，不能因读写器需求删掉普通网页的导航、商品和移动能力。

| 文档任务 | 优先组件 | 为什么比简单排版更需要插件 | 建议顺序 |
| --- | --- | --- | --- |
| AI 回答附带刷新、重试或打开详情 | Button、Alert | 可绑定宿主动作、显示状态 | M0 最短协议样板 |
| 回答中调整一个参数或查询 | Input、SearchField | 受控值、草稿与搜索意图 | M0 状态样板先用 Input；SearchField 后续 |
| 数据分析和对比 | Table、DataTable、DescriptionList | 类型格式、排序、选择、复杂单元格 | M1 高频展示 |
| 汇报概况与关键数字 | Statistic、MetricGrid、NumberText、PriceText | 单位、精度、增减与主题统一 | M1 高频展示 |
| 方案说明、过程与分组 | Card、Timeline、Accordion、Tabs | 分组、交互展开与状态保持 | M1 |
| 图表解释与走势 | LineChart、BarChart、DonutChart、ChartFrame | 轴、图例、可访问摘要、异常数据 | M2；图表引擎独立 |
| 填写参数并提交任务 | Form、FormField、Select、Checkbox、Button | 字段校验、暂存、提交与回写 | M2；先明确表单字段协议 |
| 行情分析与价格快照 | QuoteCard、QuoteList、CandlestickChart | 精度、单位、时间和过期语义 | M2 领域扩展 |
| 整页应用导航、登录、结算 | AppShell、BottomNav、LoginPanel、CheckoutPanel | 对普通网页重要，但不适合一般报告正文 | 保留 Web 规划，首版不开放通用 Markdown 适配 |

这些是基于任务的定性判断，没有真实访问统计。普通标题、段落、链接、列表、简单 Markdown 表格优先使用原有 Markdown 语法；不把整篇文章改成 plugin-text/plugin-heading。需要交互、精确格式或复杂数据呈现时才选择插件。

**当前已授权实施范围**：用户随后要求完成设计后实现一两个常用组件作为样板，写好核心底层模块，高层可以先不做；选择 Button、Input，按阶段提交。W0 原规划四件套中的 Card、SearchField 留作后续。M0 协议可以先完成设计；真实 live-markdown 接入须拿到宿主工程，不能为满足演示捏造其接口。

## 3. 作者语法：默认短，复杂能力逐步增加

围栏语言 `plugin-button` 已经表示组件类型；正文默认严格 JSON 对象，不重复写 type。不支持 JS 表达式、注释或尾逗号。其他格式如 YAML、自然语言 detail 属于以后可选语法，首版不混用。

### 3.1 最短可交互按钮

````markdown
```plugin-button
{"label":"刷新报告","action":"refreshReport"}
```
````

宿主预先绑定 refreshReport。动作不存在时显示可定位诊断并禁用激活，不能看起来点成功但什么都没做。只有 label 也可用于静态预览，默认不提供可执行按钮；作者省略 action 不能自动推断接口或联网。默认 variant=solid、tone=primary，尺寸与圆角跟随主题。

### 3.2 加入这个实例的外观偏好

````markdown
```plugin-button
{
  "label":"刷新报告",
  "action":"refreshReport",
  "ui":{"variant":"outline","color":"#6d28d9","radius":14}
}
```
````

ui 本身就是该实例的绘制偏好，没有 ui.overrides。color 是文字/图标前景，radius 数字为 px；只改变指定属性。想同步边框要明确给 borderColor。颜色不自动改业务含义或 tone；禁用状态仍遵循其专门配色。精确状态规则与普通网页完全复用主设计第 5 节。

### 3.3 需要参数、局部状态色或可引用身份时

````markdown
```plugin-button
{
  "id":"refresh-report",
  "label":"刷新报告",
  "action":{"name":"refreshReport","args":{"reportId":"sales"}},
  "ui":{
    "variant":"outline",
    "color":"#6d28d9",
    "borderColor":"#6d28d9",
    "radius":14,
    "states":{"hover":{"color":"#5b21b6","borderColor":"#5b21b6"}}
  }
}
```
````

action 字符串只是 `{name:...}` 的简写。id 仅在跨块引用、跨会话稳定恢复等确有需要时显式提供；一般由读写器维护。version 默认来自文档协议配置，不要求 LLM 重复生成。Button 只有一个激活意图，固定用 action；不再支持 actions.click 或 data.label 等第二套同义入口。

### 3.4 一个可编辑输入

````markdown
```plugin-input
{"id":"report-query","label":"查询条件","value":"本月","placeholder":"输入查询条件"}
```
````

文档里的 value 是声明初始值，适配器在内存维护编辑草稿，并以受控 value/onChange 使用核心 Input；没有每敲一个字就写回 Markdown 的默认行为。label 是作者格式的必需可访问名称，适配器生成原生 label 和 input id；不要让核心 Input 为了 Markdown 多加 label 包装。编辑保存策略见第 8 节。首版声明 type 只开放 text/search/email/tel/url；密码输入留在普通应用组件内，不作为可保存文档字段。

### 3.5 表格：记录和列映射分开

````markdown
```plugin-table
{
  "caption":"月度销售",
  "rows":[{"key":"2026-10","month":"10月","amount":"12345.67"}],
  "columns":[
    {"key":"month","field":"month","title":"月份"},
    {"key":"amount","field":"amount","title":"销售额","format":{"kind":"decimal","fractionDigits":2},"ui":{"align":"end"}}
  ],
  "ui":{"density":"compact","striped":true}
}
```
````

rows 为业务记录，columns 为字段映射与格式，ui 为整体绘制偏好。列的 ui 是该列局部宽度/对齐/换行，适配到 React TableColumn 的 width/align/wrap；不能再同时提供另一份 ui.columns 造成双来源。format 只能选择已注册且与值类型匹配的格式，不能写函数或表达式。该例为 M1 规格，不表示 Table 已实现。

### 3.6 图表：采用该家族的数据模型

````markdown
```plugin-line-chart
{
  "series":[{"key":"orders","label":"订单量","points":[{"x":"周一","y":12},{"x":"周二","y":18}]}],
  "xType":"category",
  "yUnit":"单",
  "summary":"订单量从周一的12单上升到周二的18单。",
  "ui":{"showLegend":true,"curve":"linear"}
}
```
````

目录首版选择规范化 series/points，不同时支持 records+encoding、任意引擎 option 与 series 三套输入。以后确有数据复用需求时可增加明确互斥的 records/encoding 模式，并说明迁移与预算。图表仍可内部共享数据、轴、图例等类型；不把图表配置机制推广成所有按钮的通用外壳。

## 4. 各组件 schema 与公开字段

### 4.1 基本契约

- 每个插件有独立、可版本化的作者类型和 schema；共同字段仅 id/version/ui 等真正共享概念。
- version 为正整数协议主版本；本设计初始为 1。省略时由文档配置的 schemaVersion 决定，旧文档不能随着运行时升级悄悄切到最新版。新文档创建时由读写器保存默认版本元信息，若宿主不能保存元信息，则落盘时在各插件补 version；首次导入无版本文档按明确的 v1 兼容策略处理。
- required、枚举、数字范围、未知字段策略明确。首版核心作者字段严格校验，拼写错误定位到 JSON Pointer；不静默丢弃 ui.raduis。未知插件或未来版本保留原文供升级。
- JSON Schema 的 default 是注解，不保证运行时填值；默认值由 normalize 明确应用。[JSON Schema 对象文档](https://json-schema.org/understanding-json-schema/reference/object)
- 公共 schema 不由 `ButtonProps` 全量反射生成；React 类型允许函数，作者 schema 只描述 JSON。可以用同一份作者契约生成 schema、作者类型、默认值说明并检查漂移，不能以生成工具代替接口设计。
- 单块大小、数组长度、嵌套深度设置宿主可调整的限制，超出时给 RESOURCE_LIMIT 诊断；阈值在接入真实文档前确定和测量，不用未经测量的无限递归。

### 4.2 Button 作者接口完整字段

| 字段 | 类型/默认 | 意义与边界 |
| --- | --- | --- |
| label | 必填非空 string | 可见名称；不执行 HTML |
| action | string 或 `{name,args?}`；可省略 | 宿主动作名称；无动作时为不可激活预览 |
| disabled | boolean，false | 作者请求的禁用；宿主也可因权限、未完成或 pending 禁用，作者不能解除宿主禁用 |
| loadingLabel | string，可省略 | 宿主运行期间可见文字；loading 本身由宿主状态决定 |
| icon | 注册图标名，可省略 | 宿主显式提供映射，不能因此自动导入整套图标包 |
| ui.variant | solid/soft/outline/ghost，solid | 视觉变体 |
| ui.tone | neutral/primary/success/warning/danger，primary | 语义配色，不是动作权限 |
| ui.size | sm/md/lg；继承主题 | 控件尺寸 |
| ui.fullWidth / ui.iconPosition | false；start/end，start | 布局偏好 |
| ui.color/background/borderColor | 可验证 CSS 颜色字符串，可省略 | 映射组件变量；首版限实际支持的颜色语法，拒绝 URL/表达式；不接受任意 CSS 声明 |
| ui.radius | none/sm/md/lg/full 或非负有限数 | token 或 px |
| ui.shadow | none/sm/md/lg | 命名阴影，不接受任意样式片段 |
| ui.states | hover/active/disabled 对象，各有上述五项表面字段 | 精确状态覆盖；不会影响动作执行条件 |
| ui.focusRingColor | 颜色 | 焦点轮廓，不能配置为取消可见焦点 |
| id / version | 可选字符串 / 正整数 | 由宿主默认管理，显式时校验唯一性与支持范围 |

作者 Button 没有 href、type=submit、onClick 函数、style、className、ref、任意 DOM attribute；打开链接是 plugin-link，提交表单由有表单语义的适配器负责。普通 React Button 仍保留原生 type/form 等完整网页能力。必要的高级文档能力需独立设计，不能让任意 JSON props 扩散到 DOM。

### 4.3 家族边界与适配覆盖

| 家族 | 可序列化内容 | 运行时行为 | 需要单独处理的能力 |
| --- | --- | --- | --- |
| 按钮/操作 | label、明确 action | click → 宿主 dispatch | action args、pending/错误；不把 handler 写进 JSON |
| 字段 | label、初始值、选项、约束 | 草稿、校验、onChange | 密码/File/ref 不持久化；字段事件默认内存处理 |
| 表格/列表 | rows/items、字段映射、命名格式 | 选中、排序、分页意图 | renderer 只开放注册格式，完整 React renderer 保留在网页入口 |
| 详情/指标 | 项目值、单位、时间、说明 | 默认只读 | 精确数值、缺失/过期状态、业务动作可选 |
| Tabs/Accordion | 项目与内容片段 | 当前项/展开 key | 子插件独立身份，是否卸载由宿主策略和组件 mountPolicy 一致决定 |
| 图表 | series/points 或该图表专用数据 | 选点、视窗变化 | 引擎懒加载、可访问摘要、性能上限 |
| 表单/场景块 | 明确字段或预先注册的视图模板 | submit/取消等具名意图 | 多事件组件逐项列事件名；不为简单 Button 强制 actions 容器 |

92 个 React 组件不等于立即承诺 92 个插件。每个 adapter 条目必须另行写出 schema、映射表、支持事件、持久化字段、失败行为和预算。暂未支持的类型按未知插件回退，绝不能让底层随字符串动态读取任意文件。

## 5. 三段接口与包依赖

```mermaid
flowchart LR
  Web[普通 React 页面] --> Core[block-ui 组件子路径]
  Reader[用户读写器/live-markdown] --> Parse[围栏提取与来源定位]
  Parse --> Adapter[可选 block-ui-markdown]
  Adapter --> Core
  Adapter --> Host[宿主动作/状态/编辑事务接口]
  Reader --> Theme[文档主题作用域]
  Core --> Theme
```

箭头表示使用关系，Theme 为样式契约，不要求一个运行时包。adapter 位于 L0–L4 UI 体系之外；它使用公开组件，核心不得反向引用它的类型。宿主接口是适配包定义的轻量契约，由读写器实现；适配包不能反向 import 具体宿主以制造环。

拟建结构如下，包名为占位，发布前核实：

```text
packages/core/src/actions/button/...
packages/core/src/forms/input/...
packages/markdown/src/protocol/       # JsonValue、诊断、宿主边界等小模块
packages/markdown/src/plugins/button/ # author-types、validator、normalize、React adapter、meta
packages/markdown/src/plugins/input/  # 独立 schema 和状态绑定
packages/markdown/src/registry/       # 显式条目组合，不内置全库
examples/web/                        # 纯 React 使用，不依赖 markdown 包
examples/reader/                     # 获得宿主 API 后才写真实集成
```

宿主可只注册 button/input；未用 table/chart schema、组件和引擎都不进入该 registry 闭包。全量 schema 文档索引可供 LLM 查询，但不得作为运行时单一文件把全库 import。懒加载不等于安装体积消失，按实际功能包划边界。

### 5.1 内部归一化结果

下面只表示内部结构。version/id/source 不是要求每个作者手填的 envelope。

```ts
type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };
type ActionRef = string | { name: string; args?: Record<string, JsonValue> };
type SourceRange = { from: number; to: number; revision: string };
type SourceBlock = {
  documentId: string;
  blockKey: string;       // 由读写器的稳定映射获得，不是内容 hash 或当前行号
  plugin: string;         // 由围栏得出
  source: SourceRange;
  complete: boolean;      // 必须显式区别 EOF 临时节点与已完成围栏
  raw: string;
};
type Diagnostic = {
  code: "INCOMPLETE" | "INVALID_JSON" | "INVALID_PROPS" | "UNKNOWN_PLUGIN"
      | "UNSUPPORTED_VERSION" | "DUPLICATE_ID" | "ACTION_UNAVAILABLE"
      | "RESOURCE_LIMIT" | "WRITE_CONFLICT" | "RENDER_FAILED";
  message: string;
  pointer?: string;       // 如 /ui/radius
  source?: SourceRange;
};
type Result<T> = { ok: true; value: T } | { ok: false; diagnostics: Diagnostic[] };
type NormalizedBlock<Props> = {
  type: string;
  schemaVersion: number;
  blockKey: string;
  source: SourceRange;
  props: Props;          // 已校验的组件专用数据，不是全库可选字段大对象
  bindings: Record<string, { name: string; args: Record<string, JsonValue> }>;
};
```

可以用判别联合建立已注册类型与 props 的对应，不能用 `Record<string, any>` 把所有类型检查绕过。[TypeScript 判别联合](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions)。descriptor 是内部结构，不作为可保存的 React props 快照；绝不保存 callback/ref/React element。

### 5.2 Button 到 React 的映射样本

完整实现需先 runtime 校验；下例接收“已校验”的作者类型，展示映射职责。它不代替 schema，也不替宿主处理动作 pending、参数校验或错误报告。为保持例子可独立类型检查，可将其与主设计中的 Button.tsx 放在同一临时 TSX 工程；实际包内从公开子路径导入。

```tsx
// 用途：展示 JSON 作者字段如何适配传统 React Button，不执行字符串代码。
// 准备：主设计中的 Button.tsx；本例仅展示已校验输入的映射，不含读写器。
import { Button, type ButtonProps, type ButtonStyle } from "./Button";
type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type Radius = "none" | "sm" | "md" | "lg" | "full" | number;
type Surface = { color?: string; background?: string; borderColor?: string; radius?: Radius; shadow?: "none" | "sm" | "md" | "lg" };
type ButtonUI = Surface & Pick<ButtonProps, "variant" | "tone" | "size" | "fullWidth" | "iconPosition"> & {
  states?: { hover?: Surface; active?: Surface; disabled?: Surface };
  focusRingColor?: string;
};
type ButtonAuthor = {
  label: string; loadingLabel?: string; disabled?: boolean;
  action?: string | { name: string; args?: Record<string, Json> };
  ui?: ButtonUI;
};
type BoundAction = { invoke: () => void; pending: boolean; allowed: boolean };
// icon/id/version 在上游宿主归一化，例子聚焦外观和已绑定动作。
function buttonStyle(ui: ButtonUI = {}): ButtonStyle {
  const style: ButtonStyle = {};
  const radius = (r: Radius) => typeof r === "number" ? `${r}px`
    : `var(--bu-radius-${r}, ${{ none: "0px", sm: "4px", md: "8px", lg: "12px", full: "9999px" }[r]})`;
  for (const state of ["", "hover-", "active-", "disabled-"] as const) {
    const surface = state === "" ? ui : state === "hover-" ? ui.states?.hover
      : state === "active-" ? ui.states?.active : ui.states?.disabled;
    if (!surface) continue;
    if (surface.color !== undefined) style[`--bu-button-${state}fg`] = surface.color;
    if (surface.background !== undefined) style[`--bu-button-${state}bg`] = surface.background;
    if (surface.borderColor !== undefined) style[`--bu-button-${state}border`] = surface.borderColor;
    if (surface.radius !== undefined) style[`--bu-button-${state}radius`] = radius(surface.radius);
    if (surface.shadow !== undefined) style[`--bu-button-${state}shadow`] = surface.shadow === "none" ? "none" : `var(--bu-shadow-${surface.shadow}, none)`;
  }
  if (ui.focusRingColor !== undefined) style["--bu-button-focus"] = ui.focusRingColor;
  return style;
}
export function ButtonBlock({ value, action, complete }: {
  value: ButtonAuthor; action?: BoundAction; complete: boolean;
}) {
  const ui = value.ui;
  return <Button
    variant={ui?.variant} tone={ui?.tone} size={ui?.size}
    fullWidth={ui?.fullWidth} iconPosition={ui?.iconPosition}
    style={buttonStyle(ui)} loadingLabel={value.loadingLabel}
    loading={action?.pending}
    disabled={value.disabled || !complete || !action?.allowed}
    onClick={action?.invoke}
  >{value.label}</Button>;
}
```

action 的名字和 args 在上游绑定阶段解析为 BoundAction；上述组件不在 render 中调用 invoke。若宿主策略变更，激活时必须重新核验 allowed，不能只信按钮渲染时的状态。宿主 invoke 负责捕获异常与 Promise 拒绝，并向适配层提供 pending/error，避免未处理异步异常。

## 6. 解析与流式渲染

管线是“宿主提取代码块和范围 → 只加载匹配插件 → 严格 JSON parse → schema 校验 → 归一化默认值 → 绑定宿主上下文 → 渲染”。每步保留来源和诊断。解析只使用正文字符串，不把 Markdown 内的函数名称解析成全局函数。

| 状态 | 条件 | 展示和交互 |
| --- | --- | --- |
| pending | 围栏/正文仍在流式生成 | 中性占位或最后有效预览，标记生成中；禁用全部外部动作与写回 |
| ready | 围栏明确完成、语法/schema/版本有效 | 渲染并按宿主权限开放交互 |
| invalid | 已完成但 JSON 或字段非法 | 保留原文、局部错误与字段位置，不反复把确定错误当 pending |
| unavailable | 未注册类型/未知版本/模块加载失败 | 原代码块或可恢复占位；可重试加载，其他块继续 |
| failed | 组件渲染异常 | 每块错误边界隔离；保留源与编辑入口，不把错误显示成空成功 |

很多 Markdown 解析流程会把 EOF 未关闭围栏视为代码块；因此不能仅凭“已解析出代码块节点”或“当前 JSON 刚好可 parse”判定 ready。complete 必须来自流式/编辑会话的宿主契约。可以在完整输入重新 parse 前做节流，但不得把半截 JSON 进行猜补后触发动作。

模块异步加载使用 generation/revision 标记；旧加载/校验结果晚到时丢弃，不覆盖更新后的块。同一稳定 blockKey 在内容更新时保留 React 身份；类型切换则清理不兼容状态，旧事件闭包不得写入新块。长文虚拟化可卸载视图，但状态需由宿主持有，不能把 React key 当永久存储。[React 状态保持规则](https://react.dev/learn/preserving-and-resetting-state)

## 7. 动作绑定与能力边界

宿主按名称显式注册业务处理器，条目包含参数校验、可用性判定、执行函数和是否需要业务确认。args 是静态 JSON 参数；事件产生的 query/selectedKeys/form values 通过单独 typed payload 传入，不与 args 静默合并。上下文 documentId/blockKey/revision 来自读写器，不接受作者伪造。

Button activation 示例：宿主校验 refreshReport 的 args → 产生点击处理器 → 用户点击时重新校验上下文与可用性 → 设置该块 pending → 调用处理器 → 成功/失败归宿主状态 → 清理 pending。解析、渲染、挂载和恢复历史记录都不执行动作。

同块同动作 pending 期间默认不重入；可重试由宿主决定，组件不自动重试有副作用动作。请求返回前文档关闭、块删除或版本更替时，宿主可用 AbortSignal 取消可取消操作；取消不保证服务端已撤销，结果不得写入错误文档。删除/支付/交易等由宿主业务提供确认和幂等边界，不能只靠 ui.tone=danger。

普通网页仍传 onClick/onChange 等函数，不经过这一注册流程。Markdown 图标、格式器、模板和数据源也使用宿主白名单；不得通过作者输入构造模块路径、网络请求地址或任意 DOM props。网络请求参数本身可以来自经过动作参数校验的数据，是否允许由相应宿主能力决定。

## 8. 状态所有权、身份与编辑回写

### 8.1 三类状态

| 类别 | 例子 | 所有者与持久化 |
| --- | --- | --- |
| 文档声明 | label、rows、初始 value、ui | 原始 Markdown/文档元信息；显式编辑或保存才修改 |
| 临时交互 | 输入草稿、展开、选择、当前视窗、pending/error | 宿主以 documentId + blockKey + 状态版本保存；组件在此处受控 |
| 业务数据 | 查询结果、行情快照、权限 | 宿主业务层；通过 props 更新，不从 UI 反推事实 |

默认 Input 编辑只更新草稿，提交动作默认只提交数据；二者均不隐含回写。只有宿主为该插件声明可保存字段及保存方式后，才允许用户显式“保存到文档”，或按产品明确选择的失焦保存策略。没有写权限时可临时交互，界面说明不能持久保存。

来源值更新规则：草稿未修改则跟随新声明；草稿已修改且外部声明变更则标记冲突，保留用户草稿，并提供“采用新值/保留草稿后重试保存”。不能每次流式更新都重置用户输入。删除/替换类型时清理对应状态；卸载后按宿主保留策略保存，关文档后释放或按明确会话持久化策略保存。

### 8.2 稳定身份

有显式 id 时，在文档作用域校验唯一，重复为诊断，不能把两块状态混在一起。未写 id 的编辑会话由宿主分配 blockKey，并通过编辑器 range mapping/节点身份映射跨插入删除保持；移动/复制时明确保留/重建身份。内容 hash 与当前行号都不稳定，不能作为长期身份。

重新打开文档若没有可保存的宿主节点身份，就不能保证无 id 块的跨会话状态恢复；需显式 id 或持久 sidecar 映射。首次加载可创建临时身份，但不会因此擅自在作者源里添加 id。跨块引用只针对显式唯一 id，运行时临时 key 不进入公开文档协议。

### 8.3 事务回写

每次回写包含 documentId、blockKey、expectedRevision、字段补丁、来源交互。宿主定位当前块、确认类型/schemaVersion/字段允许列表和 revision → 在 JSON 语法树上更新相应字段 → 提交一个编辑器事务 → 更新来源映射和已确认状态。修改保留未触及字段、围栏语言、文档其余内容和尽可能多的格式。

原始 JSON 和规范化 props 必须分开保存。保存用户改的 value 时，不能把默认 variant、临时 pending、规范化 action 对象、内部 blockKey 等全部 stringify 回源。没有 JSON AST 编辑能力时，可先限定为整块替换，但必须有 revision 检查和明确格式变更范围，不能整篇 Markdown 重写。

revision 不匹配返回 WRITE_CONFLICT，保留草稿，等待重新定位/合并；不能覆盖并发编辑。更新成功后以新 revision 确认，避免再次把同一回写当外部变化触发循环。撤销/重做由宿主事务系统管理；视图按新源同步，不能额外自建一份互相冲突的历史栈。

## 9. 组合、主题与普通 Markdown 的协调

普通 React 使用 children/renderPanel/renderCell 等丰富内容接口。序列化组合只在已定义的插槽开放两类值：文本/Markdown 片段，或显式 `{plugin, value}` 的子声明；数组用于多个子块。子声明需要 type 判别，因为它没有外层围栏。禁止在 JSX 字符串里夹任意函数；嵌套深度、允许子组件、循环引用与来源范围均需校验。

第一阶段不为了 Button/Input 建通用页面 JSON AST。Card/Tabs/Form 适配进入实现时再将上述组合规则细化为相应 schema；没有这些 schema 的类型不宣称支持任意嵌套。Markdown 内容插槽仍使用宿主原有 Markdown 渲染能力，避免组件库捆绑第二个解析器。

文档主题作用域同时覆盖正文排版和组件语义 tokens：字体、正文/弱化文本、链接、表格边框、面板、主要动作和焦点；普通 Markdown 与插件不会像来自两套产品。light/dark 与 standard/compact/soft 分开，金融涨跌 tokens 与成功/错误 tokens 分开。局部 ui 只改变自身未继承的字段；不把父 Button 的局部颜色传给内嵌其他组件。

Portal 复用主设计的主题传递规则；读写器必须提供合适的 portalContainer 或主题作用域桥接。SSR 不在模块导入时访问 DOM；hydration 必须使用一致 blockKey/默认值/主题。需要浏览器的图表与编辑能力在生命周期内启动并清理。

## 10. 生成辅助、错误提示与版本演进

生成用文档包括：插件名、真实用例、最少样例、必填字段、枚举/default、允许动作名及参数摘要、禁用字段、版本和可编辑字段。按当前任务只提供相关组件小集合；不要把全部 92 项说明塞入每次 LLM prompt。schema 是运行时事实来源，提示词不是校验替代品。

错误应返回稳定 code、组件名、来源范围、字段路径、可修复信息。例如 `/ui/radius` 必须是非负数字或已知 token；unknown action 应列宿主当前允许的候选或说明不可用，不暴露内部堆栈。错误块仍保留原始 JSON，方便编辑器定位和 LLM 修正，其他有效块继续工作。

语义化版本分别适用于 React 包与作者协议；内部 descriptor 可随内部代码演进，但宿主边界若公开必须有兼容约定。新增可选字段可能需要新能力版本，旧校验器拒绝未知字段是可预期行为，生成器应按宿主支持的 schema 生成。新增必填字段、改字段含义、删枚举属于破坏性协议变更。迁移在明确操作时更新源，不能正常阅读一次就改写文档。

## 11. 验证与性能口径

| 验证对象 | 必须覆盖 |
| --- | --- |
| 最少写法 | label/action、默认样式、未知 action、缺 action 预览 |
| schema | 非对象、未知字段、错误枚举、负 radius、错误参数类型、重复 id、未来 version |
| 映射 | label→children、action→事件、ui→props/变量；普通网页与声明入口相同输入具有一致主题语义 |
| 流式 | 逐字符输入、EOF 未闭合但 JSON 有效、完成后非法、异步模块旧结果晚到、切换 plugin 类型 |
| 状态 | 父重渲染不丢草稿、块移动、虚拟化卸载再挂载、外部值更新冲突、删除清理 |
| 动作 | 挂载不触发、pending 不重入、Promise 拒绝可见、权限变化、文档关闭后迟到结果 |
| 写回 | 字段白名单、expectedRevision 冲突、保留其他字段、撤销/重做、无循环写回 |
| 依赖/体积 | 纯 Button 消费不含 adapter；仅 button registry 不含 input/chart/schema 全目录；生产 CSS 保留 |
| 运行环境 | 真实宿主插件扩展点、来源范围、SSR/hydration、错误边界和焦点行为 |

体积分开测：A 普通 React 单组件完整 JS+CSS 闭包；B 同一组件 adapter+validator 的额外闭包；C 读写器空白基线与所选插件增量。React peer 排除，adapter 必需校验代码计入 B。LLM 的 schema 提示材料和构建期元数据不算运行时代码；若打入浏览器则必须计入。首阶段 A 沿用每基础组件 ≤3 KiB gzip 的目标；B 在首个适配样板实测后定门槛，不编造已达标数字。

## 12. 实施前仍需取得的宿主事实

需要真实读写器路径/仓库、live-markdown 精确包版本、代码块扩展回调、流式完成标记、节点身份/范围映射、编辑事务/撤销接口、动作提供方式，以及是否服务端渲染。当前缺这些事实，协议设计与普通组件开发仍可进行；真实集成时优先检查可用工作区，仍找不到再一次性询问相关路径与接口。

不把这些未知写成已确认的缺陷，也不凭同名项目自动安装或适配。下一 Agent 不需要重新询问“是否支持普通网页”“是否需要主题”“Button 是否要简短”，这些需求已经确认。

## 13. 设计自查

2026-11-15 21:08：已逐项复核受众、默认路径、参数/状态/持久化边界和依赖方向。修正了强制 envelope、ui.overrides、data.label/actions.click 双写法，以及把可序列化限制施加给 React 核心的问题；稳定身份、流式完成判定、schema default 不自动应用、并发回写和实例变量继承均有明确规则。本文尚未经过真实宿主集成、浏览器行为或体积验证，不能作为这些功能已实现的证明。

## 14. 核心实现进展（2026-11-15 21:54）

普通 React 的 Button/Input 已在代码提交 `106580f3111d0c891d79183a60e4bc8ec5fb833d` 实现并验证；作者适配类型/validator/registry/读写器事务仍是本文设计，没有可执行 Markdown runtime。最短 JSON 示例不能直接传给现有 ButtonProps；应按第 5 节将来建立可选 adapter。后续任务见 TD-20261115-2154-002（[索引](../TODOS.md)），可运行 JSX 示例见[使用例子](../../examples/basic/README.md)。
