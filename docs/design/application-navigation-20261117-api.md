# 应用布局与移动导航 API 和界面结构

- 创建：2026-11-17 11:40（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE，基准 `1264ed815320a4e591d182b2fca5825266c1be9c`；对应计划 `docs/plans/PLAN-20261117-016-model-unknown-application-navigation.md`。

## 场景与接口

面向业务开发者，优先支持进入工作台、导航到报告、查看和操作报告；进阶为宿主控制导航、插槽移动导航与确认后关闭。无后端或路由绑定。

- AppShell：children 为 main；header/navigation/footer 为 ReactNode，title 为可选标题。默认移动折叠，768px 起显示侧栏；navigationOpen/defaultNavigationOpen/onNavigationChange 与现有受控约定一致，受控不能并给默认值。mobileNavigation="slot" 时必须提供 mobileNavigationContent。原生根属性/ref 透传；navigationWidth/headerHeight/contentMaxWidth 是布局尺寸，mainId 可用于稳定跳转。跳转链接聚焦真正 main。折叠或跨断点时只修复本实例隐藏区域中的焦点，不抢其他区域焦点。
- BottomNav：items 为唯一字符串 key、非空 label、href、可选 badge/target/rel；currentKey 明确当前页。label 命名 nav，renderIcon 提供装饰性图形，标签始终可见；onNavigate(key,event) 保留 preventDefault。position=fixed/sticky，safeArea=true；原生 nav 属性/ref 和实例变量可覆盖。宿主负责预留组件高度；项目例子使用 CSS 布局留白。超多项目允许横向滚动，不压缩命中区。
- ActionSheet：actions 为 key/label、可选 disabled/tone/description；onAction(key,event) 只报告意图，默认请求关闭，event.preventDefault() 可保留面板。open/defaultOpen/onOpenChange 沿用既有协议，原因包含 action/cancel 和 Dialog 原因；宿主可拒绝关闭。title 默认“操作”，cancelLabel 默认“取消”；明确复用 Drawer/Button，初始焦点为取消操作。原生 dialog 属性/ref 及 Drawer 展示属性渐进开放；不执行请求或将返回 Promise 误当成功。

## 界面结构与状态

[假设] 沿用现有浅色 tokens 和中等内容密度：顶部标题/当前任务，侧边普通导航，main 中列表与详情为主体，更多操作为次级按钮。PC/PAD 宽屏侧栏与内容并排；窄屏先显示内容，导航可折叠或由独立移动插槽替代，底部导航保留安全区。

结构：header → navigation + main → footer/mobile slot。单组件页沿用现有代码/UI 分组；综合页一屏主行动为“查看报告”，更多动作放 ActionSheet。源代码在预览之外。

状态：无导航不显示开关；空 actions 仍可取消；禁用项不可触发；长标签换行；关闭后回原触发器；宿主拒绝关闭维持模态。内容的 loading/error/empty 由既有区块或宿主插槽表达。最终视觉仍沿用现有界面确认 TODO，不增加实施审批关卡。

## 方案比较与复核

采用普通 landmark/CSS 布局 + 显式插槽；与内置 router/NavList/Drawer 相比，依赖更小且宿主可以选择导航形态。ActionSheet 采用 Drawer 的同一套模态生命周期，避免重复焦点锁和关闭协调。BottomNav 使用真实链接，保留浏览器导航语义。

已复核公共与内部边界：AppShell 不产生路由副作用；BottomNav 不替业务设置 currentKey；ActionSheet 不执行业务或假定异步成功。默认路径简短，复杂插槽、受控状态和实例样式可渐进提供。
