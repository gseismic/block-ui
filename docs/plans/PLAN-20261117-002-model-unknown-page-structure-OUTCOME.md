# 页面结构三组件结果

- 创建：2026-11-17 03:36（Asia/Shanghai）；执行模型：Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `eb3a887d3d00343f9336cae8fa321ca42670577f`；本批新增NavList、Accordion、PageHeader、私有key/折叠焦点能力、032–034例子与必要集成。提交前快照，实际提交由提交后回复报告。
- [计划](PLAN-20261117-002-model-unknown-page-structure.md)。分别计v0.0.34/0.0.35/0.0.36，实际安装包0.0.36；当前34组件/151组例子，剩余58项与Markdown adapter未实现，总目标未完成。

## 实现与review

- NavList的树校验、普通链接/独立按钮和单一展开来源见 `packages/core/src/navigation/nav-list/NavList.tsx:8`、`:37`、`:45`、`:47`；独立例子 `examples/basic/032-nav-list.tsx:34`。
- Accordion的状态、原生标题/按钮及挂载策略见 `packages/core/src/navigation/accordion/Accordion.tsx:25`、`:34`、`:43`、`:47`；独立例子 `examples/basic/033-accordion.tsx:36`。
- PageHeader的标题/路径/状态/宿主动作见 `packages/core/src/navigation/page-header/PageHeader.tsx:17`、`:19`、`:23`、`:26`；独立例子 `examples/basic/034-page-header.tsx:34`。
- 三份接口取舍见 [NavList](../design/nav-list-20261117-api.md)、[Accordion](../design/accordion-20261117-api.md)、[PageHeader](../design/page-header-20261117-api.md)。NavList只依赖Link，Accordion无视觉依赖，PageHeader只依赖Heading/Breadcrumb；无新增Provider、全局监听、定时器或运行时依赖。

实施中review先修正了卸载内容后的焦点追踪：在焦点事件中保存本实例面板链，避免内容卸载后无法追溯父面板；外层隐藏时选最外层面板，嵌套实例按owner区分。实现见 `packages/core/src/internal/behavior/use-collapsed-focus.ts:4`、`:15`、`:29`。纯key校验也拒绝稀疏数组。样式自查修正PageHeader默认对齐受外部继承影响及后代选择器影响嵌套实例的问题，并使NavList局部前景变量实际作用于链接；仅重新构建/消费最终CSS，没有扩大浏览器范围。

末轮review覆盖接口与类型、树/展开状态、动态缺失key、单开约束、隐藏/卸载/嵌套焦点、原生语义、依赖与资源生命周期；本批范围内未发现待修复逻辑问题，该轮未再修改实现。界面尚未由用户确认，不将代码交付描述为设计定稿。

## 必要验证与边界

| 检查 | 结果 |
| --- | --- |
| 最终 `pnpm build` | ESM/types/CSS、源码依赖与导出核验通过；`.artifacts/structure-build-final.log`。 |
| 最终 `pnpm verify:consumer` | 真实0.0.36 tgz外部离线安装、严格类型正反例、原有SSR及本批8项非法输入/ID/关联/状态检查、导出/隔离/闭包预算及组合CSS去重通过；`.artifacts/structure-consumer-final.log`、`.artifacts/consumer-result.json`。 |
| 三项基本浏览器用例 | **3/3通过，5.3秒**。直接运行三件公开例子，并检查真实导航/取消、折叠回焦、单开和受控拒绝、嵌套内容卸载回焦、宿主动作和一个390px窄屏检查；`.artifacts/structure-browser-minimal.log`。 |
| 文档与工作区 | 文档链接/目录元数据、diff及保护文件在提交前核对；结果见交接。未运行全量回归、完整三端矩阵、截图或额外工具测试。 |

闭包JS+CSS gzip（React peer外置/minify/gzip9）：NavList3313、Accordion2692、PageHeader3514 bytes，各低于8192门槛；34件组合29403，实际tgz64541 bytes。指标来自最终消费包，不能替代用户的设计确认。

原有全量/离线/首页测试只补齐新增组件登记，本轮没有运行其完整集合；浏览器为既有Chrome环境，代表性窄屏不等于三端或读屏器认证。遵从最新用户约束，后续继续按review和基本必要测试推进，不默认扩大验证。界面确认沿用TD-20261117-0317-001；无新增需长期跟踪的已确认缺陷。

五项用户原有内容不改；交接只追加本批信息，提交仅暂存本轮追加，原交接修改保留。53999测试服务已由工具关闭，4173用户预览未停止/重启；旧进程可能尚未加载新路由，离线HTML已从同源TSX构建。按计划独立中文提交，不推送/发布。
