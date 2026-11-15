# block-ui 零背景交接

- 创建时间：2026-11-15 21:15（Asia/Shanghai）。
- 更新者：Codex，环境说明基于 GPT-6；具体模型 ID 未知。
- 当前范围：`WORKTREE`；基准提交 `d831319c1f48224b5945c25495aa495b21653185`。本文件先记录设计阶段，后续实施阶段完成时继续更新真实状态。
- 阅读对象：没有任何会话历史的新 Agent。本文是工作入口，完整设计细节仍在下列文件中，不以交接摘要代替原文。

## 1. 用户要做什么

**最新补充（2026-11-15 21:47）**：Input 已完成且 `pnpm verify` 全部通过；Button/Input 分别 gzip 1,711/1,103 bytes，组合 2,264 bytes，8 项浏览器测试通过。详见[计划 006 结果](plans/PLAN-20261115-006-model-unknown-input-and-delivery-OUTCOME.md)。用户再次要求定期提交，因此先提交本代码阶段，剩余工作是最终扩展指南、设计状态与交接整理；不要重复实现组件。下段保留上一阶段记录，最终文档阶段会统一为现状。

**最新阶段状态（2026-11-15 21:33）**：设计提交 `c31d5b633df4c78b30ecc5156990a2f170a12b50`，工程提交 `32056397d10d456bc05e3d7de0213fa6277c0b67`。Button 已通过真实安装、类型、SSR/hydration 和 4 项 Chrome 测试，gzip 1,711 bytes，详见[计划 005 结果](plans/PLAN-20261115-005-model-unknown-button-sample-OUTCOME.md)。下一步 Input；不能重建现有工程。下文第 4 节为设计结束历史状态。TypeScript 实际 5.9.3，pnpm 12 allowBuilds；浏览器使用已安装 Chrome 150（本机 macOS 12 不支持当前 Playwright 内置 Chromium 安装）。按阶段继续独立提交。

项目是独立自包含 React 组件集合，尽量减少运行时依赖和使用单个组件时的包体积；将来覆盖成百上千组件，需要分层、明确依赖与统一视觉。普通网页可以直接使用，另有可选声明接口用于 LLM 生成的 Markdown。用户的读写器支持渲染 React，围栏形如 `plugin-button`，正文由用户控制解析；用户说基于 live-markdown，但实际项目/版本/API 尚未找到。

用户先要完整详细设计，要求不要压缩，覆盖常见高频场景，每个组件包括内容/数据、UI 实现职责和绘制偏好，并允许主题与单实例颜色、圆角等覆盖。随后补充当前实施目标：**完成设计后实现一两个关键常用组件及核心底层模块，给其他 Agent 一个可学习模仿的整体结构和样板；高层可以先不做。每到一个阶段提交一次，多次提交。**

当前执行选择为 Button、Input 两件基础样板。这个选择依据最新范围和先验证架构/体积的优先级，不表示用户逐项指定了组件名。原计划 Button/Input/Card/SearchField 四件套保留为后续完整 W0，不能做完两件就声称四件套完成。当前授权不包括立即实现全部 92 组件、发布 npm 包、接入交易/支付服务或部署网站。

## 2. 必须先读与文档职责

1. 项目根 `GOAL.md`：目标，不允许因实现进度自动修改。
2. 项目根 `AGENTS.md`：工作规则；计划/结果、中文 commit、分阶段提交、只暂存本次改动。
3. [组件体系详细设计](design/component-system-20261115-detailed-design.md)：第 1–5 节为统一边界和主题；第 7 节完整 92 项；7.12 为实际 React API 映射；第 9 节代表性代码；第 12 节交付切片。
4. [分层与依赖设计](design/component-dependencies-20261115-overview.md)：五层、功能域、包边界、CSS、体积口径；第 9 节为最新双入口约束。
5. [Markdown 声明与读写器协议](design/markdown-components-20261115-protocol.md)：作者最短写法、schema、适配、状态、流式、回写、宿主未知点。
6. [四件套长期 P0 计划](plans/PLAN-20261115-001-model-unknown-minimal-components.md)：仍未实施完成；[设计修订计划](plans/PLAN-20261115-003-model-unknown-react-markdown-handoff.md) 为当前设计阶段任务；[计划索引](plans/INDEX.md) 查询各阶段结果。

设计是拟实施规范，不能把文档里的 `Button.tsx` 路径当作真实源码存在。主设计已直接改正早期 data/ui 包装 API，不需要再翻会话找覆盖说明。计划 002 及其结果是 20:26 的历史记录，其中“统一 data/View/ui”描述当时的版本，不优先于现行主设计和协议。

## 3. 已确认决策：不要重新向用户询问

### 普通 React 是核心入口

```tsx
<Button onClick={refreshReport}>刷新报告</Button>
<Button variant="outline" style={{ color: "#6d28d9", borderRadius: 14 }}
  onClick={refreshReport}>刷新报告</Button>
```

Button 不要求 data/label/ui 包装；Input 保留 value/defaultValue/onChange/ref 等原生接口。ReactNode、函数 renderer、File、ref 可以用于网页 API，不能因为作者 JSON 要可序列化就从核心删掉。主设计“内容/值模型 + View + 绘制偏好”是语义分类，不是全库强制相同对象形状。

Input 的视觉尺寸叫 controlSize，保留原生数字 size 的意义。组件实现不自带请求、业务状态库或全局动作 registry。默认无需 Provider、主题初始化、图标库或 CSS 框架；显式导入组件 CSS 可以接受。

### Markdown 是额外声明适配

````markdown
```plugin-button
{"label":"刷新报告","action":"refreshReport","ui":{"variant":"outline","color":"#6d28d9","radius":14}}
```
````

最小交互写法只需 label/action，ui 可省略。带参数时 action 改成 `{name,args}`；ui 直接表达实例偏好，不加 overrides。围栏选 type，version/id 通常由读写器默认管理，只有引用和兼容需要时显式提供。单个 Button 不强制 actions.click，不接受 data.label 作为第二套同义写法。

适配器将 label→children、action→宿主事件、ui→公开 props 和组件变量；产生 React element 即可，不 eval 或编译作者代码。核心不依赖 Markdown/live-markdown/schema；单插件 registry 只加载已选择条目，不加载全库。未知 action 禁用并诊断，不能生成一个看似能工作但无处理器的按钮。

### 分层与规模

L0 纯工具，L1 无外观交互能力，L2 基础视觉，L3 通用组合，L4 场景区块。禁止向上和循环；同层按明确有向边复用。源码按功能域组织，层级存在元数据中，包按依赖/安装边界拆；不为每层或每组件强制发包。

候选主包目录统一为 `packages/core/`，公开导入使用组件名子路径。主设计的 92 项/117 条直接视觉边是整体目录；不要求首批创建全部空目录、全部类型或万能 registry。L0/L1 只提取实际需要且值得复用的稳定能力，不能为填满层级先实现复杂 Portal/焦点/表单框架。

### 主题与局部例外

主题 tokens 统一颜色、间距、圆角和尺寸；light/dark 与 standard/compact/soft 分开，金融涨跌色不复用 success/danger。基础 CSS 带 fallback，主题入口可选。

普通 style 保留浏览器行内样式语义，会覆盖对应状态属性。若需要精确状态规则，使用组件变量；Markdown ui 使用该变量路径。ui.color 表示文字/图标前景，不自动改 outline 边框；radius 数字为 px。hover/active 默认继承实例基色，disabled 保留专门禁用色，可显式设置 states.disabled。实例变量在每个组件根重置，主题变量仍继承，防止同类型嵌套泄漏。

### 读写器边界

未闭合流式块即使 JSON 当前有效，也不能启用动作。complete 来自宿主；完整但非法和仍在生成必须分开。稳定 blockKey 不用行号/内容 hash；React key 也不能解决卸载后的状态保存。宿主持有输入草稿、选择、pending；源值和草稿冲突有明确处理。回写按块、字段白名单、expectedRevision 和编辑器事务执行，保留源格式/默认省略；不 stringify 全篇 Markdown。

这些要求目前是设计。真实集成需知道宿主范围映射、流式状态、动作和撤销事务 API；不能假设网上任意 live-markdown 项目就是目标。

## 4. 设计结束时的记录（21:16 历史状态）

已做：完整保留 92 项数据/代码职责/绘制偏好/状态/依赖目录；增加 92 项 React API 映射；修正 Button、DataTable 代码；新增独立 Markdown 协议；同步依赖设计与首阶段计划。

尚未做：真实组件源码、可发布包、构建/体积验证、浏览器交互、真实 live-markdown 集成。设计中的预算是目标：Button/Input/Card 单组件完整闭包 JS+CSS gzip ≤3 KiB，SearchField ≤8 KiB，排除 React peer；从不把“未实测”写成达标。

原提交 `d831319c1f48224b5945c25495aa495b21653185` 仅包含设计和规划。当前设计修订尚处 WORKTREE；阶段提交后应通过 `git log` 确认新提交。不得为把本文件写入自己的 commit hash 反复 amend。

## 5. 下一步可直接执行的实施任务

先读 GOAL.md 与最新 git status，然后按当前用户授权继续，不需要再询问是否实施。应另建具体阶段计划，不把仍含四件套的计划 001 假装完成。建议步骤如下：

1. **工程与底层阶段**：选择实际可用工具版本；pnpm workspace + React/TypeScript + ESM/types/CSS 子路径；建立需要的样式 token、共享类型/小工具、构建期组件元数据及依赖检查。写明 React/浏览器支持边界。只创建实际需要的文件，验证后提交。
2. **Button 样板阶段**：原生 children/onClick/type/form/ref，variant/tone/size/icon/loading，局部样式和主题。默认 type=button；loading 抑制激活、保留名称。样式不污染全局；单入口不引入 Input 或适配器。关键行为/类型/样式检查后提交。
3. **Input 样板阶段**：value/defaultValue、原生事件/约束/label/ref，controlSize、variant、invalid/readOnly/disabled；不重写用户输入或自建无必要的双份状态。验证输入、原生 size、form、SSR 等后提交。
4. **交付验证阶段**：pnpm pack 后在隔离消费项目真实安装，验证公开子路径和 CSS、生产闭包、React external、两组件隔离和体积；给出独立例子及新增组件指南，更新交接与阶段结果后提交。

阶段颗粒度可合并合理的小步骤，但用户明确要求多次提交，不能把整个实现压成一个 commit。每个计划完成都要有 OUTCOME；每次提交只包含该阶段已验证改动。没有真实复用需要时不生造 hook；真正关键的底层包括样式边界、导出/构建契约、依赖元数据和验证工具。

完成条件：其他 Agent 能看两件样板知道在哪里写 types/组件/CSS/测试/meta、如何声明层级和依赖、如何形成真实安装消费与体积证据；普通网页直接使用；核心零新增第三方运行时依赖（React peer 除外）。高层组件和 Markdown adapter 不作为这轮基础样板必须完成项。

## 6. 验证记录及其边界

旧设计 20:26 版本已检查 92 项/117 边无环和无向上依赖，代表性 TSX 在临时目录通过 TypeScript 7.0.2 + React 类型 19.3.0 检查；这些是历史文档检查，不是库兼容性证据。本次已重新提取校验：92 目录/92 映射/117 边、6 个 JSON 和代表 TS/TSX 均通过，详情见计划 003 结果。

临时验证环境 `/tmp/block-ui-design-check.JY0x10` 可复用，但不应作为仓库长期依赖；新 session 若不存在，按结果记录重建。不要因为它装了某版本就对外承诺所有 React 18/19 或 TypeScript 版本。

真实实现完成后，应在本节或阶段结果填写命令、实际包版本、测试结果、产物体积及未覆盖内容。类型检查不能替代浏览器/SSR/真实安装；设计图检查不能替代实际源码 import/CSS 图。

## 7. 工作区、规则与风险

- 分支 main；设计阶段开始时仅有一个本地提交，未推送。不要把本地 commit 描述为已同步远端。
- 用户原文件 `AGENTS.md`、`GOAL.md` 未跟踪；本轮保持原样，不与本任务文档/源码一并暂存。
- 没有可确认的代码缺陷；不要把尚未实现的计划功能机械写成 KNOWN-ISSUES。
- 当前没有 KNOWN-ISSUES/TODOS 索引；若实施中发现需要跨任务跟踪的真实问题/延期事项，按 AGENTS 的追加式详情和索引规范记录。
- 计划 001 尚未完成；计划 002 是已完成设计；当前计划 003 是设计更新和交接，不承担两组件实现。
- 重要未知是用户读写器路径/实际 live-markdown API、图表引擎、完整品牌样式和复杂交互能力，这些不阻塞两件核心组件。
- 设计是起点，编码发现矛盾应先修正文档和计划并记录依据；不要机械复制参考代码后把它当成完成验证。

下一 Agent 如果看到本文件仍处“设计已更新、实现未开始”，直接从第 5 节工程阶段继续；如果后续已有阶段记录，按最新 git status、计划索引和结果核对后接着做，避免重复创建工程或回滚已有改动。
