# Spinner 接口设计

- 创建：2026-11-17 03:45（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `b0db1d1b2ed6a85087a95c7e03805681a2c6217d`，C044及035例子，尚未固定为提交。

常用任务为说明正在加载、已有父级播报时提供装饰忙碌符号。最短 `<Spinner label="正在读取报告" />`；命名模式role=status，showLabel默认false但保留辅助文本。`<Spinner decorative />`隐藏于辅助技术，不接受label/showLabel，避免双重状态出口。根span/ref、className/style和普通原生属性保留，语义role/aria-hidden由组件维护。

size默认16，有限正数px；tone使用既有五色词汇。实例变量--bu-spinner-color/size在根重置，可用style覆盖；CSS本地环形符号，不拉入图标或动画库。遵循prefers-reduced-motion，静态仍保留忙碌图形和文字；不启动定时器、请求或自动结束。非法尺寸/空名称/装饰冲突拒绝。两个例子分别是加载确认和父级统一播报，界面待用户确认，仅基本必要验证。
