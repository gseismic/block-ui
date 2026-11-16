# Accordion 接口设计

- 创建：2026-11-17 03:21（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `eb3a887d3d00343f9336cae8fa321ca42670577f`；C041及033例子，尚未固定为提交。

覆盖逐段阅读、分组编辑、受控展开和草稿挂载。最短 `<Accordion items={[{key:'summary',title:'摘要'}]} renderContent={key => <p>{key}</p>} />`。items为唯一字符串key、非空title及可选disabled；renderContent返回ReactNode，不联网。expandedKeys/defaultExpandedKeys互斥，默认空数组；mode=single/multiple，默认single且最多一个展开key。允许全部关闭，缺失key保持惰性；模式和受控来源在生命周期内固定。受控交互须onExpandedChange，静态展示可readOnly/disabled；回调只发意图，拒绝时显示不改变。

原生h1–h6标题仅包button，headingLevel默认3；Enter/Space切换，全部启用标题参与正常Tab顺序。关联面板有稳定ID/aria-labelledby，region默认true，多段同时展开可显式region=false避免过多地标。mountPolicy默认keepMounted，hidden保留内部状态；unmount只卸载内容，面板外壳保留aria-controls目标。程序折叠含焦点内容时回到标题；标题被禁用则选可见可用标题或根容器。嵌套实例按owner识别，主动失焦后不抢焦点。

variant=divided/cards，iconPlacement=end/start，密度继承区域token；style/className/ref指向div，partStyles/partClassNames开放heading/trigger/panel，实例变量--bu-accordion-fg/border/gap/radius/padding在根重置。长标题换行，触屏44px；没有视觉组件、全局监听、动画测量或Provider依赖。非法key/双状态源/非法层级/单开多key运行时拒绝，固定模式误用不静默裁剪。已复核状态、焦点、挂载和SSR关联，界面待用户确认，仅基本必要验证。

参考：[WAI APG Accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/)。采用原生标题/按钮及可选区域，保留标准浏览器键盘行为；不把可选方向键做为默认依赖。
