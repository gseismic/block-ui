# PageHeader 接口设计

- 创建：2026-11-17 03:21（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `eb3a887d3d00343f9336cae8fa321ca42670577f`；C043及034例子，尚未固定为提交。

高频任务依次为页面标题和操作、路径定位、标题旁状态、窄屏排布及固定页首。最短 `<PageHeader title="季度报告" actions={<button>编辑报告</button>} />`。title为非空字符串，subtitle为可选字符串；actions/status接受ReactNode，0是有效内容，不自动添加状态播报。headingLevel默认1，显式1–6，与Heading视觉page字号独立。

breadcrumbs为BreadcrumbItem数组，非空才渲染；breadcrumbLabel默认“页面路径”，onNavigate保留原始事件供宿主取消导航。actions为命名普通group，actionsLabel默认“页面操作”；组件不捆绑Button、权限、请求或业务状态。align=start/center/end默认start，separator默认true，sticky默认false；可用--bu-page-header-sticky-offset设吸顶偏移。标题/状态/操作换行，窄屏纵向排列，保留长文本和RTL。

根为header/ref HTMLElement，原生aria-labelledby可覆盖默认标题关联，className/style开放，partStyles/partClassNames涵盖breadcrumbs/heading/subtitle/status/actions。实例变量--bu-page-header-fg/bg/border/gap/padding/sticky-offset在根重置，主题可选。直接依赖Heading和Breadcrumb（后者携带Link CSS），CSS静态闭包交付；传入操作由宿主声明，避免所有业务行为常驻。

已比较业务页头一体化与具名内容组合，选择少量稳定内容接口，不自动创建导航或按钮。复核标题层级、空路径、数值内容、外部操作事件和窄区收缩；用户尚未确认视觉设计，当前只做代码review、构建/真实消费与基本交互验证。
