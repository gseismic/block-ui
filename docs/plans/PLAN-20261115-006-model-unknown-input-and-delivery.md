# 阶段三：Input 样板、隔离验证与最终交接

- 创建时间：2026-11-15 21:35（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6；具体模型 ID 未知。
- 范围：`WORKTREE`；基准 `cfd1c060f3bff200a8eafd54cc992bdff7eac1af`。阶段开始仅用户 AGENTS.md/GOAL.md 未跟踪，保持原样。
- 状态：Input 与隔离验证阶段已完成（2026-11-15 21:47）；最终扩展指南和交接移至独立文档阶段，以落实用户再次要求定期提交。见[结果](PLAN-20261115-006-model-unknown-input-and-delivery-OUTCOME.md)。

## 目标与范围

实现原生 Input，与 Button 共用真实需要的 L0 和主题；建立第二个独立消费例子、类型/浏览器/SSR 与隔离体积验证。最终 README、组件扩展指南和完整交接在下一文档阶段独立完成。整体设计不压缩，保留 92 项目录；实际实现范围仍只有两件。Card/SearchField、复杂 L1、Markdown adapter、真实读写器集成和高层区块留在后续记录，不扩大本轮。

## 步骤与完成标准

1. 实现 types/Input/CSS/index/meta，传统 value/defaultValue/onChange/原生约束/ref；视觉 controlSize 与原生 size 分开，fullWidth 默认 true；invalid 与 aria-invalid 协调，值不格式化。
2. 在外部 pack consumer 中加入 Input 和普通表单例子；受控/非受控、readOnly、disabled、label、ref、form reset、原生校验和输入法事件透传有真实行为检查。
3. 完整回归 Button；测 Button、Input 各自 JS+CSS gzip ≤3 KiB，验证双方单入口隔离；组合消费检查共享模块只出现一次，完整应用基线/增量另列。
4. 更新阶段交接、结果和索引，先独立提交已验证的 Input；用户再次提醒定期提交，不将代码与尚未完成的文档修订捆绑等待。
5. 后续另建文档阶段计划，补全扩展指南、主设计状态、计划 001 切片状态、长期后续索引与最终交接。

## 风险、回退与实施前复核

输入框最大风险是为了统一协议破坏原生行为：不加自管值 hook，不格式化/防抖 onChange，不覆盖原生数字 size，不把 disabled 当 readOnly。原生状态约束用类型约束和 browser 测试覆盖；无法真实模拟平台中文输入法的部分如实保留边界。

新增组件可能破坏模块隔离；通过安装产物与 metafile 验证。最终文档必须以实际代码和结果为准，不让历史“无源码”描述成为现状。仅回退本阶段改动，保留前两阶段验证成果及用户文件。

2026-11-15 21:35：已阅读 GOAL、状态和既有样板。确认两组件足以展示传统 React 接口和基础底层，尚不能证明 SearchField 跨层组合、Portal 或 Markdown runtime；不会把这些空白宣称完成。

2026-11-15 21:47：范围调整为先结束已通过完整验证的 Input 代码阶段，最终文档独立下一次提交；没有取消原定交接工作。新增持久设计检查，将 92 项目录与实际元数据核对，补足原临时检查不可跨 session 复用的问题。
