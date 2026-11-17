# 五组件最终循环复审：结果

- 创建：2026-11-17 12:53（Asia/Shanghai）；执行模型：Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE，当前基准 `a2fd8198c718b381f804936a1b39f61ed98ed071`；组件交付基准 `07b50ede580753e57651df18e46ce2c6e05ba4e8`、`a280bd95ea6c71c396df0d848bcdcacab5e468a6`。本轮修改 AppShell、两件日期组件、内部 reset hook、相关测试与记录，实际固定版本为包含本结果的提交。用户原 HANDOFF/Markdown TODO 编辑和未跟踪文件不属于本实现版本。
- 关联：[计划019](PLAN-20261117-019-model-unknown-five-component-review.md)、[应用导航交付](PLAN-20261117-016-model-unknown-application-navigation-OUTCOME.md)、[日期交付](PLAN-20261117-017-model-unknown-date-pickers-OUTCOME.md)、[取消专用适配](PLAN-20261117-018-model-unknown-markdown-m0-OUTCOME.md)。

## 完成范围

AppShell、BottomNav、ActionSheet、DatePicker、DateRangePicker 及064–069的六个自包含例子全部完成，包含三端报告工作台；v0.0.65→v0.0.70，62→67/92组件，217→228组例子。五件保持独立 ESM/types/CSS、明确元数据和最小实际依赖，React 为唯一 peer，无新增运行时依赖。

按用户最新边界撤下未提交的 Markdown 专用适配，构建/锁文件/服务均无该包。核心保持普通 React API，Markdown 宿主负责通用组件注册、包与 CSS 加载、流式和编辑事务。没有修改真实 live-markdown 工作区或 GOAL。

## 审查、修复与重新验证

1. AppShell 在导航主动 blur 后仍记住旧焦点，后续宿主折叠会抢回焦点。现对可见且仍连接的主动失焦清除记录，同时保留隐藏/移除导致的合法焦点恢复。
2. 日期字段的 reset effect 依赖默认值对象或格式；onReset 同步重绘父组件会清理刚排入的任务，范围和单日期均未恢复。提取稳定订阅、最新回调的内部 useFormReset，只用于本批两件，保留取消 reset 和卸载清理。实际包基线三个浏览器复现全部失败，修复后全部通过。
3. showWeekNumbers 取每行首个日期的 ISO 周，周日开头且月初空格时会重复周号。现以该行周四确定 ISO 周；超出支持年份则取该行有效日期。en-US 2021-02由[5,5,6,7,8]变为[5,6,7,8,9]，同时验证 en-GB 的[5,6,7,8]。
4. 旧 Tooltip 回归曾出现1次失败，独立重复3次通过；探针确认500px高度的聚焦滚动会使“仍悬停”的前提失效。测试改为普通链接 preventScroll 聚焦、显式断言 hover，并覆盖900/500两种高度；Tooltip 实现未改。原失败与探针证据保留，没有将其直接当作组件缺陷。

## 最终验证

- pnpm check 通过：严格类型、架构/设计、38项工具、构建。
- pnpm verify:consumer 通过：实际v0.0.70 tgz安装、严格消费类型、SSR及新增周号断言、公共导出、React外置、JS/CSS依赖闭包/去重/预算。
- 最终相关浏览器 **52/52通过（53.1秒）**；覆盖五组件与工作台、主动失焦/同步reset/取消reset、日期键盘/闰日/范围、PC/移动/PAD横竖屏、三种触屏上下文、离线提交和既有模态/浮层/通用区块回归。首轮50通过/1失败经测试前提修正后，本轮全部通过。
- 完整JS+CSS gzip：AppShell 2491 bytes，BottomNav 3046，ActionSheet 5739，DatePicker 9195，DateRangePicker 9929，均在既定预算内。
- 独立消费审计确认67件、五件入口和六页离线产物齐全，例子只导入公开组件/React；无活动 Markdown 适配包。

日志与审计：.artifacts/five-review/{check.log,consumer.log,browser-final.log,completion-audit.json}；原失败为before.log，Tooltip探针为tooltip-focus-probe.json。没有完整Safari/iOS/Firefox、真实设备或读屏认证；界面最终确认和扩展测试继续沿用已有TODO。

## 最后一轮与交付状态

重新审查五组件、日期工具/reset、公开API/样式/元数据、六份例子及验证接线，本次范围内未发现待修复逻辑问题；最后一轮不再修改实现或测试。文档、交接与原用户内容保护另做一致性检查。没有新增长期未解决缺陷，没有未完成的本次必需验证；不推送或发布。
