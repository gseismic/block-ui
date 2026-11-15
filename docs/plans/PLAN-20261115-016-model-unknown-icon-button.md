# 功能计划：IconButton 图标动作

- 创建时间：2026-11-15 23:53（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6；完整模型 ID 未提供。
- 范围：WORKTREE，基准 `e19ac5247643cc43dd20bdefebb93cafb356e600`；新增 IconButton 五文件、公开子路径和独立示例，扩展消费/浏览器/目录验证及相关说明。
- 依据：主设计 C002 与 7.12、持续开发授权及每功能计划/结果/提交要求。使用 api-design-zh、library-examples-zh、review-fix-loop、playwright-cli；目录列出的 feature-delivery 文件经检索不存在，不依赖该可选文件阻塞交付。

## 目标与边界

实现复用 Button 的独立 IconButton：必需 aria-label、icon；默认 ghost/neutral、square/circle、尺寸/主题/局部覆盖；原生键盘、禁用、loading、type/form/ref。图形由宿主提供，不增加图标库、Tooltip 或业务状态。

每组例子采用已确认的左代码右 UI，窄屏上下；在线/离线可运行。ButtonGroup 等后续组件不在本功能内，不修改 Button 既有行为。

## 现状与接口设计

四件 W0 及 34 项 Chrome 测试已交付，工作区仅有用户的未跟踪 AGENTS.md/GOAL.md。主设计 7.12 明确使用必填 aria-label，不新增重复 label prop；IconButton 省略 children/fullWidth/iconPosition/loadingLabel，保留原生属性与 Button 视觉词汇。具体比较见 `docs/design/icon-button-20261115-api.md`。

## 实施步骤

1. 完成 API/样式复核，增加 IconButton 源码、元数据、CSS 依赖与公开导出。
2. 增加独立使用例子：常用开关、形状/外观、尺寸、禁用/忙碌、主题/局部样式；同步目录、服务器与离线入口。
3. 增加真实消费类型/SSR/hydration 与浏览器验证，覆盖名称/装饰图形、键盘/表单/ref、loading 尺寸、hover/disabled 圆形、粗指针目标尺寸、主题和样式隔离；检查仅导入组合 CSS 即可显示。
4. 逐组宽窄屏测试与截图，检查 Button 共用模块/CSS 去重和单入口体积，循环审查/修复。
5. 完成 OUTCOME 与索引/说明更新，最后一轮无待修复问题且测试通过后单独提交。

## 完成标准与风险

完整 pnpm verify 通过；IconButton 完整依赖闭包 JS+CSS gzip ≤3,072 bytes，仅包含 Button 与实际低层；现有组件不反向引入 IconButton。组合中 Button 实现/CSS 唯一。五组代码/UI 在 1280px/390px 正常，触屏至少 44px，file:// 断网可交互。

验证环境补充（2026-11-16 00:01，Codex，基于 GPT-6，模型 ID 未提供）：默认测试服务 4173 被现有服务占用，保留该进程。改为在忽略目录生成临时配置，仅将完整测试集的 baseURL 切换到本轮已验证运行的独立服务 53999，关闭测试重复启动服务；channel、testDir、worker 与断言保持原配置。用 pnpm check、pnpm verify:consumer、全量 Playwright 三步覆盖 pnpm verify 的全部检查，结果如实注明默认端口命令未成功启动，不新增永久端口配置功能。

主要风险是隐藏文字影响尺寸、圆形被 Button hover/disabled 半径覆盖、逻辑/物理尺寸冲突导致触屏目标变小、图形名称覆盖按钮名称。采用原生 aria-label 与装饰 icon，复用公开 Button 半径变量而非私有变量，自有尺寸变量在根重置并专项测粗指针。

实施前自查：接口以 7.12 为准，不照目录作者模型增加 label；Button 仍处理 disabled/loading 和 type=button。circle 只提供默认半径，用户显式 style 保持覆盖能力；不承诺浏览器外的输入/读屏器矩阵。回滚仅撤销本功能差异并重建，不触碰用户文件或既有提交。
