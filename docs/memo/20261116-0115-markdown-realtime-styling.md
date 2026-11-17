# Markdown 实时渲染中的样式方案备忘录

- 创建时间：2026-11-16 01:15（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6；环境未提供可核实的完整模型 ID，标识为 `model-unknown`。
- 来源：本次用户与 Agent 关于 Tailwind、预置静态样式及实时 Markdown 渲染的讨论，以及用户提供的外部评价。
- 分析范围：`WORKTREE`；基准提交为 `edae7f307aa6e34b7d10728abbb35e8b73d9f262`。代码与既有协议依据取自该提交；相关未跟踪文件为 `AGENTS.md`、`GOAL.md` 和本备忘录，相关未提交更新为 `docs/TODOS.md` 及 `docs/todos/TD-20261115-2154-002-markdown-integration.md`。本次文档整理尚未固定为提交。
- 定位：记录讨论结论、取舍和后续评估边界；具体作者接口仍需设计，本文不作为功能已经实现的证明。

**讨论形成的建议方向：读写器预置组件及其默认样式；实时内容优先通过组件参数、标准 `style` 属性和有明确作用范围的普通 CSS 表达外观。组件内部是否使用 Tailwind，可以按维护便利和最终产物决定，无须仅为 AI 熟悉 Tailwind 而迁移。**

用户最初关心：项目自定义的样式体系是否会让 AI 查阅过多上下文，采用 Tailwind 能否降低成本。随后明确了实际使用前提：组件展示在 Markdown 中，内容由 AI 动态生成，也允许用户实时编辑；宿主负责在浏览器中即时渲染，编辑后的内容不能依赖额外编译步骤。

项目目标是独立、自包含的 React 组件集合，并尽可能减小依赖和导入体积，依据为 [GOAL.md](../../GOAL.md):2。选择样式工具时，应同时考虑作者认知成本、实时渲染要求与组件交付成本。

需要分开看待两个阶段：

- **读写器及组件发布前**：可以使用 Tailwind、CSS Modules 或普通 CSS 开发，将所需静态 CSS 随组件交付。
- **用户编辑 Markdown 时**：使用已经加载的组件和样式，并应用动态属性值；不能依赖针对本次编辑运行 Tailwind、JSX 或 CSS Modules 转换。

因此，组件内部使用 Tailwind 不会必然引入实时编译。关键在于编辑内容是否可以引入之前没有准备好的样式规则。

| 编辑内容的变化 | 在当前约束下如何生效 |
| --- | --- |
| 修改文字、数据或选择组件已有变体 | 渲染器更新相应组件参数，沿用预置实现和样式 |
| 新增 `className="flex gap-4"` | 加载的 CSS 中必须已经包含对应规则 |
| 新增 `className="w-[317px]"` | 同样必须已有对应 CSS；类名本身不会使浏览器生成规则 |
| 修改标准样式属性，例如 `width: 317` | 渲染器将其映射到原生样式，浏览器直接处理该值 |
| 增加 hover、响应式或动画规则 | 渲染器接收并应用普通 CSS，同时保证作用范围 |

Tailwind 常规生成过程根据完整类名产生 CSS，用户运行时新写的类名不会自动补出规则。不仅任意值类受限制，未预置的普通工具类也不能生效。[Tailwind 官方生成规则](https://tailwindcss.com/docs/detecting-classes-in-source-files)

**AI 的上下文成本主要来自私有约定，而非 CSS 语言本身。** 私有类名、主题 token、组件部位及状态规则都需要说明；标准 CSS 属性可以复用通用知识。Tailwind 的公开词汇有潜在收益，但不会替代组件数据、行为和状态接口的说明。本次未进行实际模型对照实验，不能量化上下文节省或成功率提升。

讨论中曾考虑提前生成一部分 Tailwind 类，但最终不将其作为默认推荐。它可以省掉部分 CSS 规则的手写工作，却仍需维护允许范围、主题映射和各种断点、状态组合。AI 可能生成合法但未收录的 Tailwind 类，从而出现缺失样式；若需额外告知大量例外，就会削弱使用公开词汇的优势。

Tailwind 支持通过 `@source inline()` 指定提前生成的类名与变体，但这只解决生成过程，不会消除支持范围的维护成本。[Tailwind 官方预生成说明](https://tailwindcss.com/docs/detecting-classes-in-source-files#safelisting-specific-utilities)

预置样式表的大小取决于覆盖范围，尤其是数值、断点和状态组合。固定文件可以缓存，不会随着编辑次数或文档长度不断增长；是否值得加载，应测量最终压缩体积，不能直接认定必然过大。包含无限任意值的完整 Tailwind 能力也无法用有限静态文件全部枚举。

Tailwind 的 Play CDN 能免去外部构建步骤，但会在浏览器中生成样式，且官方定位为开发用途，不作为本次实时内容的默认方案。[Tailwind Play CDN](https://tailwindcss.com/docs/installation/play-cdn)

现成静态样式库也是可选方向：

| 方案 | 可直接加载的内容 | 本次讨论中的判断 |
| --- | --- | --- |
| Bootstrap | 完整 CSS，以及独立的 utilities、grid CSS | 接受其公开词汇和设计体系时值得评估；依据为 [官方产物说明](https://getbootstrap.com/docs/5.3/getting-started/contents/) |
| Bulma | 包含组件、布局和辅助类的完整 CSS | 适合采用现成视觉体系，交互仍由宿主或组件负责；依据为 [官方安装说明](https://bulma.io/documentation/start/installation/) |
| Tachyons | 可直接加载的原子类 CSS | 提供静态工具类集合，词汇与 Tailwind 不同；依据为 [官方介绍](https://tachyons.io/) |

采用这些库的完整公开版本，可以依赖库定义的支持范围，减少维护“哪些 Tailwind 能力被删掉”的清单。但仍需接受其样式与接口边界；本次没有选定或引入其中任何一个库，也没有对它们进行本项目兼容性或体积验证。

对实时内容，建议保持以下职责分工：

1. **已有组件的常用外观和行为使用组件参数**：组件负责默认样式、变体及状态，避免 AI 每次重新描述完整按钮或输入框外观。
2. **临时布局和动态数值使用标准样式属性或 CSS 变量**：尺寸、颜色、网格和间距无需提前枚举成类名。React 的 `style` 接收属性对象，属性名采用 camelCase，数值按属性规则处理单位。[React 官方样式说明](https://react.dev/reference/react-dom/components/common#applying-css-styles)
3. **需要选择器、hover、响应式或动画时，评估开放有明确作用范围的普通 CSS**：`style` 属性本身不提供 `:hover`、`@media` 等规则表达能力；普通 CSS 可以交由浏览器直接处理。

这里仍有两个需要落实的渲染边界。

首先，自由组合结构不意味着浏览器能直接执行 Markdown 中的 JSX/TSX 文本。应沿用宿主已有的解析与渲染能力；若采用结构化节点，也可通过 React `createElement` 创建组件树，无须编译 JSX。文中讨论的 JSX 调用只用于解释 React API，不代表已经确定了 Markdown 的作者语法。[React createElement](https://react.dev/reference/react/createElement)

其次，`<style>` 放进 React 组件内部，不会自动获得组件级作用范围。渲染器必须明确 CSS 的作用区域，避免影响读写器外壳或其他内容块；类名唯一化或选择器前缀能否满足实际需求，需要结合已有渲染方式评估。普通 CSS 可以直接应用，新的 `.module.css` 文件则不会仅凭后缀自动获得类名映射；CSS Modules 依赖工具处理。[HTML style 元素](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/style)、[Vite CSS Modules](https://vite.dev/guide/features#css-modules)

**现有仓库与讨论方向之间存在接口差异，需要在后续设计中明确。**

- 现有 Markdown 协议仍为拟实施设计，使用严格 JSON 围栏，并由适配器校验和映射为 React 组件；依据为 [docs/design/markdown-components-20261115-protocol.md](../design/markdown-components-20261115-protocol.md):8、:12、:45、:308。
- 该协议的 Button 作者接口使用 `ui` 外观字段，尚未开放 `style`、`className` 或任意 DOM 属性；是否开放标准样式对象、普通 CSS 和自由组合结构，属于需要评估的协议扩展。依据为 [docs/design/markdown-components-20261115-protocol.md](../design/markdown-components-20261115-protocol.md):156、:167。
- 普通 React Button 已有原生属性基础及 `style` 类型入口；其 `variant` 为 `solid/soft/outline/ghost`，`tone` 表达 primary/danger 等配色，讨论中其他变体名属于概念示意。依据为 [packages/core/src/actions/button/types.ts](../../packages/core/src/actions/button/types.ts):7、:8、:9、:16，以及 [packages/core/src/internal/types/appearance.ts](../../packages/core/src/internal/types/appearance.ts):3。

后续评估应明确：标准样式属性开放到哪些节点或组件部位，普通 CSS 采用何种作用范围，作者如何表达组合结构，以及新字段与既有 JSON 协议如何兼容。这些内容归入现有 [TD-20261115-2154-002](../todos/TD-20261115-2154-002-markdown-integration.md) 的评估输入，不另建重复事项。

本次完成讨论记录和来源核对；样式接口扩展、宿主渲染接入、兼容性测试与实际 AI 效果对比仍待后续明确范围和验证。
