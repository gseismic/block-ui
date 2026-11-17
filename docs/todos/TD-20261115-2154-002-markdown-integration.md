# TD-20261115-2154-002：实现可选 Markdown 适配并接入真实读写器

- 创建时间：2026-11-15 21:54（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，具体模型 ID 未知。
- 初始状态：待评估；需求方向已确认，具体实施切片与宿主接入仍待确定。
- 来源：用户明确要求 LLM 生成 Markdown，使用自控 plugin-xxx 围栏和基于 live-markdown 的读写器；本轮最后授权优先完成核心样板，适配 runtime 留后。
- 代码基线：`106580f3111d0c891d79183a60e4bc8ec5fb833d`；当前 Button/Input 是普通 React 组件；条目和最终交接处 WORKTREE。

## 目标、价值与范围

把已完成的普通 React 组件通过独立可选包用于 Markdown，保证最少作者写法短、行为可校验、流式/编辑时状态可靠。依据为 `docs/design/markdown-components-20261115-protocol.md`；不得将“协议设计完成”写成 runtime 已实现。

建议先 Button adapter（label/action/ui → 正常 props、动作、实例变量），再 Input adapter（可访问标签、草稿和保存策略）；复用已有组件，不复制 UI 实现。schema/validator/registry 不进入纯 React 导入闭包。

## 必要宿主事实

实际读写器工程路径、精确 live-markdown 包/版本、围栏扩展 API、流式 complete 标记、稳定节点/来源映射、编辑事务/undo/redo、动作提供方式、SSR 要求。当前尚未取得，不能根据同名网络库猜接口。协议和独立 adapter 可以先推进；真实集成须依据用户实际工程。

## 完成标准

- 作者最短 label/action、渐进 ui 和带参 action；未知字段/版本/动作有定位诊断，默认不触发动作。
- 围栏未完成时不执行外部动作，完成后严格校验；未知类型回退且不阻塞其他块。
- 草稿可跨重渲染/虚拟化恢复；稳定身份不依赖行号/内容 hash；来源变化冲突不覆盖用户草稿。
- 写回有字段白名单、expectedRevision、事务/撤销和冲突结果；不把所有归一化默认值写回源。
- Button-only registry 不导入其他组件/全部 schema；记录 adapter 额外体积及实际宿主集成结果。
- 文档生成资料、runtime schema、映射与少量独立用例一致，普通网页继续直接使用核心库。

后续进展按事件追加到本文件，再同步索引；记录此条不授权超出用户新任务范围的宿主修改或发布。

## 2026-11-16 01:15：补充实时内容的样式方案讨论

- 模型：Codex，基于 GPT-6；环境未提供可核实的完整模型 ID，标识为 `model-unknown`。
- 来源：用户明确说明 Markdown 在浏览器中随编辑即时渲染、实时内容不能依赖额外编译步骤，并要求将本次样式选型讨论保存为备忘录。
- 版本依据：`WORKTREE`；基准提交 `edae7f307aa6e34b7d10728abbb35e8b73d9f262`，相关内容为本条追加事件、`docs/TODOS.md` 和新增的 `docs/memo/20261116-0115-markdown-realtime-styling.md`，尚未固定为提交。
- 评估输入：优先考虑预置组件样式、组件参数、标准样式属性和有明确作用范围的普通 CSS；不将自建 Tailwind 子集作为默认方向。组件发布前使用 Tailwind 与实时内容新增样式是两个不同阶段。
- 协议边界：现有设计尚未开放作者 `style`、`className` 或普通 CSS，依据为 `docs/design/markdown-components-20261115-protocol.md:167`；开放范围、作用区域与兼容性仍需设计。完整理由及资料见[样式备忘录](../memo/20261116-0115-markdown-realtime-styling.md)。
- 状态：继续为“待评估”；本次补充讨论依据，不表示已完成协议扩展或宿主接入。

## 2026-11-17 12:30（Asia/Shanghai）：按用户最新边界取消专用适配

- 模型：Codex，基于 GPT-6，完整模型 ID 未提供。状态：待评估 → 已取消。
- 来源：用户指出本库只是普通 React 组件库，live-markdown 支持任意 React 组件，不需要本库提供专用适配。当前以此约束替代此前 JSON 作者协议适配方向，不把取消描述为完成。
- 版本：WORKTREE，基准 `a280bd95ea6c71c396df0d848bcdcacab5e468a6`。本事件和索引/归档为本轮维护，前次 01:15 样式备忘录事件仍为用户未提交内容，保留原文。
- 处理：撤下本轮未提交 M0 包和接线，恢复核心 v0.0.70；组件注册、包/CSS 加载、流式与编辑事务由 Markdown 宿主的通用能力处理。原协议保留为历史设计，不再列为组件库下一步开发。关联计划 `docs/plans/PLAN-20261117-018-model-unknown-markdown-m0.md`。
