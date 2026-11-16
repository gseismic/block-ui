# ErrorState 接口设计

- 创建：2026-11-17 03:45（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `b0db1d1b2ed6a85087a95c7e03805681a2c6217d`，C054及040例子，尚未固定为提交。

两项任务为可恢复加载失败与不可重试的持续错误。最短 `<ErrorState title="无法读取报告" message="请稍后再试" onRetry={retry} />`。title/message必须非空字符串，不把Error对象或堆栈自动字符串化。referenceId可选非空业务追踪号，details为宿主明确提供的ReactNode，不自动包含诊断堆栈。

仅onRetry存在时显示Button，retryLabel默认“重试”；retrying由宿主明确控制，等待时原生按钮禁用且显示“正在重试”，组件不等待Promise、不发请求、不自动判成功。headingLevel默认3，size默认md，align默认center，variant=panel/inline默认panel。根section/ref由标题命名，retrying映射busy，不自动紧急播报。

style/className及--bu-error-state-fg/bg/border/gap开放，title/message/details/reference/action支持部位样式。仅依赖Button；长消息和编号换行，主题可选。已复核禁用期间重复意图、无重试入口和0值details；两个例子由宿主确认结果。界面待用户确认，只做基本必要测试。
