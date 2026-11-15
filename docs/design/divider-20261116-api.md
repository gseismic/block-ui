# Divider：内容分隔与明确方向

- 创建时间：2026-11-16 03:34（Asia/Shanghai）；模型：Codex，基于GPT-6，完整模型ID未提供。
- 来源：WORKTREE，基准完整提交 `88f8a67f74ceee75e81da2b2658984d9c4c7b8c5`；关联 `docs/plans/PLAN-20261116-008-model-unknown-divider.md`。

| 场景（定性高频优先） | 接口取舍 |
| --- | --- |
| 正文段落之间 | 默认hr，无额外参数 |
| 标记新的分组 | label ReactNode，自动命名，保留0 |
| 行内操作分隔 | orientation=vertical，父flex行拉伸 |
| 只需装饰的线 | aria-hidden，保留视觉而不暴露separator |
| RTL与文字位置 | labelPosition=start/center/end，逻辑方向 |
| 主题与局部例外 | tone=muted/default、inset、标准className/style与color/label-color/thickness变量 |

公开DividerProps基于HTMLAttributes<HTMLElement>，保留原生ARIA/事件/ref；禁止children、role、tabIndex、aria-orientation和原始HTML入口，避免把静态分隔线变成可拖控件。label为空字符串/空白/布尔/null/undefined时省略，0保留。使用hr（水平无字）或div role=separator（其他），div显式aria-orientation；带字通过useId和aria-labelledby命名，用户提供aria-label/aria-labelledby优先。label只放非交互内容；Separator后代语义与静态角色依据[WAI-ARIA 1.2 separator](https://www.w3.org/TR/wai-aria-1.2/#separator)。

inset默认0，只接收非负有限px；水平影响左右、垂直影响上下。垂直随父行拉伸或由style.height指定；不设固定魔法高度。tone默认muted，label默认--bu-muted，线默认--bu-border；default使用--bu-text。实例变量--bu-divider-color、--bu-divider-label-color、--bu-divider-thickness在根重置。标准style最后合并。

已比较全div、全hr和按内容选原生根：保留默认hr语义并使带字合法，ref统一HTMLElement，复杂语义由明确orientation控制。无状态/全局监听/依赖；定稿前复核六场景、SSR命名稳定、长文本/RTL、inset和样式优先级、非交互Tab与主题，完整gzip预算3KiB。
