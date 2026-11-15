# Tag 实施结果（v0.0.17）

- 创建时间：2026-11-16 05:49（Asia/Shanghai）；模型：Codex，基于GPT-6，完整模型ID未提供。
- 来源：WORKTREE，基准完整提交 `ccaf7814d4786e9427622daa703a44738ff4ca11`；Tag五文件/导出、消费/类型/SSR、四组例子/浏览器/接线、版本0.0.17与文档。用户既有TODO、备忘录、AGENTS.md/GOAL.md未纳入变更。
- 对应[计划](PLAN-20261116-012-model-unknown-tag.md)与[设计](../design/tag-20261116-api.md)。

## 完成与review

C015提供静态分类、受控选择和显式移除；span ref、必要回调边界、空内容/0保留见 `packages/core/src/content/tag/Tag.tsx:6`、`:11`、`:13`。onClick是内容原生button事件，onRemove回传itemKey/原事件；两个同级type=button不会嵌套/意外提交，disabled原生禁用；见 `packages/core/src/content/tag/Tag.tsx:21`、`:23`、`:25`。关闭通过DOM引用默认命名，支持富文本/0与removeLabel覆盖，见 `packages/core/src/content/tag/Tag.tsx:14`、`:24`、`:26`；selected/集合/删除后焦点由宿主维护。类型见 `packages/core/src/content/tag/types.ts:16`；外观/状态/尺寸/主题与可见焦点/44px触屏样式在 `packages/core/src/content/tag/style.css:1`。

四组独立例子 `examples/basic/017-tag.tsx:33`：实际删除筛选条件及恢复焦点、受控选择、两能力/禁用、外观/尺寸/主题。组合组仅展示回调请求，文案明确“已请求”，第一组演示数据真正移除。版本0.0.16递增0.0.17，下一TextArea为0.0.18。

实施前复核六场景、命名/Hooks/SSR与控制所有权；首轮检查实现/类型/事件/样式和真实例子，必要门槛通过。最终复审覆盖整个feature及相邻接线，无待修逻辑问题且没有再修改实现/断言，无范围偏差或新增需长期跟踪的确认缺陷。

## 验收证据

- `pnpm check`通过类型、17组件/73模块/96源码边、92目录/92映射/117设计边、15工具与构建；`pnpm verify:consumer`通过真实tgz安装/0.0.17版本、严格类型正反例、SSR/hydration、全部例子编译、闭包去重/预算。最终消费日志 `.artifacts/tag-consumer-final.log`；新增4项缺回调TypeError SSR断言，合计29项。
- `pnpm exec playwright test --config=.artifacts/playwright-current.config.ts`完整131项通过（日志 `.artifacts/tag-browser-final.log`）。Tag8项：静态/ref/空值/富文本与零/自定义名称、0/字符串0/私有key不转发/冒泡/选择移除隔离、捕获取消/禁用/fieldset/原生表单、Tab/可见焦点/RTL、尺寸/外观/主题/实例隔离/长词、真实触屏44px及宿主焦点、四组1280/390代码UI和操作；见 `tests/browser/tag.spec.ts:6`、`:17`、`:28`、`:44`、`:52`、`:66`、`:81`。十七页file://断网交互及首页导航通过。
- 自动回归结束后playwright-cli会话core-tag串行预览并实际查看 `.artifacts/tag-final-desktop.png`、`.artifacts/tag-final-mobile.png`；四组布局/移除/受控选择正确，无页面横向溢出，随后关闭自己的会话。默认4173保留其他服务，使用自己的53999。
- 完整JS min1,675/gzip887、CSS min3,359/gzip986，共1,873 bytes≤3,072，只含自身与L0纯工具，不依赖Badge/Button/Icon。十七件组合10,805 bytes，tgz26,606 bytes，其他单入口不变；React peer外置/gzip level9，报告 `.artifacts/consumer-result.json`。

## 边界与交付

实测Node24.14.1/pnpm12.3.4/React19.3.1/TS5.9.3与Chrome150/macOS12，未声称全部浏览器或读屏认证。children只放非交互内容；方向键不实现分组协议，移除后的焦点是宿主策略。当前十七件/83组，其余75项规格未实现，目标active。结果在提交前保存，feature单独v0.0.17中文本地提交，消息包含计划/结果/设计；最终hash查Git记录，未推送/发布。
