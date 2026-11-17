# Markdown M0 与真实读写器接入（已取消）

- 创建：2026-11-17 12:11（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE，基准 `a280bd95ea6c71c396df0d848bcdcacab5e468a6`。用户原文档修改与未跟踪内容保留。
- 宿主：用户指向本机 pai-studio-agent，并允许先本机搜索。已确认 `/Users/mac/pai-studio-agent/live-markdown`，干净 HEAD `9ac5e4bc369fbdbf397fe9cccdcd74dd96070260`；`live-markdown`、`@live-markdown/core`、`@live-markdown/editor` 均为 0.1.0。
- 依据：本会话“实施全部，完成后 $review-fix-loop”、原 Markdown 协议及 TD-20261115-2154-002。

## 2026-11-17 12:30：用户纠正责任边界，取消原实施范围

当前状态：已取消。用户明确本库只是普通 React 组件库，不应处理 live-markdown 专用适配。停止原 M0；当前收尾仅恢复本轮未提交的包、脚本、锁文件和版本变更，保留已提交的五个组件。实现草案移入本机 `.artifacts/canceled-markdown/` 备查，不作为发布或后续承诺；GOAL 不修改。

验证恢复后的 pnpm check 与真实核心包消费、确认宿主 Git 工作区未变。完成记录见对应 OUTCOME；最终五组件 review-fix-loop 使用独立计划。以下是取消前的历史设想，不再执行。

## 目标、范围和约束

独立可选 `block-ui-markdown` 包完成 Button/Input M0：严格作者 schema、诊断、UI 映射、显式动作、流式未完成保护、持久草稿与冲突、仅 value 的显式事务写回。普通核心组件闭包保持隔离，组件数仍 67/92；本 feature 统一 v0.0.71。

真实读写器通过其公共插件描述、useIsBlockIncomplete 和 PluginEditingContext 接入。采用 hook/能力显式注入，适配包不导入具体 Markdown 引擎；公开结构类型在真实消费项目与宿主 LiveMarkdownPlugin 对照验证。实际阅读器和编辑器均以从已确认源码构建的 tarball 安装，不以模拟宿主代替。

不在范围：其余组件的 schema、任意 CSS/className/JS、自动联网、Table/Chart 适配、发布。仅允许宿主注册动作，作者参数不能自选模块。写回限定当前 JSON 正文，保持未修改字段，允许重排该块 JSON 空白；文档其他内容与撤销历史由宿主管理。

## 步骤与实施前复核

1. 保存 M0 API 和宿主事实；建立分入口包及共享纯协议，Button-only 不导入 Input schema。
2. 实现 schema 校验/限制、Button 动作生命周期和 Input store/冲突处理、显式保存与真实快照桥。
3. 增加独立 reader/editor 例子和验证脚本。宿主以只读 Git 快照复制到本机生成目录构建，避免修改宿主源码或已有工作。
4. 验证作者错误/流式、动作权限与异步过期、草稿重挂/冲突、保存/撤销/重做/只读、实际包/SSR/体积隔离和三端例子。
5. 保存结果并单独提交；随后对计划016–018的全部改动完成 review-fix-loop，最后一轮完整覆盖且无修改、必要验证通过后才结束目标。

复核：核心不反向依赖适配包；streaming complete 来自真实 hook；身份优先作者 id 或编辑器 document/session/node 身份，不用行号/内容 hash；匿名阅读实例只承诺挂载期草稿，跨卸载需显式 id 或宿主身份。重复 id 在同一视图作用域拒绝交互，读/写两个视图可分别挂载同块。保存必须使用草稿建立时快照，不以新 revision 偷换基线。

## 验证与完成标准

- pnpm check、适配纯协议测试、实际核心与适配 tgz 安装和严格消费类型/SSR/闭包预算通过。
- 对实际宿主 public API 类型验证成功；在真实 LiveMarkdown/MarkdownEditor 中运行 reader/editor/streaming 示例，无 React 重复实例或私有源码 alias。
- 浏览器验证完成：合法/非法 JSON 与定位、未知字段/版本/动作、流式未关闭围栏、显式点击、pending 去重/失败/过期取消；输入草稿不写源、重挂保留、冲突不覆盖、重试/采用源、显式保存/撤销/重做和只读。
- 记录单独 adapter 增量与 Button-only 无 Input/编辑器 schema 闭包；基本 PC/移动/PAD 布局和离线/本地示例实际运行。

## 风险和回滚

最大风险是源版本/身份漂移和异步旧操作；以实际快照、AbortSignal、视图注册和显式重读控制。资源默认限制为 32 KiB 正文、16 层、2048 节点、256 项数组，可在受限范围内配置，超限诊断不展开无限源码。UI 颜色语法限制为明确的静态集合，不解析表达式。

新增包与脚本可按本批独立提交恢复，不修改宿主 Git 工作区、不改 GOAL、不覆盖用户编辑、不推送或发布。

### 2026-11-17 12:16：状态边界复核

实施中复核发现阅读和编辑的快照能力不同；进一步明确草稿按视图作用域隔离，避免阅读视图用空快照覆盖编辑基线。一个共享 store 仍负责文档生命周期和重复 id 检查，阅读匿名状态边界不变。
