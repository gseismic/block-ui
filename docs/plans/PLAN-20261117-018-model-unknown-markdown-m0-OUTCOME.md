# 取消 Markdown 专用适配：结果

- 创建：2026-11-17 12:39（Asia/Shanghai）；执行模型：Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE，组件基准 `a280bd95ea6c71c396df0d848bcdcacab5e468a6`。原 M0 不交付；本结果记录按用户最新责任边界完成清理，不能理解为 Markdown 接入完成。
- 关联：[计划018](PLAN-20261117-018-model-unknown-markdown-m0.md)。

## 实际结果

本库保持普通 React 组件 API。撤下本轮未提交的 packages/markdown、reader 例子、专用测试和验证脚本，并恢复根脚本、核心版本、锁文件及服务路由，与 a280bd9 的这些文件逐字节相同；版本保持 v0.0.70，67/92 组件、228 组例子。草案移入本机 .artifacts/canceled-markdown/，不参与构建或提交。

旧 TD-20261115-2154-002 追加“待评估→已取消”事件并移入年度归档；原协议仅保留历史，不再作为组件库待办。README 明确组件注册、模块/CSS 加载、流式和编辑事务由 Markdown 宿主的通用能力处理。GOAL 未修改。

## 验证与偏差

恢复后的 pnpm check（38 工具、类型/架构/设计和构建）以及真实 v0.0.70 tgz 安装、消费类型/SSR、独立闭包和预算均通过。实际 live-markdown 工作区仍干净，HEAD 为 `9ac5e4bc369fbdbf397fe9cccdcd74dd96070260`。日志：.artifacts/canceled-markdown/check.log、consumer.log。

取消前的 M0 仅通过草案构建和纯协议测试，真实集成在宿主快照打包的 workspace 协议解析处失败，未报告集成通过；该方向现已取消，不再继续修复。此任务偏差源于将旧待办扩大为当前主线，用户最新边界已纠正。

原 HANDOFF、Markdown TODO 的既有用户编辑和未跟踪 AGENTS/GOAL/memo/旧 Review 保留，提交仅包含本轮范围。五组件与综合示例的最终 review-fix-loop 继续使用计划019。
