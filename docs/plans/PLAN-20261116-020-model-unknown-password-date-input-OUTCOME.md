# PasswordInput、DateInput 批次实施结果

- 创建：2026-11-16 20:19（Asia/Shanghai）。执行模型：Codex，基于 GPT-6，完整模型 ID 未提供，沿用 model-unknown。
- 对应计划：`docs/plans/PLAN-20261116-020-model-unknown-password-date-input.md`。
- 分析/实现范围：WORKTREE；基准提交 `08c770e0e4254bcc6e3fccf0ac97cc36e9b60cf8`。新增两组件、两份例子、夹具与测试，修改导出、消费/服务脚本和相关文档；本批次最终提交请查询 Git，不把基准当作已固定结果。

## 分功能完成情况与版本

| 功能 | 版本计数 | 完成内容与依据 |
| --- | --- | --- |
| C019 PasswordInput | v0.0.24 → v0.0.25 | Input/IconButton 原生组合、独立受控显隐、固定名称与 aria-pressed；根/输入引用、原生值/事件、表单和选区保留。实现 `packages/core/src/forms/password-input/PasswordInput.tsx:8`、`:31`、`:37`、`:57`、`:62`；联合与部位类型 `packages/core/src/forms/password-input/types.ts:5`、`:6`、`:17`。四组例子 `examples/basic/023-password-input.tsx:33`。 |
| C027 DateInput | v0.0.25 → v0.0.26 | 原生 date 输入、LocalDate/空串、闰年验证、无效约束拒绝、越界合法值保留；无时区转换/裁剪。实现 `packages/core/src/forms/date-input/DateInput.tsx:5`、`:15`、`:19`、`:27`；类型 `packages/core/src/forms/date-input/types.ts:5`、`:9`、`:17`；三尺寸/触屏 `packages/core/src/forms/date-input/style.css:33`、`:62`。四组例子 `examples/basic/024-date-input.tsx:33`。 |

按用户批量指令，先写两件代码与例子，再统一补测试、review/修复；一份批次计划明确包含两份功能实施与验收要求，本结果逐功能记录。两个 feature 分别计数，实际统一打包验收的是 **v0.0.26**，没有声称另行发布或安装验证 v0.0.25。按本计划单独提交一次。当前 24 组件/111 组；其余 68 项设计规格与 Markdown adapter 尚未完成。

## Review、修复与计划偏差

1. 首次严格类型检查发现单独解构 disabled 再传给 Input 会丢失联合约束；保留原生属性联合整体传递，真实包正反例验证通过。没有用 any 或放宽受控回调要求绕过。
2. 首轮 22 项浏览器中 20 通过，两项未过：日期 RTL 预设与原生计算方向不一致，外部密码显隐选区归零。纯 DOM 对照确认日期控件同样在 RTL 容器计算 LTR，断言改为容器方向及原生一致性，未强改日期显示顺序。
3. 密码选区加入原生 select/blur 快照后，进一步对照发现失焦原生输入切回 password 会在同步恢复后清除选区。增加可取消的下一帧恢复；重新聚焦时跳过，恢复不调用 focus。原受控外部场景、正反选区、指针输入焦点、键盘按钮焦点、继续编辑与拒绝变更均通过。实际代码 `packages/core/src/forms/password-input/PasswordInput.tsx:24`、`:31`、`:37`、`:48`、`:69`、`:73`，测试 `tests/browser/password-input.spec.ts:18`、`:37`。
4. 日期 hover 曾偶发未进入 :hover。单项五次通过后整组再现，因此未把单项结果当最终解决；加坐标/命中诊断，成功场景整页已滚动 23659px。最后将单组件检查隔离为仅显示 DateInput 夹具，减少无关组件加载与整库长页滚动影响，并明确鼠标移出/移入和 :hover 断言。整组 22 项通过；这是一项验证稳定性处理，最初瞬态的具体浏览器原因未知，不能声称已证明产品 CSS 缺陷。诊断与阶段失败日志保留。
5. 最后一轮复核覆盖上述两个组件的接口、状态、原生事件/表单、资源清理、样式隔离、独立例子及实际消费；本批次未发现待修复的逻辑问题，最后一轮没有再修改实现。没有新增产品 KNOWN-ISSUES；设备外框延期继续引用 TD-20261116-1657-001。

## 验证结果

| 验证 | 实际结果与证据 |
| --- | --- |
| `pnpm check` | 通过；15 工具、24 组件/102 模块/137 源码边，92 目录/92 API/117 设计边一致，类型和 ESM/CSS 构建通过。`.artifacts/password-date-check-final.log` |
| `pnpm verify:consumer` | 通过真实0.0.26 tgz 外部离线安装、严格类型正反例、103 SSR（本次10+27）、hydration、导出与闭包/组合去重。`.artifacts/password-date-consumer-final.log`；新增边界 `tests/consumer/server.tsx:99`、`:114`。 |
| 全量浏览器 | 223/223 通过，单次3.5分钟，`.artifacts/password-date-regression.log`。随后仅调整日期测试的鼠标命中与夹具隔离，未改组件实现。 |
| 最终专项 | 22/22 通过，19.9秒；`.artifacts/password-date-browser-final.log`。额外日期整组重复验证另记后续事件；旧失败日志不作为通过依据。 |
| 三端每组例子 | 两组件各四组，在PC1280×900、移动390×844触屏、PAD820×1180/1180×820触屏逐组交互、代码/UI几何、44px和页面无横向溢出通过。`tests/browser/password-input.spec.ts:76`、`tests/browser/date-input.spec.ts:71`。 |
| 在线/离线 | 24个目录和离线HTML交互通过。实际4173的Select/Switch/两个新例子均HTTP200，加载脚本与构建字节一致。 |
| 可视复核 | `.artifacts/password-input-final-{pc,mobile,pad-portrait,pad-landscape}.png` 与日期对应四图，共八张headed截图已逐张查看；保持Select风格。自己的pd26与子context均关闭。 |

| 完整体积（React peer外置，minify后gzip level9） | bytes |
| --- | --- |
| PasswordInput（JS1887 + CSS1876，包含依赖） | 3763 / 预算8192 |
| DateInput（JS796 + CSS794） | 1590 / 预算3072 |
| PasswordInput + Input + IconButton，唯一实现/CSS | 3776 |
| 24组件组合 | 17003 |
| 实际0.0.26 tgz | 39147 |

## 交付边界与工作区

仅验证当前 React19.3.1、TS5.9.3、macOS上Chrome150；触屏模拟不是实际iPad/Safari认证。原生日期日历/显示语言由浏览器与系统决定；密码表单reset只重置值，显隐独立，宿主按需同时遮盖。无新运行时依赖、无密码持久化或业务联网；其他组件设备外框继续延期。

五项用户文件与此前保护快照一致：AGENTS.md、GOAL.md、TODO索引、Markdown详情事件与备忘录，均不随本批次暂存。4173原服务消失后已恢复自己的服务，本次只重启核实归属的4173/53999进程以载入新路由，未停止无关服务。当前本地修改待独立提交，未推送/发布；交接记录后续方向，核心总目标继续进行。

## 最终追加验收（2026-11-16 20:24）

隔离日期单组件夹具后，最终两组件专项22/22通过；日期完整七项连续三组共21/21通过（23.4秒），见 `.artifacts/date-isolated-repeat.log`。检查保留原:hover及全部颜色、方向、原生焦点断言，没有放宽结果或延长超时；最初长页面悬停瞬态的具体原因仍未知，隔离后的验证在本次范围内通过。最后只完善结果/索引与交接，组件和例子实现未再变化；设计文档/链接检查通过。上述每功能完成标准已逐项满足，提交前再次检查分支、暂存范围与用户保护文件。

## 用户暂停后的状态（2026-11-16 20:44）

用户明确暂停核心目标，代码与文档保留WORKTREE，尚未暂存、提交或推送，基准HEAD仍为 `08c770e0e4254bcc6e3fccf0ac97cc36e9b60cf8`。未为补录经验重跑程序。隔离后的专项与重复验证已通过；原长页面hover瞬态的根因仍未知，经验事件2026111609保留待验证状态，不把绕过验收写作根因已消除。先前“已完成”指实施与所列验收，不代表已提交或整体核心目标完成；待用户恢复后再进行提交收尾。

## 恢复与提交核对（2026-11-16 21:29）

执行者：Codex，基于 GPT-6，完整模型 ID 未提供。用户已恢复核心开发，并要求今后不再主动调用或执行 auto 系列 skill，本次未调用或执行。分析范围仍为 WORKTREE，基准 `08c770e0e4254bcc6e3fccf0ac97cc36e9b60cf8`。

复核两组件实现、原生输入属性联合、选区资源清理及日期约束，未发现新增待修复问题。228 个构建产物、独立例子和消费夹具文件与实际验收的外部安装快照字节一致；包配置解析后完全一致（pnpm 打包仅改变 JSON 格式），实际版本为 0.0.26。既有全量223、最终专项22和日期重复21通过记录继续适用，不为无实现变化重复扩大测试；此次恢复只更新文档并核对提交范围。AGENTS.md、GOAL.md、Markdown TODO及备忘录等五项用户内容单独校验保护，不随批次暂存。提交按本计划单独完成，未推送或发布。
