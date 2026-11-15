# 离线 HTML 使用例子交付结果

- 创建时间：2026-11-15 22:06（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，具体模型 ID 未知。
- 范围：`WORKTREE`；基准 `d3efc08f69b233bec4e5c9c4137f11c9b42344e8`；修改示例生成脚本/命令/忽略规则/说明，新增离线浏览器测试和计划记录，组件实现不变。
- 对应[计划](PLAN-20261115-008-model-unknown-offline-examples.md)，已完成，待本阶段独立提交，未推送。

## 交付内容

当前工作区提供 examples/html/index.html、button.html、input.html。两个例子分别由已有独立 TSX 源生成 IIFE + 内嵌 CSS，双击即可运行，无需本地服务器或 CDN。生成实现见 `scripts/verify-consumer.mjs:50`；文件夹按构建产物忽略，源码与脚本纳入版本管理，避免维护两套 UI。

新检出或更新源码后执行 `pnpm install`、`pnpm examples:build` 即可重建。`pnpm demo` 继续提供本地服务地址 /button、/input。源例子头部、README、示例索引、CONTRIBUTING 和 HANDOFF 已说明两种方式、前提、输出路径和验证边界。

## 验证结果

`pnpm examples:build` 通过：本库构建、真实 tgz 外部安装、消费类型、SSR、示例 bundle 与体积检查；Button/Input 闭包仍为 1,711/1,103 bytes，组件代码未改。

`pnpm test:browser` 共 **10 项通过**，原 8 项组件/服务模式测试无回归，新增两项离线测试在 `tests/browser/offline-examples.spec.ts:5`：通过 file:// 打开索引与对应文件，在 offline context 下实际点击按钮、填写并提交表单，确认可见结果正确、页面错误为空、HTTP(S) 请求为空。

HTML 各包含 React 运行时，因此文件约 225/229 KiB，是完整可独立运行页面，不是单组件增量预算。没有新增库 runtime 依赖，也没有向公开包塞入示例产物。当前浏览器环境仍为系统 Chrome 150 / Playwright 1.65.1，其他环境不作额外保证。

`pnpm check:design`、新增说明本地链接和 `git diff --check` 通过；用户 AGENTS.md/GOAL.md SHA256 保持初始值。最终生成文件存在，未进入暂存。所有本轮要求均已交付，后续 Card/SearchField 和 Markdown 集成仍按 TODO 待评估。
