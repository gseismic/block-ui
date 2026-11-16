# 表单基础四组件实施结果

- 创建：2026-11-16 22:54（Asia/Shanghai）。执行模型：Codex，基于GPT-6，完整模型ID未提供。
- 分析/交付范围：WORKTREE；基准 `3c129ba3e5fceea4badf34e62eca3bd0dad00fb3`。本文件为提交前快照，覆盖四组件目录、`internal/utils/decimal.ts`、025至028独立例子、消费与浏览器/工具验证、包导出/目录路由及相关项目文档，尚未固定为新提交。
- [计划](PLAN-20261116-021-model-unknown-form-foundations.md)。四功能完成标准均已验证；每功能分别计0.0.27至0.0.30，实际安装验收包为0.0.30，没有分别发布中间版本。按用户最新要求，本批次收尾后停止，不开始后续组件。

## 完成内容

| 功能 | 结果与实现依据 | 独立例子 |
| --- | --- | --- |
| NumberInput / 0.0.27 | 草稿和已提交值分离、精确min/max/step、受控拒绝、只读与IME；`packages/core/src/forms/number-input/NumberInput.tsx:11`、`:38`、`:71`、`:114`；隐藏表单字段在`:131`。纯十进制解析/步进/显示在`packages/core/src/internal/utils/decimal.ts:28`、`:51`、`:69`。 | `examples/basic/025-number-input.tsx:34`，数量表单、超安全整数步进、金额原值/草稿、状态四组 |
| TimeInput / 0.0.28 | 原生time、秒步长、无时区、显式跨午夜、不裁剪合法越界值；`packages/core/src/forms/time-input/TimeInput.tsx:13`、`:24`。 | `examples/basic/026-time-input.tsx:34`，发送、秒级、夜间窗口、状态四组 |
| FormField / 0.0.29 | 显式render prop、说明去重、错误关联、fieldset/legend与自适应标签；`packages/core/src/forms/form-field/FormField.tsx:6`、`:18`、`:23`、`:35`。 | `examples/basic/027-form-field.tsx:38`，填写、纠错、订阅组、标签布局四组 |
| Form / 0.0.30 | 原生验证/取消与POST回退，FormData保留重复值/File/提交来源，忙碌阻止重复意图，错误定位；`packages/core/src/forms/form/Form.tsx:6`、`:15`、`:23`、`:25`。 | `examples/basic/028-form.tsx:38`，设置提交、错误摘要、宿主确认、文件四组 |

四份API设计与计划同批提交，见[数值](../design/number-input-20261116-api.md)、[时间](../design/time-input-20261116-api.md)、[字段](../design/form-field-20261116-api.md)、[表单](../design/form-20261116-api.md)。包无新增运行时依赖或Provider要求；组件与CSS各自子路径；NumberInput只复用Input/Button及纯工具。当前28组件/127组逻辑示例，92项整体规格尚余64项未实现，Markdown adapter未实现，不能标记整个核心目标完成。

## 审查、修复与计划偏差

实施范围和版本计数符合原计划，集中实现后统一补测试。修复/验证过程保留在忽略目录日志，不另建长期缺陷条目：

1. 类型消费反例发现FormField的联合原生属性允许div漏接fieldset专用disabled，已在div分支显式排除disabled/form/name；严格反例重新通过。NumberInput根ref反例改为结构不相容的button，输入ref独立反例保留，不把TypeScript DOM结构兼容当作组件能承诺的名义类型隔离。
2. 原生select先触发focus再设置全选，格式化金额在focus内立即切换raw会破坏后续替换输入。原实现与同步赋值尝试分别得到末尾追加和前缀追加，均未判定解决。对照已安装Playwright的原生`input.select(); input.focus()`路径及事件/选区记录后，改为微任务等待select完成、映射选区，再通过布局阶段恢复；`NumberInput.tsx:97`、`:102`和`:84`。四视口金额替换、完整精度恢复、Enter/失焦提交和受控拒绝均通过。诊断脚本`.artifacts/number-focus-diagnostic.js`仅本机临时使用。
3. 自查补齐失焦后才结束的IME确认任务及清理、只读越界值不阻止原生Enter。测试`tests/browser/number-input.spec.ts:53`、`:58`覆盖组合/229、迟到compositionend及只读提交。reset尊重宿主取消，待执行任务与组合任务均在卸载清理。
4. 首轮FormField测试把aria-hidden必填星号算进标签原始文本，已改用角色/可访问名称；无修改正确的产品名称。原生POST测试的响应未声明UTF-8，已修正测试响应编码；组件原生导航行为已通过。
5. 示例代码换行和初次漏录Form元数据在首轮消费/架构检查中发现并补齐，未将失败记为通过。最终构建、实际安装消费与263项浏览器对应同一实现；之后仅整理文档、截图和提交。

末轮重新覆盖接口、数值边界、状态来源、原生事件/表单、焦点选区、清理、样式隔离、三端例子与真实导入；本批次范围内未发现待修复的逻辑问题，末轮未再修改实现。

## 验证结果

| 检查 | 结果与证据 |
| --- | --- |
| `pnpm check` | 通过；28组件/119模块/161源码边，92目录/92API/117设计边一致，23工具测试及类型/构建通过；`.artifacts/forms-check-final.log`。其中8项十进制测试包括独立整数分币参照，见`tests/tooling/decimal.test.mjs:1`。 |
| `pnpm verify:consumer` | 实际0.0.30 tgz外部离线安装、严格类型正反例、SSR/hydration、导出/依赖/预算与组合去重通过；`.artifacts/forms-consumer-final.log`、`.artifacts/consumer-result.json`。新增36非法接口与8语义检查，合计既有边界147项，见`tests/consumer/server.tsx:136`。 |
| 焦点修复相关复验 | 10/10通过，10.6秒；`.artifacts/forms-focus-fix.log`。早期失败与取消运行不作为通过依据。 |
| 最终全量浏览器 | **263/263通过，4.4分钟**；`.artifacts/forms-regression.log`。包含本批次36专项、28个离线HTML、首页28项导航及既有组件回归。 |
| 每组件每组例子 | 四组件各四组，在PC1280×900、移动390×844触屏、PAD820×1180/1180×820触屏逐组操作、代码/UI几何、触控尺寸及页面无横向溢出通过；四个新spec的四视口用例与`tests/browser/form-example-devices.ts:8`。 |
| 可视复核 | 四组件各四视口共16张完整页面截图已逐张查看，保持Select布局；`.artifacts/{number-input,time-input,form-field,form}-final-{pc,mobile,pad-portrait,pad-landscape}.png`。使用自己的ff30，子context和CLI浏览器均已关闭。 |
| 交付前文档与预览 | 文档链接/设计一致性及diff空白检查通过。4173四新页面均HTTP200，实际加载脚本与构建字节一致，五项用户文件校验一致；`.artifacts/forms-final-delivery-check.json`。测试53999已关闭，仅保留自己的4173预览。 |

| 完整闭包JS+CSS（React peer外置、minify、gzip level9） | bytes / 门槛 |
| --- | --- |
| NumberInput | 5475 / 8192 |
| TimeInput | 1583 / 3072 |
| FormField | 1411 / 8192 |
| Form | 1370 / 8192 |
| NumberInput+Input+Button，唯一实现/工具/CSS | 5491 |
| 28组件组合 | 21813 |
| 实际0.0.30 tgz | 49725 |

## 边界、保留事项与暂停

仅验证项目锁定的React19.3.1、TS5.9.3、macOS上的Chrome150；触屏模拟不代表实际iPad/Safari认证，真实操作系统IME仍需平台验证。TimeInput使用系统原生时间UI；NumberInput最多1000字符，显示位数0–20，直接FormData读取最后已提交值，reset在事件分发后的任务恢复，受控重置由宿主负责。Form不建立schema或联网、不主动抢摘要焦点，调用方不得嵌套form。

无新增需跨任务跟踪的已确认产品缺陷。原长页面日期hover瞬态根因仍未知，不因本次全量通过宣称根因已消除；原TODO条目与其他组件设备预览延期继续按`docs/TODOS.md`跟踪。本次不调用或执行auto系列skill。

用户原有AGENTS.md、GOAL.md、TODO索引、Markdown条目及备忘录五项保持保护，不随本批次暂存。提交前重新核对分支、暂存区、文档链接与保护校验；本计划单独中文提交，不推送/发布。完成后遵从用户“本组件完成后，先停止”，不开始新计划，交接见`docs/HANDOFF.md`。
