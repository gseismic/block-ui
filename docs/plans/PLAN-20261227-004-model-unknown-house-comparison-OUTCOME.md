# 聊天中的五套房源比较应用的实施结果

- 完成于 2026-12-27 06:39（Asia/Shanghai）。执行者为 Codex，基于 GPT-6，完整模型 ID 未提供。
- WORKTREE 基准为 `9002db5805473d33c9587c8dc294a6887e1f88ef`。本次改动由包含本结果的提交固定，用户原有的 `GOAL.md` 没有纳入提交。[计划](PLAN-20261227-004-model-unknown-house-comparison.md) · [设计](../design/house-comparison-20261227-overview.md)

## 完成情况与复核

v0.0.79 按计划交付。应用提供图文、对比表、离线地图、实时排名、三项筛选、三项权重、已选比较和大图浏览。目录前置四个入口。为用户另打包了独立 HTML 与四个应用文件，不引入其他运行时依赖。

### 独立消费实验

向不继承主对话的独立 Agent 提供 v0.0.78 的 README.md、examples/basic/README.md、examples/basic/ 公开示例和本次需求，放入独立临时目录。资料范围由任务约束和目录划分控制，没有使用操作系统权限隔离。Agent 参考 001、014、019、039、049、051、073、074 等例子，未要求读取库实现或类型声明。它完成了 HouseComparison.tsx、house-comparison.css 和 house-model.ts，主工作区提供与公开样例同构的独立 Home 类型、演示聊天外框和测试。最终三份产物与该 Agent 交付内容逐文件一致。

初次严格类型和七项功能验证通过。复核截图发现手机排名复选框折行，补充触控断言复现 36px 高度。独立 Agent 修正标签布局、触控尺寸和横向表格定位，筛选只记录显式改动，替换数据时按新记录推导其余默认值。补充图库布局、预览名称及样式用法，解决消费时反馈的文档缺口。

## 验证和边界

pnpm check 通过类型、架构、设计、44 项工具与单元测试和构建。pnpm verify:consumer 通过离线真实包安装、严格类型、SSR、导入隔离与预算。最终 86 项 Chrome 定向检查全部通过，其中 9 项覆盖房源应用。验证 PC、手机、PAD 横竖屏、同页两个 295px 容器的独立操作、数据替换、选择恢复、权重、地图与断网。另在全新目录仅复制应用四个文件，安装 tgz 并开启 noUncheckedIndexedAccess 等做严格编译，通过。分发包解压后四个离线页面可打开和返回，地图可定位，无网络访问。

无未解决的本次验收问题。Chrome 触摸为模拟，没有运行全仓浏览器矩阵或真实 Agent 后端。演示数据和地图均为虚构，应用只作相对比较。

## 本次文件

- `README.md`
- `docs/HANDOFF.md`
- `docs/plans/INDEX.md`
- `examples/basic/README.md`
- `examples/basic/shared/homes.ts`
- `packages/core/package.json`
- `scripts/serve-fixture.mjs`
- `scripts/verify-consumer.mjs`
- `docs/design/house-comparison-20261227-overview.md`
- `docs/plans/PLAN-20261227-004-model-unknown-house-comparison.md`
- `examples/basic/075-house-comparison.tsx`
- `examples/basic/shared/HouseComparison.tsx`
- `examples/basic/shared/chat-demo.css`
- `examples/basic/shared/house-comparison.css`
- `examples/basic/shared/house-model.ts`
- `examples/basic/shared/house-types.ts`
- `tests/browser/house-comparison.spec.ts`
- `tests/tooling/house-model.test.mjs`
