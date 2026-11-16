# TrendIndicator API

- 创建：2026-11-17 05:33（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `91a5ca9250494b36cb32c8d6a7df5b737091170a`；C065，实施于 `packages/core/src/data/trend-indicator/`。

场景为已知上升/下降/持平、只有方向的变化、未知变化、跨市场颜色和紧凑徽标。direction显式为up/down/flat/unknown，ratio可选且为有符号比例：up≥0、down≤0、flat只允许0；矛盾或非有限值抛错。unknown不接受ratio，显示“变化未知”和占位。label可补比较依据，不以颜色推断数据。

showArrow/showSign=true、precision=2（0–20）、variant=inline/badge；locale默认固定zh-CN，可显式覆盖。百分比由Intl按比例展示，不乘浮点数再人工凑字符串。方向文字始终可读，箭头只作装饰；隐藏箭头/符号后仍保留意义。

colorConvention=inherit/red-up/green-up，沿用独立market-up/down/flat tokens，与success/danger分开；区域data-bu-market-colors可覆盖，组件实例变量最高。ref与原生属性属于span。无视觉组件依赖、行情计算或监听，已复核符号、未知、颜色切换与RTL，界面待用户确认。
