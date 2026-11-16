# 五组件复核与浮层修复结果

- 更新：2026-11-17 07:18（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE，基准提交 `955af24f52fa299d640c6b483c23249a295e31db`；修复版本 **v0.0.57 → v0.0.58**。本结果与[计划](PLAN-20261117-010-model-unknown-overlay-review-fixes.md)随本计划单独提交，固定修复版本以包含本文件的实际提交为准。
- 输入报告：主工作目录中的 `docs/reviews/20261117-0704-REVIEW-model-unknown-54efdfc7-selected-components.md`，依据 `54efdfc7d6976ad060c564582574ce434cc92b55`。当前 worktree 起始代码与报告中的五组件及相关浮层行为代码一致；没有修改或搬动原报告。

## 复核与独立 review 结论

报告四项发现均成立，已经取得真实安装包的浏览器复现并修复。独立 review 额外确认并修复两项嵌套 Dialog 缺陷；原报告对 Dialog 的检查存在遗漏。审查包含五组件的实现、类型、样式、入口、组件元数据、相关共享行为与现有例子，没有发现需要修改 Card、SearchField 的新缺陷。

| 来源 | 已确认的问题及原实现表现 | 修复依据（本次 WORKTREE） |
| --- | --- | --- |
| 报告 1 | 鼠标仍在 Tooltip 触发器上，焦点移走后提示隐藏；移入说明文本也应保留悬停 | `packages/core/src/overlay/tooltip/Tooltip.tsx:26` 关闭共享 focus-out，`:33` 的 blur 与 hover 共同决定关闭 |
| 报告 2 | Chrome 触屏上下文真实 tap 使按钮聚焦，同时打开 Tooltip | `packages/core/src/overlay/tooltip/Tooltip.tsx:14` 捕获输入来源，`:32` 过滤触屏引起的自动打开；Tab 返回仍正常显示 |
| 报告 3 | 一次外部点击在宿主拒绝关闭时产生 `outside,focus-out` 两条请求 | `packages/core/src/internal/behavior/use-dismiss-layer.ts:21` 合并本次指针操作的关闭意图；释放/取消/键盘操作清理，后续独立 focus 和 Tab 仍可请求关闭 |
| 报告 4 | center/end/侧向/RTL/避让/翻转后箭头不对齐，居中用例原偏差 108.5px | `packages/core/src/internal/behavior/use-anchored-layer.ts:29` 计算触发器中心相对面板的偏移；`packages/core/src/overlay/popover/style.css:11` 按实际方向使用偏移 |
| 独立 review / P2 | Dialog 内的 Popover 设置 `closeOnEscape=false` 时，Esc 仍通过原生 cancel 关闭外层窗口 | `packages/core/src/internal/behavior/use-dismiss-layer.ts:34` 由顶层拦截 Esc 的原生默认行为，即使顶层拒绝 Esc 关闭也保护下层 |
| 独立 review / P2 | 内层 Dialog 的 `method=dialog` 表单被外层 submit capture 抢先处理，外层窗口也关闭 | `packages/core/src/overlay/dialog/Dialog.tsx:28` 只处理 form 最近所属的 dialog；内层宿主可拒绝 native 关闭，外层保持打开和滚动锁 |

公开 props、导出和视觉依赖保持兼容，没有新增运行时依赖。箭头通过私有 CSS 变量定位；对齐点越出面板时按边缘约束保留在面板内。更新现有 API 设计说明，没有新增重复使用例子；新增 `tests/consumer/OverlayFixture.tsx` 承载边界组合。

## 实际验证

1. 原实现先构建并真实打包安装，执行 `pnpm exec playwright test tests/browser/overlay-review.spec.ts --timeout=12000`：**12 项失败、1 项通过**。失败对应报告四项（含七种箭头组合）与独立发现的两项 Dialog 问题；通过项为禁用 outside 时仍报告 focus-out 的对照。日志 `.artifacts/overlay-review-before.log`。
2. 首轮修复后执行修复用例、现有浮层例子和共享消费者例子：**21/21 通过**，22.1 秒。日志 `.artifacts/overlay-review-first-fix.log`。
3. 最终 `pnpm check`：类型、54 组件/236 模块/376 条依赖的架构检查、设计检查、**29/29 工具测试**和构建全部通过。日志 `.artifacts/overlay-review-final-check.log`。
4. 最终 `pnpm verify:consumer`：真实 **block-ui@0.0.58** tgz 外部安装、严格消费类型、SSR、全部公开导出、依赖隔离和体积预算全部通过。日志 `.artifacts/overlay-review-final-consumer.log`，结构化结果 `.artifacts/consumer-result.json`。包版本未在现有锁文件中重复声明，无需改动锁文件。
5. 最终浏览器命令：`pnpm exec playwright test tests/browser/overlay-review.spec.ts tests/browser/overlay-foundations.spec.ts tests/browser/choice-and-menu.spec.ts tests/browser/card.spec.ts tests/browser/search-field.spec.ts --timeout=20000`，**36/36 通过**，40.0 秒。包含 15 项修复回归、4 项现有浮层、4 项 Menu/Combobox/MultiSelect、4 项 Card、9 项 SearchField；新增触屏去重、独立程序 focus、动态尺寸和内层原生关闭拒绝断言。日志 `.artifacts/overlay-review-final-browser.log`。

完整 JS+CSS 闭包 gzip：Card 1,243 / 3,072 bytes，SearchField 3,347 / 8,192，Popover 3,138 / 8,192，Dialog 4,329 / 8,192，Tooltip 2,699 / 8,192；均在既有预算内。

## 自查、偏差与边界

已复核最终源码差异及测试覆盖：合并范围限定在同一次指针手势，后续独立请求不被永久抑制；关闭/卸载会清理新增监听器和延时；Tooltip 的鼠标悬停、键盘即时打开、Esc 和显式状态契约保持；Dialog 原生表单只关闭所属窗口，嵌套滚动锁仍恢复正确。按计划完成，没有遗留本次已确认且未修复的缺陷。

本次验证限 macOS 上系统 Chrome，含真实鼠标/键盘及浏览器触屏上下文，没有执行全库浏览器回归、完整设备矩阵、截图或跨浏览器认证。界面仍待用户确认（`TD-20261117-0317-001`）；SearchField 真实操作系统 IME 全过程仍沿用 `TD-20261115-2154-001`，合成 composition/229 通过不代表该项完成。没有推送或发布，没有开始其他组件开发。

## 合并 main 的验证（2026-11-17 07:35，Asia/Shanghai）

- 合并双亲：main 的 2d4a728defbaaf7808bbed9ab7cf3de0331a01db 与修复提交 4e1f1d1c1af432c923765a67cf3fc01ffe18fd3b。main 原有 Drawer、ConfirmDialog、FileUpload、ToastRegion、全部例子及最新文档均保留；当前包继续 v0.0.61，不回退版本。本节所在 merge commit 固定最终合并树。
- 冲突取舍：保留 main 的按文档共享指针事务、click 清理及 Dialog 冒泡提交处理；结合本修复的 pointerup 清理、顶层 Esc 保护、form 最近 dialog 约束、输入来源捕获、边框补偿与 RTL 箭头样式。保留 main 的 Tooltip 事件字段和触屏后键盘恢复，同时遵守 Esc 后保持关闭。箭头变量沿用 main 的 --bu-layer-arrow-x/y。
- 最终 pnpm check 通过：58 个组件、32/32 工具检查、类型、架构、设计和构建；pnpm verify:consumer 实际安装 0.0.61，严格消费类型、SSR、隔离和所有闭包预算通过。后续 main 的纯文档提交已完整纳入，文档设计检查再次通过。
- 合并浏览器验证：双方浮层用例、独立复核回归、Choice/Menu、Card/SearchField、Drawer/ConfirmDialog、FileUpload、ToastRegion 共 **46/46 通过**，52.6 秒。使用独立 63537 端口，保留主目录原有 4173 服务；首次临时配置继承了默认服务器，已改为显式覆盖后正常验证。
- 日志保留到主目录 .artifacts/merge-overlay-20261117/ 下的 merge-check.log、merge-consumer.log、merge-browser.log、merge-design.log。main 原有未提交文档和未跟踪入口不纳入 merge commit；临时收起 HANDOFF 后快进，并按内容摘要与三方合并结果核对恢复。
