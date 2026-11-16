# Drawer 与 ConfirmDialog API

- 创建：2026-11-17 07:05（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE；基准提交 `955af24f52fa299d640c6b483c23249a295e31db`，0.0.57，54/92 组件。已全文读取 GOAL.md。

高频任务是侧栏详情/编辑、底部操作和破坏性确认。Drawer 继承 Dialog 的 title/description/children/footer、open/defaultOpen/onOpenChange、ref 与部位样式；placement=start/end/bottom，默认 end；width 默认 400，size 为 sm/md/lg/full 时提供渐进尺寸，显式 width 优先。bottomHeight 默认 auto，底部 width 固定占视口，正文与页脚分离，尊重安全区。相比另造模态实现，只改变绘制，不新增焦点/锁状态机。

ConfirmDialog 需要 title/message/confirmLabel/onConfirm，cancelLabel 默认取消，intent=normal/destructive；onCancel(reason) 与 onOpenChange 分别报告取消意图和请求状态。普通确认默认聚焦确认，破坏性确认默认聚焦取消。onConfirm 从不推断关闭，pending 由宿主给出并阻止重复动作与关闭；error 为持续说明，可恢复后重试。继承 Dialog 的尺寸、部位、受控状态、回焦及原生浏览器边界；children/footer/initialFocusRef 由组合组件管理。

状态覆盖默认、等待、错误、取消和成功宿主关闭；默认例子是报告草稿而非真实网络/删除。沿用 tokens、单一主要动作与响应式示例布局；Drawer 与 Dialog 共享主体变量，不复制主题。复核已完成：关闭副作用显式，受控可拒绝，取消不会调用确认，等待不自动结束，正文可滚动而操作区可达。界面继续待用户确认。
