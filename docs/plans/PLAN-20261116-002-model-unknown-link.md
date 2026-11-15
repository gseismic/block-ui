# 计划：Link 原生链接与独立示例

- 创建时间：2026-11-16 01:34（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6；完整模型 ID 未提供，文件标识 model-unknown。
- 分析范围：`WORKTREE`；实现基准 `edae7f307aa6e34b7d10728abbb35e8b73d9f262`。本计划涉及 Link、公开导出、消费验证、示例和相关说明；用户已有 Markdown 备忘录及 TODO 改动不纳入。

## 目标、范围和依据

实现详细设计 C004 Link，供普通网页及后续导航组合独立使用：原生 a、children/href、原生事件和 ref、三种下划线、tone、可选外链标记。保持轻量子路径和静态 CSS，React 为唯一 peer。

不实现路由器、Markdown adapter、伪 disabled、导航状态或任意 HTML 字符串渲染。使用场景和接口取舍见 `docs/design/link-20261116-api.md`。此前六件组件已经提交，本次新增一件，不把全部 92 项规格当成已实现。

用户已恢复持续开发，进一步要求持续到核心工作完成；此前 ButtonGroup 后暂停的要求已被本次恢复指令解除。

## 实施步骤

1. 复核接口和安全边界，建立设计说明并自查。
2. 实现 Link 五文件、公开 JS/types/CSS 入口和元数据。
3. 新增独立示例：页内导航、宿主拦截、新窗口、文档下载与富内容、主题/局部样式；每组左代码右 UI，窄屏上下。
4. 补真实安装的类型正反例、SSR/hydration、单入口/组合体积，以及原生导航/事件/ref/rel/样式和逐组浏览器测试。
5. Review → 修复 → 验证 → 全范围复审，直至最后一轮无需修改实现且必要验证通过。
6. 保存匹配的 OUTCOME、更新计划索引和实际交付说明，仅提交本计划改动；继续后续核心组件。

## 验证方式和完成标准

- `pnpm check`：类型、架构、设计一致性、工具测试和构建。
- `pnpm verify:consumer`：打包后在仓库外安装、示例独立类型检查、SSR、所有入口的依赖隔离和去重、3 KiB 完整 gzip 预算、真实应用测量。
- 全部 Playwright 测试：原生 Enter/片段导航、preventDefault、ref、下载、新窗口实际 opener/referrer、rel 大小写/保留/去重、下划线、主题/实例隔离；每组宽窄屏、离线无 HTTP 请求和交互。
- 使用浏览器查看桌面和窄屏实际效果；必要检查失败则先修复，不提交失败状态。

## 风险、回滚和实施前自查

- 仅对显式 `_blank`（ASCII 大小写不敏感）合并 noopener/noreferrer 并移除 opener；保留其他 target/rel，避免改变命名窗口复用。noreferrer 会抑制来源信息，接口说明明确此约定。
- 可选标记只是装饰，不替代可访问名称；新窗口示例提供可见文字说明。
- 样式限定 bu-link，不影响原生 a；每个实例重置公开变量但继承主题。组合 CSS 顺序纳入全量回归。
- 不复制 Button 或引入图标库，避免闭包扩大；不修改用户已有文件。回滚时按本提交撤销 Link 及接线，不回滚其他改动。
- 自查已核对：原生元素足够，不需状态/副作用；children 与 href 直接对应 React API；没有多余 label、ui 或 router 概念；安全 token 按 HTML 的 ASCII 空白分隔，不依赖 window，兼容 SSR。
