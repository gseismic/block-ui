# P0 四件套实施与验收结果

- 创建时间：2026-11-15 23:46（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，具体模型 ID 未提供；保留原计划 model-unknown 文件名。
- 对应计划：`docs/plans/PLAN-20261115-001-model-unknown-minimal-components.md`。
- 固定实现版本：`a531ae6110074ac5f1e171d5e444fae8e5286ebc`；本轮收口只修改计划/结果/索引、架构现状、TODO 提交记录与交接，属以该提交为基准的 WORKTREE 文档。

## 完成范围

P0 的四组件、工程、交付链路与最小说明已完成，不再以两件样板代表四件套。P1 实际业务接入、P2 发布以及完整 92 项目录不是此结果的完成范围；用户当前主要组件持续开发目标仍进行中。

实现分别由工程阶段 004、Button 005、Input 006、Card 014、SearchField 015 交付。相对最早计划，Card 采用 `src/content/card/` 而非建议的 layout 目录，公共入口仍为 block-ui/card，符合按功能域组织的约定；无其他架构偏差。

## 逐项验收证据

| 原计划要求 | 当前证据与结论 |
| --- | --- |
| 四个组件公开 JS/types/CSS，无 Provider 或源码 alias | `packages/core/package.json` 四组件子路径；`scripts/verify-consumer.mjs` tgz 在外部临时目录安装并逐导出核验；通过 |
| Button 原生表单/键盘/disabled/loading/ref | `tests/browser/button.spec.ts` 与 visual-regressions；通过 |
| Input 受控/非受控、label、原生事件/约束与 ref | `tests/browser/input.spec.ts`；通过 |
| Card 多区内容、实例样式与原生交互 | `tests/browser/card.spec.ts` 四项；通过 |
| SearchField 值所有权、搜索意图、IME 回车行为明确，根非 form | `tests/browser/search-field.spec.ts` 九项；普通/修饰/重复/取消/组合回车、状态、reset、约束及 ref 通过；真实平台 IME 全过程未测，保持边界 |
| 只导入组合 CSS 即有子样式，无全局污染 | 独立 SearchField 例子仅导入其 CSS，尺寸/主题实测；Button 原生对照与所有 namespaced 源码检查；通过 |
| 实际依赖图、禁止循环/向上/私有入口/未声明依赖 | check:architecture/check:design 与 12 项工具测试；4 组件、19 模块、24 实际源码边与元数据匹配；通过 |
| 真实生产构建、类型、SSR/hydration 与公共导出存在 | 完整 `pnpm verify` 和 34 项 Chrome 测试；通过 |
| 包依赖不含开发工具或重复 React | core 仅 React peer、无 dependencies，闭包 React 外置断言；通过 |
| 七种消费场景，记录 JS/CSS minified/gzip、React 基线/增量、tgz | consumer-result 七场景为 baseline、四单件、SearchField+Input、all；分文件记录完整，见阶段 015 结果；通过 |
| 单件隔离及组合共享、预算 | 基础入口互相隔离，SearchField 只含 Input/Button，专项并用检查 JS/CSS 唯一；1,727/1,103/1,243/3,263 bytes 均低于原预算；通过 |
| 新增无关组件不扩大已有入口 | 加入 Card/SearchField 后 Button/Input 始终 1,727/1,103 bytes；Card 不含 SearchField，已有三件入口无反向引入；通过 |

公开根聚合入口未提供，故无需执行“若提供根入口”的条件检查。七场景细节、完整闭包与应用增量见[SearchField 结果](PLAN-20261115-015-model-unknown-search-field-OUTCOME.md)。tgz 9,067 bytes，四件组合完整 gzip 4,062 bytes。

## Review、测试与后续

各功能均已完成独立计划、循环 review/修复/测试和结果文件后提交；本次对原计划验收重新逐项核对，未发现 P0 自动化范围遗漏，不将 W0 规模当主要组件整体完成。仅新增文档，运行 check:design 与 diff 检查，无需为本次文档改动重复跑浏览器。

TD-20261115-2154-001 保留真实平台输入法验收，TD-20261115-2154-002 保留实际 Markdown 宿主接入条件。其余主要组件持续按主设计实施，每个功能继续单独计划/结果/提交，不要求用户再次授权。没有公开发布、推送、扩大 React/浏览器兼容性承诺或修改 GOAL.md。
