# block-ui：给零背景 Agent 的完整交接

- 创建时间：2026-11-15 21:15；更新时间：2026-11-15 22:06（Asia/Shanghai）。
- 模型：Codex，环境说明基于 GPT-6；具体模型 ID 未知。
- 代码基准：`106580f3111d0c891d79183a60e4bc8ec5fb833d`。离线 HTML 脚本、测试与当前交接更新属于阶段 008 WORKTREE，基准为 `d3efc08f69b233bec4e5c9c4137f11c9b42344e8`；本交接所在提交用 `git log -1 -- docs/HANDOFF.md` 查询，不为写入自己的 hash 反复 amend。
- 结论：完整设计已更新，Button/Input 两件样板与必要核心底层已实现并验证，独立使用例子已运行通过。当前用户授权的这轮任务完成后，不自动开始其他组件。
- 追加的离线 HTML 要求也已完成：examples/html 下两个单文件 HTML 与索引已生成，断网 file:// 交互通过；源码与生成脚本进入阶段 008，HTML 产物不提交。pnpm demo 继续可用。

## 1. 用户目标和本轮范围

项目是独立自包含 React 组件集合，尽量减少运行时依赖和单组件导入体积，未来需要扩展到成百上千组件。用户希望普通网页直接使用，同时用于 LLM 生成的 Markdown；读写器能渲染 React，由用户控制 plugin-xxx 代码围栏的解析，基于 live-markdown。

用户要求完整详细设计，不要压缩：为什么分层、有哪些层、依赖关系、哪些场景/组件高频、每个组件的数据/内容、UI 代码职责和绘制偏好、整体主题与某实例颜色/圆角等例外。已覆盖全部十类常见 Web/后台/报告/内容/移动/电商/金融工作流，保留完整 92 项目录，而不是只列首批两件。

之后用户明确授权：“完成后实施关键常用组件，给出设计样板和整体结构，方便别的 Agent 学习模仿，写好核心底层，高层可以先不做，有一两个组件即可”；并两次要求定期、分阶段、多次提交，最后明确使用 `$library-examples-zh` 编写使用例子。

本轮选择 Button、Input。原计划 Button/Input/Card/SearchField 四件套仍是长期 W0，未因当前两件完成而标记整体完成。没有实现全部 92 项，没有发布 npm 包，没有修改用户读写器，没有实现 Markdown runtime 或交易/支付业务。

## 2. 从哪里读起

1. 项目根 `GOAL.md`，必须先读；它表达目标，没有修改授权就不能更新。
2. 项目根 `AGENTS.md`，包含计划/结果、中文文档与提交、时间/模型标记、范围与 Git 规则。
3. [README](../README.md)：实际使用和命令；[独立示例索引](../examples/basic/README.md)：两个可运行任务。
4. [扩展指南](../CONTRIBUTING.md)：两件样板的文件职责、准确实现位置、新增组件步骤、CSS/依赖/测试/体积边界。
5. [组件体系详细设计](design/component-system-20261115-detailed-design.md)：第 1–5 节整体决策/主题，第 7 节全部 92 项，第 7.12 节逐项传统 React API，第 9 节参考代码，第 14 节已实现范围。
6. [分层与依赖](design/component-dependencies-20261115-overview.md)：架构、安装与导入粒度、CSS/预算；末节为当前实现证据。
7. [Markdown 协议](design/markdown-components-20261115-protocol.md)：作者最短写法、各类 schema、宿主/流式/状态/回写；尚无适配实现。
8. [计划索引](plans/INDEX.md)、[后续索引](TODOS.md)：查看实际阶段结果和未做工作。

计划 002 的结果是 20:26 历史设计，其“统一 data/View/ui”不能覆盖当前普通 React API。主设计已经直接修改正文和样本，无须找会话中的补充说明。其他历史计划中的“无源码/待实现”也只能按记录时间理解，当前状态以本交接、最新结果和代码为准。

## 3. 已确定的接口决定，不要重新询问

### React 是核心，普通网页优先可用

```tsx
<Button onClick={refreshReport}>刷新报告</Button>
<Button variant="outline" style={{ color: '#6d28d9', borderRadius: 14 }}
  onClick={refreshReport}>刷新报告</Button>
```

实际 Button 定义位于 `packages/core/src/actions/button/Button.tsx:5`，Props 位于同目录 `types.ts:7`。它使用 children、原生事件/属性/ref，默认 type=button，disabled/loading 通过原生 disabled 抑制激活。默认 loading 不改变宽度；显式 loadingLabel 是新文字，可按内容改变宽度。

Input 在 `packages/core/src/forms/input/Input.tsx:6`；没有第二份内部值状态或输入格式化。受控与非受控类型位于 `types.ts:7`，value/defaultValue 互斥，可编辑受控值需 onChange，readOnly/disabled 可无处理器。视觉 controlSize 与原生数字 size 分开；fullWidth 默认 true。无效语义由 invalid 或原生 aria-invalid 映射，见实现第 10 行。

“内容/值模型 + View + 绘制偏好”是设计分类，不是强制 data/ui 包装。Table 将来用 rows/columns，复杂图表用自己的序列模型；函数、ReactNode、renderer、ref 可以用于普通 React。不要为了 JSON 可序列化限制普通网页能力。

### Markdown 是可选额外适配

````markdown
```plugin-button
{"label":"刷新报告","action":"refreshReport","ui":{"variant":"outline","color":"#6d28d9","radius":14}}
```
````

最短交互写法仅 label/action，ui 可以省略。带参数用 `{name,args}`；ui 直接承载实例偏好，没有 ui.overrides。围栏已选 type，version/id 通常由读写器管理，仅有引用/兼容要求时作者显式写。Button 不用 actions.click，不同时支持 data.label 作为第二套写法。

适配器将 label→children、action→宿主处理器、ui→props/组件变量。解析和归一化产生 React 元素即可，不 eval、不动态编译作者 JS。核心不能反向依赖 parser/schema/registry/live-markdown；普通网站不安装这些。当前代码**不能直接执行上述 JSON**，该层尚为独立设计。

### 主题与例外共存

语义 tokens 用于区域协调，组件变量用于实例；可选 theme.css 已提供 light/dark、compact/comfortable 与 soft 起点，基础组件 CSS 自带 fallback，无必需 ThemeProvider。主题入口依据 `packages/core/package.json:20`；规则在 `packages/core/src/theme/theme.css:2`。

普通 style 按 CSS 行内优先级覆盖对应属性；需要 hover/disabled 精确控制时使用公开变量。ui.color 将来映射文字/图标前景，不自动改 outline 边框；数字 ui.radius 表示 px。组件变量在根重置，主题继续继承，避免父实例的局部变量泄漏。实际规则见 Button/Input 的 `style.css:2`。disabled 默认专门色，显式状态变量可覆盖；视觉不能解除禁用行为。

system 主题、所有品牌组合、Portal 主题传递仍是后续设计能力，不因为 light/dark 样板存在就宣称全部主题需求已实现。

## 4. 结构与底层现状

L0 是纯工具/类型，L1 是无外观交互，L2 是基础视觉，L3 是通用组合，L4 是场景区块。禁止向上与循环；同层具体有向边必须声明。源码按功能域，不按五层建五个巨型包；包按真正的安装/重依赖边界拆。

当前主包是 `packages/core`，公开名暂用 block-ui（仅本地 pack，未发布）；ESM、types、CSS 子路径均已存在，入口在 `packages/core/package.json:9`。没有根入口批量加载全库。React 是唯一 peer，无第三方运行时 dependencies。

Button 与 Input 共用 `internal/types/appearance.ts:2` 的纯视觉词汇、`internal/utils/class-names.ts:2` 的类名工具。没有 L1 hook，是因为原生/React 已足够；不要为了“底层完整”先造 Portal、焦点、状态工厂或全局 store。

每个组件有 types.ts、实现.tsx、index.ts、style.css、component.meta.json。元数据只参与开发期检查，不进入 runtime。实际 TS/TSX 类型/静态动态 import 和 CSS 引用由 `scripts/architecture.mjs:32` 解析；设计与元数据核对在 `scripts/check-design.mjs:23`。当前源码图为 2 组件、11 模块、10 条 import/type 边；设计目录的 117 边是另一种统计，不能混淆。

构建入口 `scripts/build.mjs:10`：先查图，清理固定 dist，tsc 输出 ESM/types，再复制 CSS/确认 exports。真实消费入口 `scripts/verify-consumer.mjs:19`：pack 后在仓库外临时目录安装，避免源码 alias 和仓库依赖掩盖问题；从安装包验证类型、SSR、浏览器 bundle、完整闭包与组合去重。

## 5. 立即可用的命令与使用例子

仓库根执行：

```sh
pnpm install
pnpm verify
pnpm demo
```

pnpm demo 保持本地服务器运行；用 Ctrl+C 停止。`http://127.0.0.1:4173/button` 是[独立按钮例子](../examples/basic/001-button.tsx)，`http://127.0.0.1:4173/input` 是[独立表单例子](../examples/basic/002-input.tsx)。它们只使用公开组件和 CSS 路径，互不导入，不需要后端/账号/密钥，源文件开头写了用途/准备/运行/预期，并检查 root 容器。

`pnpm check` 运行本库类型、架构、设计/链接/JSON、工具测试、构建；`pnpm verify:consumer` 假定当前 dist 已构建；`pnpm test:browser` 假定 consumer 已产出。完整 pnpm verify 按正确顺序执行，推荐接手时直接用它。生成物在 `.artifacts`、packages/core/dist 与 examples/html，已 gitignore，不提交。

普通外部网页可 `pnpm build`，再 `pnpm --dir packages/core pack --pack-destination ../../.artifacts`，在网页项目用 pnpm 安装 tgz 的实际路径。不要从公共 registry 猜安装同名 block-ui 包。详细独立接入步骤见示例索引。

离线方式：当前工作区直接双击 examples/html/index.html，或直接打开 button.html/input.html。新检出或更新源码后运行 `pnpm install`、`pnpm examples:build`。HTML 内嵌脚本/样式，不需要服务或网络；源码仍是上面两份 TSX，生成逻辑位于 `scripts/verify-consumer.mjs:50`。

## 6. 已通过的验证与明确边界

代码提交 `106580f3111d0c891d79183a60e4bc8ec5fb833d` 已通过完整 pnpm verify：

- 严格类型、4 项架构工具测试，92 项目录/92 API 映射/117 设计边与两件实际元数据一致。
- 真实 tgz 外部安装、公开类型/CSS/导出、SSR 与 hydration。
- 8 项 Chrome 测试：Button 表单/键盘/ref/焦点/disabled/loading/状态主题；Input 受控插入/光标/ref、非受控 reset、FormData/readOnly/disabled、size/invalid/关联说明、原生 email/required；两个公开例子独立运行。
- 单入口相互隔离，组合类名工具与每个组件 CSS 输入唯一。Button 添加 Input 前后体积不变。

| 测量 | gzip bytes | 口径 |
| --- | --- | --- |
| Button | 1711 | JS 455 + CSS 1256，门槛 3072 |
| Input | 1103 | JS 319 + CSS 784，门槛 3072 |
| 两件组合 | 2264 | 合并生产产物，React peer 外置 |
| 当前 tgz | 5398 | 整个安装包，不能当单组件浏览器体积 |

每个 JS/CSS 分别 minify，再 gzip level 9 求和。实际应用基线与增量另在 `.artifacts/consumer-result.json` 中；完整记录见[阶段 006 结果](plans/PLAN-20261115-006-model-unknown-input-and-delivery-OUTCOME.md)。这些不是未测预算，而是当前版本已测结果；Card/SearchField 的预算仍未实测。

实际环境：Node 24.14.1、pnpm 12.3.4、React/ReactDOM 19.3.1、TS 5.9.3、React 类型 19.3.0、esbuild 0.28.2、Playwright 1.65.1、macOS 12 上已安装 Chrome 150.0.7871.125。Playwright 自带 Chromium 不支持当前 macOS 安装，所以配置使用系统 Chrome；新机器运行自动测试需安装 Chrome或明确调整并验证测试环境。

未验证其他浏览器、React 18、整个 React 19 次版本矩阵、RSC、全部主题 WCAG 对比度与真实平台中文输入法全过程（composition 测试是事件透传）。阶段 008 新增两个离线 HTML 测试，现共 10 项浏览器测试通过，确认断网打开仍能交互且无 HTTP 请求/页面错误；详见[阶段 008 结果](plans/PLAN-20261115-008-model-unknown-offline-examples-OUTCOME.md)。当前没有确认的遗留代码缺陷，不创建空 KNOWN-ISSUES。

## 7. 下一步怎么做

本轮两件样板目标已经达到；新 session 若只有“接手/看看”，先读文档和状态、运行验证，不自行实现剩余 90 项。用户继续要求扩展时，建议根据其优先方向选择下面一个明确任务，再建计划并分阶段提交：

| 方向 | 建议起点 | 完成边界与跟踪 |
| --- | --- | --- |
| 继续验证组件组合架构 | Card 与 SearchField；SearchField 复用已有 Input/Button | TD-20261115-2154-001：跨层图、组合 CSS、IME 搜索、独立安装/体积；计划 001 四件套仍未整体完成 |
| 尽快应用到 Markdown | 独立 Button adapter，再 Input 草稿/回写 | TD-20261115-2154-002：schema/normalize/动作/状态/流式/事务及实际宿主接入 |

具体条目见[后续索引](TODOS.md)，均为待评估，不能把记录当新功能已获实施指令。用户关于普通网页、主题、局部覆盖、短 JSON、逐步复杂和保留完整设计的决定已确定，不需要重复确认。

Markdown 接入必须取得：实际读写器路径、live-markdown 精确包/版本、围栏扩展回调、流式 complete、稳定节点/来源映射、动作接口、写回/undo/redo 和 SSR 要求。现在尚未定位这些事实，不要根据网上同名项目猜实现或安装。拿不到宿主前仍可写独立 adapter，但不能声称真实集成已通过。

读写器必须区分未完成与已完成非法块；JSON 当前可 parse 不等于流式完成；动作只在有效用户意图后执行。blockKey 不能用行号/内容 hash，React key 也不保证卸载后保留状态。草稿、源值、业务状态分开；写回按字段白名单与 expectedRevision 事务执行，不把归一化默认值和 pending 全部写回源。完整规则都在协议文件。

## 8. 提交、工作区和不可误改事项

| 阶段 | 完整 commit | 内容 |
| --- | --- | --- |
| 初次设计历史 | d831319c1f48224b5945c25495aa495b21653185 | 最初 92 项详细设计 |
| 本轮设计修订 | c31d5b633df4c78b30ecc5156990a2f170a12b50 | 传统 React + Markdown 协议与首次交接 |
| 核心工程 | 32056397d10d456bc05e3d7de0213fa6277c0b67 | pnpm/ESM/types/CSS、主题、L0、架构检查 |
| Button | cfd1c060f3bff200a8eafd54cc992bdff7eac1af | 组件、公开例子、pack/SSR/browser/体积 |
| Input 与最终代码验证 | 106580f3111d0c891d79183a60e4bc8ec5fb833d | 第二样板、表单例子、完整回归与隔离 |
| 扩展指南与交接 | d3efc08f69b233bec4e5c9c4137f11c9b42344e8 | 完整背景、例子索引、扩展方法、后续记录 |

文档阶段为计划 007，最新追加的离线 HTML 为[计划 008](plans/PLAN-20261115-008-model-unknown-offline-examples.md)，其最终提交从索引与 git log 查询。上述都为本地提交，未推送/未发布。分支 main；接手先 git status，不覆盖其他人的新改动。

用户原有 AGENTS.md/GOAL.md 保持未跟踪、未修改，别顺手 git add . 把它们混入实现提交。本轮没有目标文件更新授权。校验用 SHA256：AGENTS.md 为 `4294d492b3c38acc01303d32935906a1855ff4e0ac8796616363dfc7cecd1fca`，GOAL.md 为 `00ba5725e67c7cd58f902b8e0ff7c874543baab3a26da9d89ebb2f655fd03a16`。

每个多步任务先计划、自查，完成后 OUTCOME、索引、独立 commit。用户明确希望定期提交，避免已验证代码长时间积累；普通 push 仍先核对远端与范围，不自动发布。文档模型标识用 model-unknown，因为环境未提供可核实的具体模型 ID；时间用 Asia/Shanghai 到分钟。

临时消费目录由验证脚本生成，路径写入 .artifacts 报告，可重建；早期 `/tmp/block-ui-design-check.JY0x10` 只属于历史设计验证，不是项目依赖。当前设计检查已进入仓库脚本，新 Agent 不需要那个临时目录也能继续。
