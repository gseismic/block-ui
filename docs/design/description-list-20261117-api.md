# DescriptionList API 与使用边界

- 创建：2026-11-17 04:45（Asia/Shanghai）；模型：Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `3107c519e24c0700c0425fedf871abd23626e3d1`；C057/0.0.45，实施文件为 `packages/core/src/data/description-list/`、042独立例子及必要消费接入。

面向详情页开发者，按频次先满足报告详情、零值与缺失值、业务值解释，其次是多列、长标识和区域主题。items包含唯一字符串key、非空字符串label、ReactNode值；原生dl下每项以div组织dt/dd。value为0保留0，只有null/undefined使用emptyText（默认“—”）；renderValue(item,index)优先，其返回null不再被占位覆盖。内容可含实际链接，不把复杂值转换为字符串。

columns默认1，可使用base/sm/md/lg响应式列数，沿用Grid同一断点及逐级回退；非法数值忽略并回到有效默认。labelPlacement=start/top，labelWidth默认120px且须为正有限数；start布局的标签宽度限制为单项40%，移动窄屏标签在上，完整长值允许换行。bordered默认false；partClassNames/partStyles包含item/label/value，className/style与ref属于dl。CSS不依赖Grid。

选择原生定义列表而非table，因为标签和值各自成组、无需横向列对齐；多列只改变视觉排布。内部复用纯key检查及响应式编码，无窗口监听、Provider、排序或数据请求。非数组、重复key/空label、非法位置或labelWidth同步抛错；不改变数据。ref为HTMLDListElement，原生属性保持可用。

已复核零/缺失/显式renderer、窄项与RTL、嵌套实例和CSS局部变量重置。独立JS/CSS入口，界面仍待用户确认；不以本轮基本验证宣称所有辅助技术已认证。
