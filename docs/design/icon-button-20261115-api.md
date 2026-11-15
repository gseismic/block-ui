# IconButton：图形动作与原生名称

- 创建时间：2026-11-15 23:53（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，完整模型 ID 未提供。
- 版本：WORKTREE，基准 `e19ac5247643cc43dd20bdefebb93cafb356e600`；实现主设计 C002 与 7.12。

## 场景与公开接口

| 常见任务（定性排序） | 接口 |
| --- | --- |
| 收藏、关闭、刷新等紧凑操作 | `<IconButton aria-label="收藏" icon={star} onClick={save} />` |
| 切换状态 | 原生 aria-pressed 与宿主 state，组件不猜业务状态 |
| 比较行动层级 | 默认 ghost/neutral，variant/tone 沿用 Button |
| 调整形状/尺寸 | shape=square/circle，size=sm/md/lg，默认主题尺寸 |
| 等待任务完成或禁止操作 | disabled/loading 由 Button 处理，名称与尺寸保留 |
| 表单、快捷键及焦点接入 | 原生 type/form/事件/ref；默认 type=button |
| 区域主题或单实例例外 | ButtonStyle 加 --bu-icon-button-size；显式 style 覆盖形状默认 |

React API 使用必需 aria-label:string、icon:ReactNode，不新增 label。作者声明协议中的 label 由将来的 adapter 映射；核心不接受 envelope。省略 children、fullWidth、iconPosition、loadingLabel，其余兼容 Button 的有限视觉参数和原生属性。原生 aria-labelledby 若显式提供，仍遵循浏览器的名称优先级；调用者提供非空可理解名称。

根仍为 Button 的原生 button，ref 为 HTMLButtonElement。SVG/图形放入 Button 已有的装饰 icon 包装，不通过 SVG title 猜名称，不生成不可见文本占位。busy 使用 Button 现有图形，名称始终由 aria-label 提供；不自动显示 Tooltip。

形状 circle 通过公开 --bu-button-radius 默认值保持 hover/active/disabled 圆形；不耦合 Button 私有 CSS 变量。用户显式半径/状态变量继续优先。自有 --bu-icon-button-size 在根重置，尺寸跟随主题高度或显式 size，设定等宽高；粗指针下最小 44px，局部尺寸可更大。只导入 IconButton CSS 就包含 Button CSS，依赖元数据明确 Button。

## 取舍与复核

| 备选 | 结论 |
| --- | --- |
| 新增 label prop 再映射 aria-label | 不采用，主设计 7.12 已确定传统原生名称接口，避免两种重复写法 |
| 复制按钮或引入图标/Tooltip 库 | 不采用，原生语义由 Button 复用，图形/说明由宿主按需导入 |
| 只在普通状态改 border-radius | 不采用，hover/disabled 仍会由 Button 规则改变；用公开变量贯穿状态 |
| 依靠内容宽度推算方形 | 不采用，空文本/不同图形尺寸不稳定；尺寸固定且允许公开变量调整 |

实施前复核：常用调用只需名称与图形，复杂原生属性可逐步加入；没有业务副作用、状态副本或额外运行时。示例沿用代码/UI 分组及现有视觉 tokens，以收藏开关为首个真实任务，再比较形状外观、尺寸、状态、主题/实例覆盖，不增加新页面框架。
