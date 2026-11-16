# Statistic API

- 创建：2026-11-17 05:33（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `91a5ca9250494b36cb32c8d6a7df5b737091170a`；C062，实施于 `packages/core/src/data/statistic/`。

场景为普通关键指标、精确金额/计数、缺失数据、较上期变化和宿主加载确认。label/value/locale必填，unit可选；复用NumberText的值契约。size=sm/md/lg默认md、align=start/center/end默认start、precision可指定0–20位、valueTone=default/primary/muted。可选notation/grouping/accessibleText，渐进支持摘要。

deltaRatio不传则没有变化行，null明确表示未知，否则按正负/零产生方向；deltaLabel默认“变化”、showDelta=true。colorConvention只改变TrendIndicator的市场色，不改变符号或数值。loading由宿主控制，显示loadingText（默认“载入中”）并隐藏未确认数值及变化，根区域aria-busy，不自行请求、计数动画或计算业务指标。

组合NumberText与TrendIndicator，原生div分组并有可见标签；prefix/suffix为可选ReactNode，显示在数值两侧，loading时一起隐藏。ref/className/style属于根，partClassNames/partStyles包含label/value/delta。CSS只负责三种字号与逻辑对齐，不包固定大卡片。相比独立重写格式/涨跌逻辑，该方案保留实际依赖闭包并减少重复。已复核0/null/异常、loading恢复和不带delta短路径；界面待用户确认。
