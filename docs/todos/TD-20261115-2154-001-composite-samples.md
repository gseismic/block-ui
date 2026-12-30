# TD-20261115-2154-001：补齐 Card/SearchField 并验证跨层组合

- 创建时间：2026-11-15 21:54（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，具体模型 ID 未知。
- 初始状态：待评估；优先级建议 P1，未承诺下一轮立即实施。
- 来源：用户最初选择少量组件验证架构/体积，计划 001 提出四件套；最新用户将本轮限定为一两个常用样板，高层暂缓，因此只完成 Button/Input。
- 代码基线：`106580f3111d0c891d79183a60e4bc8ec5fb833d`；条目及最终文档处 WORKTREE，代码本身已提交并验证。

## 目标、价值与范围

保留原 W0 四件套中的未完成部分。Card 验证多内容区域和子组件样式隔离；SearchField 复用 Input/Button，验证跨层依赖、组合 CSS 交付和 IME 搜索意图。不是当前已有功能缺陷。

范围为两个组件及其公开 API、类型/行为/样式/安装测量、相关例子和设计同步；不默认附带联想、历史搜索、请求或路由框架。依据：`docs/plans/PLAN-20261115-001-model-unknown-minimal-components.md`、主设计 C011/C034。

## 完成标准

- Card 独立，SearchField 只依赖 Input/Button 和实际需要的低层；实际 JS/CSS 图与元数据一致。
- 默认组合 CSS 包含必要子样式，Input 与 SearchField 并用无完整实现重复；安装包消费验证通过。
- SearchField 根非 form，受控值单一来源，按钮和 Enter 发意图，真实输入法行为专项验证。
- Card 基础闭包目标 ≤3 KiB、SearchField ≤8 KiB；若需调整先记录实测与取舍。
- 通过原计划剩余完成标准后再判断计划 001 是否整体完成，不能以当前两件样板结果代替。

下一次启动需根据用户选定的扩展任务建立计划；当前先保存完整验收边界供新 Agent 接手。

## 2026-11-15 23:24（Asia/Shanghai）：用户授权持续扩展，Card 已验证

- 模型：Codex，基于 GPT-6，完整模型 ID 未提供。
- 状态：待评估 → 进行中。依据用户本轮要求持续完成主要组件并逐功能计划、review/test、结果与提交；旧的“两组件止步”范围已被本次授权扩展。
- 版本：WORKTREE，基准 `776887464203d522b16412c340aa02805fe028a8`；涉及 `packages/core/src/content/card/`、公开 exports、独立 Card 示例及消费/浏览器验证。引入版本在本计划提交后查询，不把基准当实现版本。
- Card 部分已完成：独立闭包 gzip 1,243 bytes，无 Button/Input；完整 pnpm verify 的 12 项工具与 24 项 Chrome 测试通过，五组代码/UI 对照及离线交互已检查。结果见 `docs/plans/PLAN-20261115-014-model-unknown-card-OUTCOME.md`。
- SearchField 与专门组合去重、IME 搜索验证尚未实施，本条目保持进行中，不能用 Card 结果代表四件套整体完成。

## 2026-11-15 23:42（Asia/Shanghai）：SearchField 实现及自动化验证完成，保留平台输入法验收

- 模型：Codex，基于 GPT-6，具体模型 ID 未提供；状态维持进行中。
- Card 实际实现提交：`d33c3ba30fe1e577b5454718a435cd6aa4185681`，补全前次 WORKTREE 的提交依据。SearchField 与验证仍在 WORKTREE，基准为该提交，范围为 `packages/core/src/forms/search-field/`、示例/消费/浏览器及测量脚本。
- 完整 `pnpm verify` 通过：12 项工具与 34 项 Chrome 测试；SearchField gzip 3,263 bytes，SearchField+Input gzip 3,270 bytes，Input/Button 及 CSS 只出现一次；七种真实应用消费场景、tgz 大小、基线与增量已记录。
- 修复已复现的取消 reset 失效，补充带修饰键 Enter、重复回车、原生约束、焦点、disabled/loading/readOnly 与外层 form/重置验证。六组代码/UI 与四个离线例子通过，结果见 `docs/plans/PLAN-20261115-015-model-unknown-search-field-OUTCOME.md`。
- 原条目要求的真实操作系统中文输入法全过程尚未执行；合成 composition/isComposing/229 路径通过不能替代该验收。四件实现与自动化完成，但本条目保留平台验收缺口，不将其误写成现有缺陷；后续具备真实平台操作条件时继续本条目。

## 2026-11-15 23:46（Asia/Shanghai）：补全实现提交依据

- 模型：Codex，基于 GPT-6，完整模型 ID 未提供；状态保持进行中，原因仍为真实平台 IME 验收未完成。
- SearchField 实现/修复/34 项浏览器验证及阶段 015 结果的实际提交为 `a531ae6110074ac5f1e171d5e444fae8e5286ebc`，补全前次 WORKTREE 记录。Card 提交仍为 `d33c3ba30fe1e577b5454718a435cd6aa4185681`。
- 原计划 001 的 P0 自动化范围已逐项复核并形成 `docs/plans/PLAN-20261115-001-model-unknown-minimal-components-OUTCOME.md`；这不代表本条目额外要求的真实操作系统 IME 全过程已验收。

## 2026-12-30 10:14（Asia/Shanghai）组合控件视觉回归

- Codex，基于 GPT-6，完整模型 ID 未提供。WORKTREE 基准 `b6de2e5cf27da34dfbb851d5ecb4a7972ff9f5f4`，涉及 `packages/core/src/content/card/`、`packages/core/src/forms/search-field/`、其依赖的按钮和输入框、003 与 004 示例及对应的浏览器测试。见[第二批基础组件结果](../plans/PLAN-20261230-003-model-unknown-basic-controls-OUTCOME.md)。
- 收藏前后位置、清空回焦和外层表单回归已检查。浏览器合成的 composition、isComposing 与 229 事件覆盖组合输入期间的回车。真实系统中文输入法全过程尚未验收，状态维持进行中。
