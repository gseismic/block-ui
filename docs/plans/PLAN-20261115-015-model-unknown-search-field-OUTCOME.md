# 实施结果：SearchField 跨层组合

- 创建时间：2026-11-15 23:44（Asia/Shanghai）。
- 实际执行模型：Codex，基于 GPT-6，完整模型 ID 未提供。
- 对应计划：`docs/plans/PLAN-20261115-015-model-unknown-search-field.md`。
- 范围：WORKTREE，基准 `d33c3ba30fe1e577b5454718a435cd6aa4185681`；SearchField 五文件、exports、独立例子、消费夹具/类型、浏览器测试、组合测量与目录脚本、设计/说明/索引。本结果与本功能一起提交；最终 hash 由 Git 查询。

## 完成情况

SearchField 静态复用 Input/Button，提供明确的值所有权、搜索与清空意图、根/input ref、原生标签/约束、composition 过滤、状态、部位样式与完整组合 CSS。内部无 form、联网、全局 Provider 或其他 runtime。非受控值仅在本组件持有，原生 reset 使用最新默认值且尊重取消，不触发 onValueChange。

`examples/basic/004-search-field.tsx` 提供六组独立代码/UI：本地报告搜索/空结果、受控清空、状态、尺寸外观、嵌入表单/重置、主题与部位。只导入组合 CSS 即可使用内部样式；首页、服务、离线入口同步增加。消费脚本新增 SearchField+Input 专项复用检查及七种真实应用场景，缺少真实最小样例会显式失败。

计划无功能范围偏差。reset 的实现从微任务改为事件分发后的任务，并清理监听及所有待执行任务，这是测试驱动的必要修复；未扩大为通用状态框架。

## 循环 Review、发现与修复

1. 首轮 API/实现审查：带修饰键 Enter 跳过搜索时仍可能让外层隐式提交；改为非组合 Enter 都取消默认，修饰/重复 Enter 不搜索。补充相应浏览器反例。
2. 外部消费类型检查揭示 ref 反例无效：DOM 结构类型允许 input 满足 div 接口。改为不兼容的 button ref 反例，并在浏览器直接断言根/输入为 DIV/INPUT；不宣称 TypeScript 对结构兼容 DOM 类型能全部区分。
3. 第一轮完整浏览器：33/34 通过，实际复现外层取消 reset 仍清空草稿。微任务早于 React 的委托处理执行，defaultPrevented 尚未更新。改为 dispatch 后定时任务，默认值在提交后同步到 ref；清理时取消全部待处理任务。取消 reset、默认值变化、受控保持与外部 form 关联均回归通过。
4. 修复后完整重读类型/实现/CSS/exports、消费及各例子，核对事件顺序、状态唯一性、无额外依赖、SSR/ref、约束/禁用与 reset 清理。最后一轮未发现待修复逻辑问题，且该轮未再修改实现。

## 实际验证

- 修复后 build + 真实安装消费 + SearchField/离线针对性 13 项浏览器测试全部通过。
- 最终 `pnpm verify` 全通过：严格类型、4 组件/19 模块/24 源码边、92 项设计目录/92 API/117 设计边、12 项工具、ESM/types/CSS、真实 tgz 外部安装、SSR/hydration、34 项系统 Chrome 测试。
- 搜索点击/键盘、原样 query、Enter 不提交外层、preventDefault/repeat/修饰键、composition/isComposing/229、受控/清空焦点、required/pattern、disabled/loading/readOnly/fieldset、reset/取消/latest defaultValue/外部 form、原生 FormData、根/input ref 均有覆盖。
- 四个例子断网 file:// 通过，无 HTTP 请求；新增六组在 1280px/390px 逐组检查代码/UI 位置且无页面横向溢出。
- playwright-cli 实际打开并查看 `.artifacts/search-field-desktop.png` 与 `.artifacts/search-field-mobile.png`；仅本地生成，不提交截图产物。页面展示与代码片段已逐组复核。

## 体积与依赖证据

口径为固定工具、minify、gzip level 9，React peer 外置，JS/CSS 分别 gzip 求和。

| 入口 | JS minified / gzip | CSS minified / gzip | gzip 合计 |
| --- | --- | --- | --- |
| Button | 889 / 480 | 4,802 / 1,247 | 1,727 |
| Input | 479 / 319 | 3,107 / 784 | 1,103 |
| Card | 1,331 / 665 | 1,493 / 578 | 1,243 |
| SearchField | 3,404 / 1,508 | 8,281 / 1,755 | 3,263 |
| SearchField+Input | 3,415 / 1,515 | 8,281 / 1,755 | 3,270 |

四件组合 gzip 4,062 bytes；Input/Button/classNames 及每个 CSS 输入唯一。SearchField 闭包不含 Card，三基础入口不含 SearchField，原有体积不变。安装 tgz 为 9,067 bytes，不等同浏览器增量。

| 真实应用场景（含 React/ReactDOM） | 总 gzip | 相对空白增量 |
| --- | --- | --- |
| baseline | 68,958 | 0 |
| Button | 70,702 | 1,744 |
| Input | 70,162 | 1,204 |
| Card | 70,252 | 1,294 |
| SearchField | 72,177 | 3,219 |
| SearchField+Input | 72,206 | 3,248 |
| all | 73,033 | 4,075 |

各场景分别的 JS/CSS minified/gzip 细项及输入图保存在可重建 `.artifacts/consumer-result.json`；不以应用增量替代完整闭包预算。

## 剩余范围

本功能无已确认遗留缺陷。真实操作系统中文输入法全过程、跨浏览器及读屏器仍未实测，TD-20261115-2154-001 已追加验证边界并保持进行中；不能用合成事件代替该专项。Markdown 宿主适配与其余主要组件仍待后续实施，四件套不是全库完成结论。
