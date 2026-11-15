# 双入口设计修订与交接结果

- 创建时间：2026-11-15 21:16（Asia/Shanghai）。
- 执行模型：Codex，环境说明基于 GPT-6；具体模型 ID 未知。
- 范围：`WORKTREE`；基准提交 `d831319c1f48224b5945c25495aa495b21653185`。本阶段修改两份设计、计划 001 和索引，新增协议、交接、计划 003 及本结果；用户 `AGENTS.md`、`GOAL.md` 保留未跟踪且内容不变。
- 对应[计划](PLAN-20261115-003-model-unknown-react-markdown-handoff.md)，状态：已完成，待本阶段单独提交；未推送。

## 完成内容

- [主设计](../design/component-system-20261115-detailed-design.md) 保留 92 项完整目录和 117 条视觉依赖，新增全部 92 项传统 React API 映射，修正强制 data/ui 包装、Button 代码、DataTable 列映射与状态、原生表单事件和实例样式契约。
- [协议设计](../design/markdown-components-20261115-protocol.md) 新增独立详细文件，覆盖简单/高级 Button、Input、Table、图表声明、按组件 schema、包边界、动作、流式、状态身份、回写冲突、版本与生成辅助。
- [依赖设计](../design/component-dependencies-20261115-overview.md) 和[计划 001](PLAN-20261115-001-model-unknown-minimal-components.md) 同步普通网页与适配隔离、实际实施切片；计划 001 整体仍未完成。
- [交接](../HANDOFF.md) 说明需求、决策、文件阅读顺序、真实状态、验证边界和下一步可执行阶段，接手者不必读取会话历史。

## 验证与复核

2026-11-15 21:16：隔离目录 `/tmp/block-ui-design-check.JY0x10` 执行 `node check-current.mjs`，92 项目录、92 项 API 映射、117 条依赖全部通过唯一性/完整性/无向上依赖/无环检查；所有 docs Markdown 链接、表格列、围栏与行尾格式通过；6 个 plugin JSON 示例可严格解析。

执行 `pnpm --dir /tmp/block-ui-design-check.JY0x10 exec tsc -p /tmp/block-ui-design-check.JY0x10/current/tsconfig.json` 通过：主设计类型、Button、Example，以及协议内部类型与 ButtonBlock 映射。环境沿用 TypeScript 7.0.2、@types/react 19.3.0；这不是最终库最低支持版本承诺。`git diff --check` 通过。没有为项目安装开发依赖。

设计自查重点：同一字段不同时接受 data.label/label；ui 不含 overrides；React 核心不依赖声明；状态变量不泄漏到同类嵌套；Input 原生 size 保留；不完整围栏不启用动作；默认值不擅自写回源；并发编辑不覆盖；Form 保留原生 onSubmit 签名。

## 计划变化与未验证内容

用户在设计阶段新增实施授权和多次提交要求。为保留可审查阶段，本计划仍以设计交接结束，随后单独计划实现 Button、Input 样板及需要的底层。高层组件、Card/SearchField、实际 Markdown adapter 不计入这次两组件切片；其规格保留。

未执行浏览器视觉/交互、真实库构建/安装/体积或 live-markdown 集成。schema 示例仅做作者 JSON 解析和类型映射检查，尚无生产 runtime validator。读写器路径/版本/扩展 API 仍未知，不阻塞核心样板工程；未发现需要记录为既有代码缺陷的事项。
