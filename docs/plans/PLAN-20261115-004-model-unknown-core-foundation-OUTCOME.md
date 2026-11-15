# 核心工程底层阶段结果

- 创建时间：2026-11-15 21:26（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，具体模型 ID 未知。
- 范围：`WORKTREE`；基准 `c31d5b633df4c78b30ecc5156990a2f170a12b50`；新增根工程、packages/core、scripts、tests/tooling、README、锁文件及计划记录，更新交接/索引。用户 AGENTS.md/GOAL.md 未修改未暂存。
- 对应[计划](PLAN-20261115-004-model-unknown-core-foundation.md)，状态已完成，待阶段提交，未推送。

## 交付

pnpm workspace、ESM/types/CSS 构建、可选作用域主题，L0 视觉词汇和类名工具。组件将通过 component.meta.json 关联静态身份、层级和真实依赖；检查器解析 TS/TSX import/export/动态字面量 import/类型 import 以及 CSS @import，拒绝向上、环、未声明组件依赖、未知外部依赖和跨组件私有入口。产物不会携带元数据或全库 registry。

## 验证

`pnpm install`、`pnpm check`、`git diff --check` 通过。check 含严格类型、架构扫描、4 项工具测试、清洁构建和导出路径存在性。当前 0 个组件、3 个模块、0 条边，不能据此宣称组件已完成。工具测试包括真实临时源码里的类型引用和无引号 CSS url，确认可检出向上依赖。

固定开发依赖：React/ReactDOM 19.3.1、TypeScript 5.9.3、React 类型 19.3.0、esbuild 0.28.2、Playwright 1.65.1。React 为库的唯一 peer；其他只为开发依赖。当前 Node 24.14.1/pnpm 12.3.4。

## 调整与剩余工作

初次安装使用已过时的 onlyBuiltDependencies 被 pnpm 12 忽略，改为 allowBuilds.esbuild 后安装通过。[pnpm 官方构建设置](https://github.com/pnpm/pnpm.io/blob/main/docs/settings/build.md)。本机检查 TypeScript 7 包入口只提供版本和 unstable API，故编译/源码分析统一使用稳定 5.9.3，不引入第二个编译器。

下一阶段实现 Button，然后 Input 与最终消费样板。组件浏览器行为、真实 pack 安装、SSR/hydration、体积尚未验证；均由后续阶段落实。当前未发现需要长期保留的已知代码缺陷。
