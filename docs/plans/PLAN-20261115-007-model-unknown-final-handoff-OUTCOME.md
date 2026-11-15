# 扩展指南与零背景交接整理结果

- 创建时间：2026-11-15 22:00（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，具体模型 ID 未知。
- 范围：`WORKTREE`；代码基准 `106580f3111d0c891d79183a60e4bc8ec5fb833d`，仅修改本阶段文档；原用户 AGENTS.md/GOAL.md SHA256 与任务开始相同，未暂存。
- 对应[计划](PLAN-20261115-007-model-unknown-final-handoff.md)，状态已完成，待独立提交；用户刚追加离线 HTML 示例，下阶段继续实现。

## 完成内容

- 保留完整 92 项目录与 92 API 映射，更新主设计/依赖设计/协议/计划 001 的实际实现状态，清除现行正文“无源码、未验证体积”等过时说法，历史验证记录保留。
- 完善 README、CONTRIBUTING 和 examples/basic/README，按 library-examples-zh 提供两件互不依赖的真实使用例子、前提/命令/预期、独立接入步骤及扩展方法；代码已在阶段 006 验证。
- 重写 HANDOFF 到实际交付状态，包含零背景需求、确定决策、阅读顺序、准确源码依据、命令/体积/环境、已有提交和下一步范围。
- 按规范登记 TD-20261115-2154-001（Card/SearchField）、TD-20261115-2154-002（Markdown 真实集成），均待评估；无已确认遗留缺陷，不生成空 KNOWN-ISSUES。

## 验证与边界

`pnpm check:design` 通过：92 目录、92 映射、117 边、7 个文档 JSON、两件元数据一致，docs/README 链接与格式通过。额外检查 CONTRIBUTING 和示例索引本地链接通过；`git diff --check` 通过，源码行号已读取核对。

本阶段没有修改产品代码，不重复已经通过的全套浏览器测试；最近代码验收证据仍为阶段 006 的 pnpm verify。本文档不能作为未实现 Markdown runtime 或其他 90 项组件的完成证据。

用户在整理末尾要求 HTML 直接打开或 pnpm 运行。pnpm demo 已可用；为完成追加要求，下一阶段从相同 TSX 生成内嵌脚本/样式的离线单文件 HTML，并用 file:// 交互验证，另行提交。
