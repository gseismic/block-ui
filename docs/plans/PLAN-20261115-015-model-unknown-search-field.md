# 功能计划：SearchField 跨层组合

- 创建时间：2026-11-15 23:31（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，完整模型 ID 未提供。
- 版本：WORKTREE，基准 `d33c3ba30fe1e577b5454718a435cd6aa4185681`；拟新增 SearchField、公开 exports、独立示例，扩展消费/浏览器验证与相关文档。
- 来源：主设计 C034、7.12、分层设计、原计划 001 和 TD-20261115-2154-001；用户要求持续实施、逐功能计划/结果、循环审查与逐例浏览器测试。

## 目标与范围

实现只复用 Input/Button 的 SearchField：受控/非受控值、onValueChange/onSearch、可选清空、尺寸/变体、disabled/loading/readOnly、inputRef 与根 ref、原生 label/约束/表单属性、输入法和 Enter 搜索。根不渲染 form；组合 CSS 自动交付子样式。提供独立代码/UI 例子，在线/离线验证。

不实现联想、历史、请求、路由、Markdown adapter 或全局状态框架。主要组件的后续范围继续依据主设计，不以四件套完成代表 92 项全部完成。

## 当前状态与设计

Button/Input/Card 与交付链路已验证，24 项 Chrome 测试通过。SearchField 是首个真实 L3 组合，设计见 `docs/design/search-field-20261115-api.md`；不提前抽象无复用的 L1。非受控状态只在 SearchField 持有，Input 为受控渲染；原生 reset 需要专门同步，并尊重取消的 reset。

## 实施步骤

1. 复核公开 API、值所有权、事件顺序、IME、重置、ref 和约束，建立五文件及子路径。
2. 建立单文件独立示例，覆盖常用搜索、受控/清空、状态、外观/尺寸、嵌入表单/重置和主题；增加首页、服务与离线入口。
3. 扩展真实安装类型/SSR/hydration，专项测量 SearchField、SearchField+Input 及四件组合，检查每个必要模块和 CSS 只出现一次，记录实际应用基线/增量与 tgz。
4. 浏览器测试逐组布局及行为：点击/Enter、preventDefault、repeat、composition/229、清空焦点、disabled/loading/readOnly、label/ref、原生约束、外层表单、reset/取消 reset、主题；发现问题循环修复并复审。
5. 查看桌面/窄屏截图，同步设计和跟踪项，写 OUTCOME、更新索引，单独提交。

## 验证与完成标准

完整 `pnpm verify` 通过；SearchField 完整依赖闭包 JS+CSS gzip ≤8,192 bytes，不能带入 Card；基础组件闭包和体积保持隔离。SearchField+Input 专项产物中 Input JS/CSS 唯一；只导入组合 CSS 仍完整显示输入和按钮。所有新增示例组在 1280/390px 无页面溢出，断网 HTML 可交互。最后一轮完整审查无待修复逻辑问题且该轮不再改实现。

浏览器可验证合成 composition 和 keyCode=229 路径；真实操作系统中文输入法全过程不能由事件模拟证明，必须如实记录验证边界，原 TODO 中的真实平台验收保留跟踪。

## 风险与必要回滚

IME 提交误搜索、Enter 导致外层提交、重复搜索、受控状态副本冲突、取消 reset 仍被重置、原生约束绕过、组合 CSS 丢失或重复均为重点风险。通过单一值源、明确事件契约、reset 默认动作后判定、原生 reportValidity 和真实产物检查处理。回滚仅撤销本功能差异并重建，不动用户文件和前两功能提交。

## 实施前自查

API 最短为 aria-label/onSearch，默认搜索空串合法；required 等原生约束由调用方显式声明。id/name/aria/原生输入事件属于 input，className/style/root ref 属于布局根，inputRef/partStyles 作用范围已明确。loading 只阻止搜索，输入仍可编辑；readOnly 禁止编辑/清空但允许搜索已有值。所有内部按钮 type=button，无嵌套 form。未引入网络、Portal、图标或外部 runtime。
