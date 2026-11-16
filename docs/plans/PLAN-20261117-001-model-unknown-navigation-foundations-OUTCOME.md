# 导航基础三组件结果

- 创建：2026-11-17 03:17（Asia/Shanghai）。执行模型：Codex，基于 GPT-6，完整模型 ID 未提供。
- 交付范围：WORKTREE；基准 `bf6ffceaa179ace6233d895ed704dc68801ddcc8`。本批新增三组件、私有 roving-focus、029–031 例子、必要消费与浏览器验证、包入口及项目文档；提交前快照，内容尚未固定为本批实际提交。
- [计划](PLAN-20261117-001-model-unknown-navigation-foundations.md)。三个功能分别计 Breadcrumb 0.0.31、Tabs 0.0.32、Pagination 0.0.33；实际消费包 0.0.33。当前31组件/139组例子，其余61项与 Markdown adapter 尚未实现，整体目标保持未完成。

## 完成内容与代码依据

| 功能 | 结果与依据 | 独立例子 |
| --- | --- | --- |
| Breadcrumb | nav/ol/Link、末项为当前页文本、可取消原生导航；显式收起中间路径并展开回焦。`packages/core/src/navigation/breadcrumb/Breadcrumb.tsx:13`、`:30`、`:33`、`:42`。 | `examples/basic/029-breadcrumb.tsx:34`，四组：返回上级、宿主视图、长路径、长标题/主题 |
| Tabs | 受控/非受控与焦点分离、双向稳定 ID、手动/自动激活、保留/卸载面板；隐藏面板的焦点恢复。`packages/core/src/navigation/tabs/Tabs.tsx:16`、`:21`、`:44`、`:59`、`:75`。键盘/roving 入口在 `packages/core/src/internal/behavior/use-roving-focus.ts:4`。 | `examples/basic/030-tabs.tsx:36`，四组：报告分区、键盘激活、草稿、纵向主题 |
| Pagination | 安全整数页数与有限窗口、显式页大小意图、越界不自动修正、原生 type=button。`packages/core/src/navigation/pagination/Pagination.tsx:18`、`:35`、`:39`、`:52`、`:68`。 | `examples/basic/031-pagination.tsx:34`，四组：结果翻页、前后页、大小/数据减少、空结果/主题 |

三件都是独立公开 JS/CSS 子路径；Breadcrumb 只依赖 Link，Pagination 只依赖 Button，Tabs 没有视觉组件依赖。新增 L1 没有全局监听或定时器，未引入 Provider、第三方运行时依赖或全库根入口。三个例子互不导入，按公开 API 独立构建在线页和内嵌离线 HTML；布局沿用 Select。

接口取舍见 [Breadcrumb](../design/breadcrumb-20261117-api.md)、[Tabs](../design/tabs-20261117-api.md)、[Pagination](../design/pagination-20261117-api.md)。

## 代码 review 与必要验证

用户在实施中明确界面留待本人后续确认，当前只做代码 review 与基本必要测试。本批已取消全量浏览器回归、截图验收及补跑设备矩阵；未把界面标为定稿。保留已写测试供以后按需使用，不把未执行的用例算作通过。

1. 首轮25项浏览器专项得到21通过、4失败。失败来自两处测试假设：只读标签有 aria-disabled，不能按启用按钮点击；默认保留的隐藏面板输入没有可测量矩形。改为验证只读键盘不改变值，触控只测可见控件；两项代表性复验均通过。另两项 PAD 重复情形没有补跑，不报告“25项全部通过”。
2. 代码 review 发现面板焦点追踪的两个边界：主动失焦至页面空白后应清除追踪，否则后续受控更新可能拉回焦点；嵌套面板应识别其所属外层面板。已修正 `Tabs.tsx:47`、`:52`，在既有隐藏面板用例补上主动失焦断言。最终两项焦点相关复验通过，其他不受影响路径不重复扩跑。
3. 末轮按公开接口、值/焦点来源、动态集合、整数边界、原生表单、SSR ID、依赖/CSS 和资源生命周期复核；本批范围未发现待修复逻辑问题，该轮未再修改实现。界面美观及最终交互设计仍须用户确认。

| 必要检查 | 实际结果与证据 |
| --- | --- |
| 初轮 `pnpm check` | 通过：类型、31组件/132模块/181边、92目录/92API/117设计边、23工具与构建；`.artifacts/navigation-check.log`。焦点修正后另做最终构建和真实消费，没有再跑完整检查集合。 |
| 最终 `pnpm build` | 当前实现 ESM/types/CSS 与导出检查通过；`.artifacts/navigation-build-final.log`。 |
| 最终 `pnpm verify:consumer` | 真实0.0.33包外部离线安装、严格类型正反例、原有SSR及新增32项非法输入/7项语义、导出/依赖隔离/预算/组合去重通过；`.artifacts/navigation-consumer-final.log`、`.artifacts/consumer-result.json`。 |
| 两项测试假设复验 | 2/2通过，4.0秒；`.artifacts/navigation-browser-minimal.log`。包含一个移动端代表场景，不等于完整三端验收。 |
| 最终焦点复验 | 2/2通过，4.0秒；`.artifacts/navigation-focus-final.log`。53999专用测试服务正常结束，未停止4173上的既有预览。 |
| 不执行的扩展检查 | 未跑最终完整浏览器集合、补跑完整设备矩阵、生成截图；新增首页/离线导航用例没有本轮运行结果，按用户要求留待需要时使用。 |

临时测试启动曾先遇4173已占用，再遇忽略目录配置的服务 cwd 不正确；确认4173为本轮期间启动的 `pnpm demo` 预览后，改用53999和显式项目 cwd。两次启动失败均未计为测试通过，也未重启/停止用户服务。

| 完整闭包 JS+CSS gzip，React peer 外置、minify、gzip9 | bytes |
| --- | --- |
| Breadcrumb / 门槛8192 | 2252 |
| Tabs / 门槛8192 | 3145 |
| Pagination / 门槛8192 | 3502 |
| Breadcrumb+Link（唯一实现/CSS） | 2253 |
| Pagination+Button（唯一实现/CSS） | 3507 |
| 31组件组合 | 26084 |
| 实际tgz | 58074 |

## 后续事项与工作区

界面确认跟踪 [TD-20261117-0317-001](../todos/TD-20261117-0317-001-interface-confirmation.md)，状态待实施；当前不用额外确认关卡阻止代码接续。原有三项 TODO 保留，未新增已确认的长期产品缺陷。真实操作系统 IME、Safari/iPad等平台验证不在本批基本检查中，不能凭 Chrome 代表性复验宣称全平台通过。

用户原有 AGENTS.md、GOAL.md、Markdown TODO详情与 memo 不变；TODOS索引只追加本条，交接只追加本轮状态，二者原有未提交修改保留且不随本轮暂存。其他文件只包含本计划范围。计划及结果按项目规则独立中文提交，不推送、不发布；最终 commit ID 由提交完成后回复报告。
