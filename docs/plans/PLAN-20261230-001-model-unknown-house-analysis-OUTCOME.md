# 房源比较后的下一轮对话实施结果

完成于 2026-12-30 07:36（Asia/Shanghai）。执行者为 Codex，基于 GPT-6，完整模型 ID 未提供。WORKTREE 基准 `18c698e897c5228ae889ab89b14d211c0c412625`。本结果与下列工作区改动将由同一次提交固定。用户原有的 `GOAL.md` 修改保留在暂存区外。[计划](PLAN-20261230-001-model-unknown-house-analysis.md) · [设计](../design/house-analysis-20261230-overview.md)

## 交付和复核

v0.0.80 完成 P0，无实质计划偏差。房源示例的[可选回调和等待状态](../../examples/basic/shared/HouseComparison.tsx#L178)仅在主动提交时回传所选 ID、筛选和权重。[聊天宿主](../../examples/basic/075-house-comparison.tsx#L53)保存本页各轮对话。[本地模拟分析](../../examples/basic/shared/house-analysis.ts#L32)给出分差、主要原因和逐套指标差异。复核后修正同分措辞及等待时的名称展示，排名和分析复用 [等权回退规则](../../examples/basic/shared/house-model.ts#L16)。基础包未加入业务代码和新依赖。

除上述源码，还涉及 `examples/basic/shared/house-comparison.css`、`examples/basic/shared/chat-demo.css`、`packages/core/package.json`、`scripts/verify-consumer.mjs`、`README.md`、`examples/basic/README.md`、本文关联的设计、计划、索引及后续条目。测试涉及 `tests/tooling/house-model.test.mjs`、`tests/browser/house-comparison.spec.ts`、`tests/browser/house-analysis-callback.spec.ts`。

## 验证和边界

- `pnpm check` 通过类型、架构、设计、46 项单元与工具测试和构建。`pnpm verify:consumer` 通过 tgz 离线实装、示例严格编译、SSR、依赖隔离和体积预算。
- Playwright 定向验证房源回调、聊天房源应用、数据集合、数值视图、图文集合、报告选择和离线组件示例。Chrome 共 76 项通过，其中房源相关 14 项，覆盖 PC、手机、PAD 横竖屏、295px 独立嵌入、隐藏项、参数副本、防重、失败重试、键盘焦点、历史轮次和断网。另检查 320、390、820、1280px 下分析回复无页面横向溢出。
- 默认权重下，松庭里领先滨河公馆 2.3 分。仅保留交通权重后，滨河公馆领先 11.0 分。重置不会改写之前的对话。
- 本地生成 `.artifacts/block-ui-0.0.80-housing.zip`，解压后验证四个离线页面、全选提交、模拟回复和返回入口。使用包内 tgz 独立安装，单独复制四个嵌入文件及文档的两个接入示例，通过严格 TypeScript 检查。压缩包和生成页面不纳入 Git。
- 未接入真实 Agent，未做真实设备或全仓浏览器矩阵验证。页面重新加载后不保留状态，后续恢复能力已记为[待评估 TD-20261230-0734-001](../todos/TD-20261230-0734-001-chat-state.md)，同步 `docs/TODOS.md`。本次无未解决的验收缺陷。
