# Select 实施结果（v0.0.23）

- 创建时间：2026-11-16 18:29（Asia/Shanghai）。
- 实际执行模型：Codex，基于 GPT-6；完整模型 ID 未提供，沿用计划的 model-unknown。
- 分析/实现范围：WORKTREE，基准 `e0d676f1062e4845341dccc00ab6c9b9b6853b26`。新增Select五文件、022独立例子、消费夹具/浏览器专项/设计/计划与结果；修改包版本/导出、消费类型/SSR、服务/目录映射、首页/离线回归及相关说明。尚未固定为提交，最终hash用 `git log -1 -- packages/core/src/forms/select/Select.tsx` 查询。
- 关联：[计划](PLAN-20261116-018-model-unknown-select.md)、[接口设计](../design/select-20261116-api.md)。

## 完成情况

C023 Select已完成，v0.0.22 → v0.0.23。当前22组件、103组真实例子；其余70规格和Markdown适配尚未实现，不标记持续目标完成。其他组件的设备切换外框仍按TD-20261116-1657-001延期，本次没有推广Switch预览层。

- 原生select/option及HTMLSelectElement ref、事件、name/form/required/disabled/size透传：`packages/core/src/forms/select/Select.tsx:6`、`:24`。无内部值状态、reset监听、自定义菜单或额外运行时依赖。
- 业务key是唯一非空字符串，空字符串保留给可重新选择的空项，默认“请选择”。非法items/键/label/值/placeholder/双来源/缺回调/多选明确拒绝：`Select.tsx:10`、`:18`、`:28`；受控类型及原生size见同目录 `types.ts:6`、`:14`。
- 受控缺失key映射空DOM值，不暗选其他业务项，不通知宿主；同key返回恢复，宿主新选择不会被旧key抢回：`Select.tsx:21`。非受控动态项/reset与普通原生select对照一致。
- outlined/filled、视觉三尺寸、fullWidth、invalid优先级、主题/实例变量、原生appearance、RTL和44px粗指针目标：`packages/core/src/forms/select/style.css:2`、`:31`、`:36`、`:61`。原生size>1及required的列表框差异按标准保留，设计与专项均明确验证。
- 四组真实任务：格式表单、受控周期筛选、动态可用周期、外观/列表框；只用公开入口，在线/离线同源：`examples/basic/022-select.tsx:35`。宽屏左代码右UI、窄屏上下，四视口逐组布局与操作实测。
- 新增包子路径、元数据和真实消费样本；没有根聚合入口、Provider、图标包或跨示例依赖。

## 验证结果

| 项目 | 实际结果 |
| --- | --- |
| `pnpm check` | 通过；严格类型、22组件/94模块/122源码边、92目录/92API/117设计边、15项工具单元与构建/导出 |
| `pnpm verify:consumer` | 通过；真实0.0.23 tgz外部项目离线安装，严格公共类型正反例、全部导出、SSR/hydration产物、依赖隔离/组合唯一/体积检查；独立消费样本与最终022源码逐字一致 |
| SSR边界 | Select新增15项（12非法输入+3正常/空值/size），全部66项通过 |
| Select浏览器专项 | 首轮14/14通过；原生名称/ref、一次事件、外部form、空值/'0'/禁用提交、同步reset/取消、受控拒绝/清空/宿主reset、动态项/原生对照、键盘列表框、样式/RTL/高对比/触控与四视口四组 |
| 全量浏览器 | 27份spec、199/199通过，3.1分钟，退出0；含22份断网file://例子、首页两入口、原有全部组件及Switch设备样板 |
| Headed实际例子 | PC1280×900、移动390×844、PAD820×1180及1180×820均完成四组操作并截图查看；每页4组、JSON提交/一份报告筛选/周期恢复及列表选择正确，无页面横向溢出；sel23及子context已关闭 |
| 包与预算 | Select完整JS+CSS gzip1,669 bytes（JS910/CSS759）≤3,072；22件组合15,491 bytes；tgz35,752 bytes；React外置、gzip level9，包版本一致 |

主要证据：`.artifacts/select-check.log`、`select-consumer.log`、`select-browser.log`、`select-regression.log`、`consumer-result.json`；截图 `.artifacts/select-final-pc.png`、`select-final-mobile.png`、`select-final-pad-portrait.png`、`select-final-pad-landscape.png` 均已实际查看，构建/截图不提交。

## 复核、偏差及边界

实施与计划一致，没有阶段降级或未通过的必要门槛。初次代码自查统一active阴影fallback与既有Surface变量模式；最终自查再次覆盖公开类型/错误、空业务值、受控缺失项、原生列表框、表单/reset、变量隔离、消费闭包和示例独立性，未发现本次范围待修复逻辑问题，最后一轮没有再改实现。

required的单行空项与size>1实际空option、受控表单reset的宿主责任已按[React文档](https://react.dev/reference/react-dom/components/select)和[HTML规范](https://html.spec.whatwg.org/multipage/form-elements.html#the-select-element)核对，并有实际原生对照和浏览器验证。没有以额外私有状态覆盖原生规则。实测Chrome150/React19.3.1/TypeScript5.9.3，四视口/触屏上下文不等同真实iPad系统选择器或跨浏览器认证。

本轮无须新增长期缺陷；真实IME、Markdown及其他设备预览继续原TODO，不复制事项。用户Markdown索引/事件/备忘录与GOAL.md、AGENTS.md保留，不随本计划提交。下一feature从v0.0.24继续，持续推进剩余核心组件；提交为独立中文本地commit，不推送/发布。
