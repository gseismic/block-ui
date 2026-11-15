# 实施结果：ButtonGroup 动作集合

- 创建时间：2026-11-16 00:28（Asia/Shanghai）。
- 执行模型：Codex，基于 GPT-6，完整模型 ID 未提供。
- 对应计划：`docs/plans/PLAN-20261116-001-model-unknown-button-group.md`。
- 版本：WORKTREE，基准 `ba8f8685285d3e97563718477dffbc8335428ca2`；ButtonGroup 五文件、公开子路径、独立示例、消费/浏览器/目录脚本、必要的 IconButton CSS 相邻修复及相关说明。本结果随功能提交，最终 hash 从 Git 查询。

## 完成情况

新增 C003 ButtonGroup：普通命名 group、原始动作键/原生事件、pendingKey、每项/整体禁用、横纵布局、gap/size、连体与松散换行、原生表单/ref。数字 0 与字符串 0 区分，pending 严格比较；无 toolbar/方向键焦点协议、状态副本、请求或 registry。连体不换行，窄区滚动时聚焦完整显示当前项，宿主 onFocus 优先。

五组独立代码/UI 例子覆盖报告操作、布局/连体、单项状态、原生表单、主题与局部样式；在线/离线入口同步。组合 CSS 自带 Button，运行时没有新增外部依赖。

## Review、发现与修复

1. 首轮源码自查发现组内 min-width:0 会覆盖 Button 的粗指针最小宽度，移除该不必要覆盖并加入单字符组的 44px 浏览器验证。
2. 第一轮全量浏览器为 46/48：新组合的 CSS 导入排序让 Button 基础 padding/gap 出现在 IconButton 扩展规则之后，IconButton 小尺寸由 32px 变成 34px；通过当前计算样式确认 padding 为 0 16px。将 IconButton 根选择器改为 button.bu-icon-button，使扩展规则不依赖导入先后；不改 Button、不重复复制 CSS，原有尺寸测试保持原断言。
3. 另一失败确认当前 Chrome 的 Tab/原生 focus 对部分可见的横向按钮不自动完全滚入区域；手动验证 scrollWidth/clientWidth、焦点与位置，排除假设后增加 nearest/instant reveal。继续使用真实 Tab 检查目标、滚动量和完整位置，没有弱化测试。
4. 修复后重新执行类型/架构/构建/真实安装及全部 48 项浏览器回归；最后一轮再覆盖实现、类型、CSS、依赖、原生事件和所有例子，未发现待修复逻辑问题，该轮未再修改实现。

相邻 IconButton 修复是本功能引出的共享样式回归，实施前已补充到计划，不作为独立新功能扩展。其 gzip 只增加 2 bytes，现为 1,963 bytes；旧阶段 016 的结果对应旧提交，保留历史事实。

## 最终验证

- `pnpm check` 通过：严格类型、6 组件/27 模块/38 实际依赖边、92 目录/92 API/117 设计边、12 项工具测试、ESM/types/CSS 构建。
- `pnpm verify:consumer` 通过：真实 tgz 在仓库外安装，公开类型/反例、SSR/hydration、预算、闭包隔离、Button/classNames/各组件 CSS 唯一、实际消费场景测量通过。
- `pnpm exec playwright test --config=.artifacts/playwright-current.config.ts` **48 项全通过**。临时配置继承项目配置，仅使用本轮独立服务 53999，保留已被占用的 4173 服务，未将默认端口命令描述为通过。这三步覆盖 pnpm verify 的完整检查集合。
- 新增七项 ButtonGroup 场景与一项离线测试：普通 Tab/方向键不劫持、group 名称/ref、键类型与事件、pending=0/disabled、原生 submit/reset/取消、横纵/RTL/单项/空组、gap/变量隔离、换行/滚动焦点、粗指针，以及五组宽窄屏代码/UI 和业务示例交互。
- 六个离线 HTML 在断网 file:// 可操作，无 HTTP 请求；五组例子在 1280px/390px 无页面横向溢出。playwright-cli 查看桌面/窄屏截图，并生成全页 `.artifacts/button-group-final-{desktop,mobile}.png`；均为本地忽略产物。

## 体积与边界

React peer 外置、JS/CSS 分别 minify + gzip level 9。ButtonGroup JS minified/gzip 为 1,832/903 bytes，CSS 为 7,064/1,586 bytes，完整合计 **2,489 bytes**，低于 3,072 预算。仅含 Button 与必要低层，无 IconButton/Input/Card/SearchField 反向混入；组合中 Button 实现与样式唯一。

Button/Input/Card/SearchField 单入口仍为 1,727/1,103/1,243/3,263 bytes，IconButton 修复后 1,963 bytes；六件组合 4,936 bytes，tgz 11,731 bytes。详细输入图和消费测量可由 `.artifacts/consumer-result.json` 重建。

本功能无已确认遗留缺陷。真实平台 IME、跨浏览器/读屏器和 Markdown 宿主的既有验证边界保持不变，原 TODO 继续跟踪；全库其余 86 项仍为规格。

## 用户要求的暂停

用户在实施中要求“完成这个组件后，先暂停，我们要讨论一些问题”。本功能完成计划/实施/循环 review/测试/结果/提交后暂停目标，不开始下一组件；原持续开发目标保留，等待讨论后恢复。
