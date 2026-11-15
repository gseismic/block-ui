# Input 与两组件隔离验证结果

- 创建时间：2026-11-15 21:47（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6；具体模型 ID 未知。
- 范围：`WORKTREE`；基准 `cfd1c060f3bff200a8eafd54cc992bdff7eac1af`；新增 Input、公开输入例子、输入浏览器测试和持久设计检查，更新消费夹具/测量/元数据验证/计划记录。
- 对应[计划](PLAN-20261115-006-model-unknown-input-and-delivery.md)，Input 阶段已完成，待本阶段独立提交，未推送；最终文档转下一阶段，未遗漏。

## 完成内容与依据

Input 保留原生值、ref、事件、FormData 和 reset 行为，不另建状态副本；视觉 controlSize 与数字 size 分开。value/defaultValue 互斥，受控可编辑值需要 onChange，readOnly/disabled 可无处理器。依据：`packages/core/src/forms/input/types.ts:7`、`packages/core/src/forms/input/Input.tsx:6`。invalid 与 aria-invalid 映射见同实现第 10 行。

两个组件共用纯类型和类名工具，无互相视觉依赖；元数据与 92 项设计目录自动核对。构建保留组件 ESM/types/CSS，核心仅 React peer，无第三方运行时 dependencies。消费测量按完整传递闭包判定允许依赖，不只检查直接边，便于后续组合组件复用。

## 验证结果

`pnpm verify` 全部通过：严格类型、实际依赖图（2 组件/11 模块/10 边）、设计（92 目录/92 映射/117 边/7 个文档 JSON）、4 项工具测试、构建、外部临时项目离线安装打包文件、消费类型、SSR/hydration、8 项真实 Chrome 浏览器测试。`git diff --check` 通过。

新增输入验证覆盖受控中间插入/光标、ref、composition 事件透传、非受控 reset、readOnly 与 disabled 表单区别、原生 size、invalid/aria-describedby、主题/局部样式、email/required，以及独立公开表单例子。Button 全部回归通过。

| 入口 | JS minified / gzip bytes | CSS minified / gzip bytes | gzip 合计 | 门槛 |
| --- | --- | --- | --- | --- |
| Button | 852 / 455 | 4830 / 1256 | 1711 | 3072 |
| Input | 479 / 319 | 3107 / 784 | 1103 | 3072 |
| Button + Input | 按组合产物测量 | 按组合产物测量 | 2264 | 验证共享与隔离 |

gzip level 9，React/ReactDOM external；组合 graph 中类名工具只出现一次、每个组件 CSS 一个输入。增加 Input 后 Button 仍为 1,711 bytes，双方单入口不含对方代码/样式。完整浏览器 React 基线 68,958 bytes，Button 应用 70,695（增量 1,737），Input 应用 70,162（增量 1,204）。当前 tgz 5,398 bytes；它是两组件整个安装包，不等于单组件浏览器闭包。报告 `.artifacts/consumer-result.json` 可重建。

## 环境与边界

环境 Node 24.14.1、pnpm 12.3.4、React/ReactDOM 19.3.1、TypeScript 5.9.3、React 类型 19.3.0、esbuild 0.28.2、Playwright 1.65.1、系统 Chrome 150.0.7871.125（macOS 12）。没有测试其他浏览器或 React 18/RSC；composition 测试为浏览器事件透传，不声称验证真实平台中文输入法全过程。

Card/SearchField、复杂交互底层、Markdown runtime 与真实 live-markdown 接入仍未实施，符合本轮两组件范围。最终扩展指南、设计状态和交接下一阶段单独提交，按用户提醒保持提交频率。
