# Breadcrumb 接口设计

- 创建：2026-11-17 03:02（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE，基准 `bf6ffceaa179ace6233d895ed704dc68801ddcc8`；C035 新组件、029 例子及本批次消费验证，尚未固定为提交。

高频场景依次为返回上级、识别当前位置、宿主路由接管、长路径展开、长标题和主题。最短调用为 `<Breadcrumb items={[{key:'home',label:'首页',href:'/'},{key:'report',label:'报告'}]} />`。默认命名为“面包屑”，用 label 或原生 aria-labelledby 区分多个导航。

BreadcrumbItem 使用唯一字符串 key、非空 label、可选 href/target/rel；原生链接由 Link 渲染，onNavigate(key,event) 可取消，保留修饰键、target 和原生行为。没有 href 的中间项为文本；最后项始终是当前页文本并带 aria-current=page，即使数据包含 href 也不制造多余导航。items 为空时保留空导航/列表；不推断当前路由。

默认完整折行。collapseAfter 是至少 3 的整数，超出阈值才显示首项、展开按钮和末尾 collapseAfter-2 项；按钮展开全部中间项，焦点移到第一项新内容（非链接文本可程序聚焦），不自动重新折叠。expandLabel 可替换按钮文案。separator 接受非交互 ReactNode 并隐藏于辅助技术，默认“/”；size=sm/md/lg。实例出口为 style/className/ref（HTMLElement），以及 --bu-breadcrumb-fg/muted/gap；子链接自带颜色和焦点语义。

nav/ol/Link 直接依赖 Link；相比菜单折叠不引入 Popover 状态、定位或全局监听。与完整规格保持一致；无 Provider 或运行时依赖。非法重复 key、空 label、非法阈值抛 TypeError/RangeError；不在组件中校验路由是否存在。已复核原生事件取消、末项、空数组、长文本、展开焦点与 RTL，测试按真实 DOM 验证。

参考：[WAI APG Breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/)。导航命名和当前页语义依据该模式，折叠与样式是本项目接口选择。
