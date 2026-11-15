# 功能计划：ButtonGroup 动作集合

- 创建时间：2026-11-16 00:08（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE，基准 `ba8f8685285d3e97563718477dffbc8335428ca2`；新增 C003 五文件、公开子路径、独立示例与消费/浏览器/目录/文档同步。
- 来源：主设计 C003/7.12；用户持续开发与逐功能计划、结果、review/test、提交要求。

用户最新指令：完成当前 ButtonGroup 后先暂停，讨论问题；本功能完整闭环并提交后暂停目标，不开始后续组件。

## 目标、现状与边界

实现依赖 Button 的普通命名 group：actions/label、onAction(key,event)、pendingKey、每项/整体 disabled、横纵排列、gap、size、连体与换行。保留原生 Tab 顺序、事件和表单行为，不伪装 toolbar、不引入 roving focus、业务 registry 或请求。

当前五件组件、40 项浏览器与 12 项工具已通过；实现及测量以基准提交为准。每个新组件保持独立入口、完整 CSS 闭包和一组代码/UI 例子。设计取舍见 `docs/design/button-group-20261116-api.md`。

## 实施与验证步骤

1. 复核动作键、原生属性与布局契约，建立实现/types/CSS/meta/index 和 exports。
2. 五组独立例子覆盖常用报告操作、布局/连体、pending/禁用、原生表单、主题/实例；同步在线/离线目录与真实安装样例。
3. 浏览器验证 group 名称与普通 Tab、回调事件/键值（0 与字符串 0）、pending/禁用、原生 submit/reset/取消、横纵及 RTL 边角、空/单项、gap=0、样式与窄区滚动；逐组 1280/390px 检查代码/UI 与离线交互。
4. 检查真实 tgz/类型/SSR/hydration、依赖隔离与 Button JS/CSS 去重，预算完整 gzip ≤3,072 bytes；循环 review/修复/再验证，查看截图。
5. 最后一轮覆盖全范围且无待修复问题、不再修改实现后，生成 OUTCOME/索引并单独提交。

默认 4173 被占用时保留原服务；沿用前一功能的独立服务/临时配置，完整运行与 pnpm verify 相同的 check、consumer 和浏览器测试。切换端口必须记录实际命令和结果，不把未运行命令描述为通过。

## 风险、回滚与实施前自查

重点风险为 numeric 0 被当作无 pending、不同类型键冲突、事件丢失/重复、连体边角被 Button 状态重置、RTL 方向、窄屏溢出或焦点裁切。键按类型编码 React identity，业务键保持原值，pending 严格比较；CSS 使用公开 Button 半径变量并保留焦点空间。

自查：连体模式保持一行并局部滚动，wrap 只用于松散模式，避免换行时接缝/边角错乱；根有 group 名称但不添加方向键焦点协议。空列表不造假动作，单项仍四角完整；size 由组统一，局部绘制通过各 action 的正常 Button props/style。不复制 Button，保持现有五件行为。回滚只撤销本功能文件/差异并重建，不动用户文件或既有提交。

## 实施中审查补充

2026-11-16 00:26（Asia/Shanghai），Codex（基于 GPT-6，模型 ID 未提供）：全量浏览器 46/48 通过，发现两项需修复。新增组合 CSS 导入改变共享 Button 规则顺序，导致 IconButton padding/gap 覆盖失效，小尺寸变为 34px；将必要相邻修复纳入本功能，只提高 IconButton 自身原生 button 选择器的覆盖优先级，不改 Button 或复制 CSS。另确认当前 Chrome 在按钮部分可见时，原生 Tab/focus 不自动完整显示横向裁切部分；增加组内焦点时的 nearest reveal，保持普通 Tab 和宿主 onFocus 优先。修复后重新覆盖全量测试与体积，不能只跑新组件测试。
