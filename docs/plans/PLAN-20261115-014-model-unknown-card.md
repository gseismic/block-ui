# 功能计划：Card 独立内容容器

- 创建时间：2026-11-15 23:19（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE，基准 `776887464203d522b16412c340aa02805fe028a8`；新增 Card 五文件与独立例子，修改公开 exports、消费/浏览器验证、目录入口、相关设计和说明。
- 依据：主设计 C011、7.12，用户持续完成主要组件、逐功能计划/结果/review/test/提交的指令；跟踪 TD-20261115-2154-001。

## 目标与边界

实现无其他视觉依赖的 Card：标题/说明、children、actions/footer、outlined/filled/elevated、padding、部位样式、主题和局部覆盖、原生属性与根 ref。每组例子左代码右 UI；在线/离线均验证。不实现整卡导航、请求、选择状态、Markdown adapter；SearchField 单独计划。

## 现状与设计依据

已有 Button/Input 的 ESM/types/CSS/meta 和真实安装验证链路，最近基线完整通过。Card 标题采用设计原定 string，复杂内容放 children/actions/footer；根 section 由标题关联命名，headingLevel 可选以适应文档层级。完整接口取舍及场景见 `docs/design/card-20261115-api.md`。不引入全局 Provider 或第三方运行时依赖。

## 实施步骤

1. 完成 API 设计复核，新增 Card 与公开子路径。
2. 编写独立使用例子，覆盖内容分组、变体、无标题、部位定制和嵌套主题；扩展在线/离线目录及服务器入口。
3. 通过外部安装消费检查类型、SSR/hydration、命名与 ref、空区域、原生交互、样式隔离和体积；新增有实际风险的浏览器测试，逐组测试布局与例子交互。
4. 循环 review/修复/验证，截图检查桌面和窄屏；同步设计状态与 TODO 进展。
5. 生成 OUTCOME、更新索引，检查暂存范围并单独提交。

## 验证与完成标准

- `pnpm verify` 全通过；Card JS+CSS 完整 gzip ≤3,072 bytes。
- Card 闭包不含 Button/Input；原 Button/Input 体积与依赖保持隔离，组合模块/CSS 唯一。
- 标题命名、说明关联、显式 aria 覆盖、唯一 ID、根 ref、部位样式/空内容、嵌套变量隔离均有验证；无额外焦点或整卡激活。
- 各例子组在 1280px/390px 的代码/UI 布局可用，无页面溢出，断网 HTML 可交互。
- 最后一轮覆盖完整功能且无待修复逻辑问题，本轮未再修改实现。

## 风险、回滚与实施前自查

主要风险为标题与原生 title 属性冲突、SSR ID 不稳定、空标题区占位、嵌套实例变量泄漏、示例目录对两组件的硬编码。通过明确 Card title 内容语义、useId、条件区域、根变量重置和目录同步处理。padding 只接受非负有限 px，非法数值回退默认，避免 NaN/负 padding。只回滚本功能引入的文件/差异并重建，不触碰用户 AGENTS.md/GOAL.md。

自查通过：Card 无需 L1；不从 Button 拷贝交互状态；actions 是内容，不成为隐藏运行时依赖。标题/说明 string 与原设计一致，footer 的 0 是有效内容，false/null 不生成空区域。Card-only 的安装体积可由现有闭包工具直接测量。
