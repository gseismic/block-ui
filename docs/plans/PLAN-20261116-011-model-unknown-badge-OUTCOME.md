# Badge 实施结果（v0.0.16）

- 创建时间：2026-11-16 05:20（Asia/Shanghai）。
- 实际执行模型：Codex，基于GPT-6；完整模型ID未提供。
- 来源：WORKTREE，基准完整提交 `87e50cd7569fb595e95bcb822bb71b098525a492`；Badge五文件/导出、消费/SSR/类型、独立例子与浏览器/接线、版本0.0.16及文档。用户既有TODO、备忘录、AGENTS.md/GOAL.md未纳入本次改动。
- 对应[计划](PLAN-20261116-011-model-unknown-badge.md)及[设计](../design/badge-20261116-api.md)。

## 完成与复审

C014原生span/ref，text与count互斥、空文本和无效/默认0计数省略、showZero/阈值，见 `packages/core/src/content/badge/Badge.tsx:6`、`:9`、`:10`、`:12`。数值为非负安全整数；超过阈值仅视觉截断，隐藏真实文本和默认title保留完整数字，见 `packages/core/src/content/badge/Badge.tsx:17`、`:18`。静态无默认role/aria-live/tabIndex；tone/variant/size和实例bg/fg/border/radius在 `packages/core/src/content/badge/types.ts:6`、`packages/core/src/content/badge/style.css:1`。没有其他组件运行时依赖。

四组独立例子 `examples/basic/016-badge.tsx:32` 覆盖报告状态、未读清零、完整计数/宿主按钮、外观/尺寸/主题与局部覆盖，纯本地状态并可断网使用。包版本0.0.15递增0.0.16；下一Tag为0.0.17。

首轮review检查六场景、0和互斥、数值/语义/SSR/样式。真实消费最初发现测试错误假定HTMLButtonElement ref一定不兼容HTMLSpanElement，TS结构兼容使expect-error未触发；改为SVG ref负例以验证真正不兼容节点，没有给组件添加品牌类型。示例数组代码片段补as const，与可执行源码一致。复审覆盖全部实现/类型/例子/接线/文档，最终无待修逻辑问题且未再修改实现/断言，无实质范围偏差或新增需长期跟踪的问题。

## 验证

- `pnpm check`：严格类型、16组件/69模块/90源码边、92目录/92映射/117设计边、15工具和构建通过。修正类型反例后 `pnpm verify:consumer`再次通过真实tgz安装/0.0.16版本核验、严格消费正反例、SSR/hydration、全部独立例子编译/闭包/预算；日志 `.artifacts/badge-consumer-final.log`。SSR新增3种模式冲突与6种非法/默认0省略断言，合计25项。
- `pnpm exec playwright test --config=.artifacts/playwright-current.config.ts`完整122项通过，日志 `.artifacts/badge-browser-final.log`。Badge七项在 `tests/browser/badge.spec.ts:8`、`:21`、`:38`、`:47`、`:68`、`:81`：原生/ref/静态/富文本/空内容、0/阈值/最大安全整数/非法值/完整辅助文本、动态省略/恢复、宿主按钮精确名称与键盘、五色三外观/主题/尺寸/实例隔离、长词/真实触屏44px，以及四组1280/390布局/操作。十六页file://断网交互与首页导航通过。
- 自动回归结束后playwright-cli会话core-badge串行预览，实际查看 `.artifacts/badge-final-desktop.png`、`.artifacts/badge-final-mobile.png`：四组布局、复核/清零/显示0/外观正确，无页面横向溢出，随后关闭自己的会话。默认4173保留其他服务，使用自己的53999。
- 完整JS min1,007/gzip614，CSS min2,502/gzip762，共1,376 bytes≤3,072；只含自身和L0类型/纯工具。十六件组合9,815 bytes，tgz24,479 bytes，其他单入口值不变。React peer外置，gzip level9，原始报告 `.artifacts/consumer-result.json`。

## 边界与交付

实测Node24.14.1/pnpm12.3.4/React19.3.1/TS5.9.3、Chrome150/macOS12；未声称所有浏览器/读屏认证。Badge默认静态，动作交宿主；非安全整数不显示。当前十六件/79组，其余76项规格待实施，目标active。结果在提交前保存，feature单独v0.0.16中文本地提交，消息包含计划/结果/设计路径；最终hash查Git记录，未推送/发布。
