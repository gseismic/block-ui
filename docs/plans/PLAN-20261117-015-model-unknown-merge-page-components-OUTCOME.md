# 合并通用场景组件到 main：结果

- 创建：2026-11-17 09:17（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE，第一父提交 `20120d1d66e6c4a9b643d011f5b9249a049d056f`，待合入 `79d3fce2ae6abc73e2e0a417410f2c08d8fca55b`；[计划015](PLAN-20261117-015-model-unknown-merge-page-components.md)。本节是 merge commit 前的代码集成验证快照，main 引用更新与用户改动恢复在提交后执行并追加结果。

## 已完成的代码集成与验证

- main 的选择重置、模态/指针协调、上传禁用、compact 精度和 PriceText 样式修复完整保留；四组件及 FilterBar 两条评审修复完整合入。逐字节核对 main 的 10 个实现/测试文件及 incoming 的 30 个实现/测试文件，均与对应父分支一致，没有改写已提交源码或丢弃一方修复。
- 唯一冲突为 `docs/plans/INDEX.md` 的尾部追加记录，已保留双方全部四行并按时间排列；无源码冲突。实际包版本保持 **v0.0.65、62/92 组件、217 组例子**。
- `pnpm check` 通过：严格类型、62 组件/270 模块/479 依赖、92 目录/92 API 映射/117 设计边、**33 项工具**及构建。
- `pnpm verify:consumer` 通过：实际 v0.0.65 tgz 安装、严格消费类型/SSR、独立导出、依赖隔离、React 外置、组件/CSS 去重和预算；合并后完整组合 gzip **56,891 bytes**，tgz **124,133 bytes**。
- 双方 9 个相关 spec **69/69 通过（1.2 分钟）**：`filter-bar-review`、`page-compositions`、`review-boundaries`、`choice-and-menu`、`overlay-foundations`、`overlay-review`、`modal-compositions`、`file-upload`、`numeric-display`。覆盖新组件/综合流程、移动/PAD 触屏和离线、异步焦点，以及 main 的选择重置、嵌套窗口、遮罩、上传与精确数值边界。
- 测试使用独立 53999 端口；原 4173 服务保留。没有执行旧全库、完整跨浏览器/真实设备矩阵或发布。

## 用户改动保护

main 开始时暂存区为空，未提交文件为 `docs/HANDOFF.md`、`docs/TODOS.md` 和 Markdown TODO；另有未跟踪 AGENTS.md、GOAL.md、memo 和旧 Review，共备份 7 个文件及其 SHA-256。两份与合并相交的文档已通过三方恢复预检查；其余文件不需要暂存或修改。保护清单、原始内容、补丁与恢复期望值保存于本机 `.artifacts/merge-main-20261117/preserved-main/` 和同目录 `expected/`，不纳入提交。

本次验证日志为 `.artifacts/merge-main-20261117/{check,consumer,browser}.log`。下一步按计划在核对 main HEAD/文件指纹后，以路径限定的临时 stash 保护两份文档，fast-forward 到 merge commit 并恢复原修改；不会强制重置或夹带用户内容，实际完成事件在下方追加。

## 2026-11-17 09:20：main 更新与用户改动恢复完成

- main 已 fast-forward 到双父合并提交 `8a814b09b83740fa7dc2e42cfd24e48cb0315c6e`，两个父提交与计划一致，四组件及双方评审修复均在 main。
- 恢复并逐文件核对全部 7 个原有用户文件：HANDOFF/TODOS 的结果与预先计算的三方叠加字节一致，其余 Markdown TODO/未跟踪文件 SHA-256 未变；暂存区为空，原修改继续保持未提交。仅本次创建的保护 stash 已在验证成功后移除，备份保留。
- main 引用更新未修改任何已验收实现/测试，无需重复运行相同浏览器回归。最终文件保护证据为本机 `.artifacts/merge-main-20261117/promotion-result.json`。本计划全部完成；该完成事件单独文档提交后同样 fast-forward 到 main，不推送或发布。
