# Skeleton 接口设计

- 创建：2026-11-17 03:45（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `b0db1d1b2ed6a85087a95c7e03805681a2c6217d`，C045及036例子，尚未固定为提交。

任务为正文占位和成员/封面结构占位；最短 `<Skeleton lines={3} />`。始终aria-hidden，不承担状态播报或焦点，父区域负责aria-busy。shape=text/rect/circle，默认text；lines为1至100的整数，只适用于text。每行宽度确定、多行时末行65%，不随机生成SSR内容。

width/height接受非负有限数字px或非空CSS长度；text的height表示每行高（默认1em），rect默认100%×120px。circle选择width或height为直径，若两者都给须为相同表达式，默认40px；用aspect-ratio与auto高度保持圆形，height单独传入也作为直径。不能以不同宽高默默画椭圆。animated默认true，系统减少动效时停止；不监听窗口或测量DOM。

根span/ref、style/className及--bu-skeleton-bg/radius/gap可覆盖，实例变量重置，普通CSS最终优先。形状、行数和尺寸非法时拒绝。两个独立例子展示正文载入和成员占位，沿用既有布局；设计待用户确认，不做截图/设备矩阵。
