# 高优组件：Drawer 与 ConfirmDialog

- 创建：2026-11-17 07:05（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE；基准提交 `955af24f52fa299d640c6b483c23249a295e31db`，0.0.57，54/92 组件。已全文读取 GOAL.md。

## 范围与约束

实现 C052 Drawer、C055 ConfirmDialog，依次计 0.0.58–0.0.59，055–056 独立例子。Drawer 只依赖 Dialog；ConfirmDialog 依赖 Dialog/Button，不重复实现模态栈。保持原有界面待确认/基本必要检查、保护用户编辑、不推送的约束。不开发手势系统、全局确认单例或业务删除。

## 步骤与自查

1. API 设计先明确 placement/尺寸、安全区及 destructive/pending/error。
2. Drawer 复用 Dialog 完整状态和焦点契约，仅改变面板布局；ConfirmDialog 默认破坏性确认焦点在取消，onConfirm 仅发意图，宿主确认成功后关闭。
3. 各两组独立例子，类型/SSR 与两个基本浏览器用例验证取消、确认、宿主错误/等待、回焦、方向和清理。
4. review 后构建并真实安装消费，保存结果和交接，独立提交。

已复核：不能根据 Promise 自动关闭；pending 不允许重复确认或取消；错误保留且可重试；底部面板正文局部滚动、页脚安全区；卸载必须释放既有滚动锁。

## 验证与完成标准

类型、架构/设计、构建、真实 tgz 类型/SSR/隔离/预算；每件实际运行独立例子。各闭包 gzip ≤8192bytes。无全量、截图或设备矩阵。风险为原生 top layer 的浏览器差异，沿用上批边界；回滚只撤本批文件/入口和版本，不影响已交付基础层或用户编辑。
