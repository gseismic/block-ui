# 阶段一：样板工程与核心底层

- 创建时间：2026-11-15 21:20（Asia/Shanghai）。
- 模型：Codex，环境说明基于 GPT-6；具体模型 ID 未知。
- 范围：`WORKTREE`，基准 `c31d5b633df4c78b30ecc5156990a2f170a12b50`；开始时只有用户 `AGENTS.md`、`GOAL.md` 未跟踪，不修改或暂存它们。
- 来源：用户授权实现一两个常用组件、核心底层和可模仿结构，并按阶段多次提交。
- 状态：已完成（2026-11-15 21:26）；[阶段结果](PLAN-20261115-004-model-unknown-core-foundation-OUTCOME.md)。

## 目标、范围与约束

建立 pnpm workspace、可打包的 core 包、必要共享类型/类名工具、可选主题 CSS、构建/类型/架构检查基础。当前阶段不实现 Button/Input，不创建高层或 Markdown runtime。后续两阶段分别交付 Button、Input 及真实消费验证。

源码按功能域；L0 只放纯类型和工具，不预建无消费者的状态 hook。首版普通 React 19 为实际验证范围，不宣称 React 18/RSC/旧浏览器兼容。Node 开发环境为本机 24.14.1，pnpm 12.3.4；依赖版本由安装后的 lockfile 固定。包以 TypeScript NodeNext 输出保留模块边界的 ESM/types，CSS 原样复制，React 不打入库。脚本和测试工具仅 devDependencies。

拟涉及：根 package.json/pnpm-workspace.yaml/锁文件/tsconfig/.gitignore；packages/core/package.json/tsconfig/src/internal 与 theme；scripts 的构建、目录和依赖校验；必要工具验证和 README 初稿。

## 步骤

1. 固定包入口、ESM 与编译配置；安装必要开发依赖。
2. 建立纯共享类型、类名拼接、可选主题及作用域约定。
3. 建立组件元数据扫描与实际 TypeScript/CSS 依赖图检查，不依赖全量运行时 registry。
4. 类型检查、构建、theme 导出存在性和架构检查；以人为构造的错误图验证检查器能拒绝向上/环/未声明同层依赖。
5. 写阶段结果、更新索引并单独提交。

## 完成标准与风险

全部导出指向真实产物；JS 无全局注册/DOM 副作用，CSS 正确声明 sideEffects；基础工具类型能供随后两个组件使用。当前无组件，检查不能冒充 Button 或体积验收。

风险是构建工具过度复杂或不检查真实依赖；选择 tsc + CSS 复制，并把依赖图验证与组件元数据核对绑定。仅回退本阶段文件，不触碰用户已有文件。浏览器/pack 消费由具体组件阶段完成。

## 实施前复核

2026-11-15 21:20：已检查最新目标和设计；L0 不依赖 React 类型，CSSProperties 留在组件层；组件变量与主题变量分开；无 props 通用工厂、无未经使用的 L1 框架。本阶段为已授权实现的必要结构，后续按用户要求独立提交。

2026-11-15 21:26：工具核实后固定 TypeScript 5.9.3，因安装的 TypeScript 7.0.2 主入口不提供本检查器使用的稳定 Compiler API；pnpm 12 配置采用 allowBuilds，仅允许 esbuild 构建脚本。安装和全部阶段检查通过，不改变组件契约。
