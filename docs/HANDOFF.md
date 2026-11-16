# block-ui 开发交接

- 更新时间：2026-11-16 21:10（Asia/Shanghai）。
- 记录者：Codex，基于 GPT-6，完整模型 ID 未提供。
- 分析范围：WORKTREE；基准及当前 HEAD：`08c770e0e4254bcc6e3fccf0ac97cc36e9b60cf8`。
- 本次根据用户“先写交接文档”整理当前状态，未修改组件、重跑原测试、暂存、提交或推送。

## 1. 用户最新指令与持续约束

用户已经明确“继续完成工作”，随后要求先写交接文档；此前暂停已被最新继续指令撤销。本文件优先于历史交接中的暂停或旧范围说明。

**今后不再主动调用或执行任何 auto 系列 skill。** 不运行其流程，不自动写入相关经验或技能目录。此次交接未调用、读取或执行这些 skill。项目自身要求的功能计划、实施结果、版本记录与交接仍继续遵守。

- 每个功能实施前保存计划，实施后保存对应 OUTCOME；两者齐全、相关验证通过后才能提交。每完成一个计划，按该计划范围单独提交，提交正文包含计划、结果及新增设计文档路径。
- 每新增或更新一个 feature，版本末位加一，不自动进位；同一 feature 的修复和测试不重复计数。允许批量实现几个组件后统一编写测试和回归。
- 后续普通示例沿用 `http://127.0.0.1:4173/select` 的任务分组、宽屏左代码右 UI、窄屏上下排列风格。
- 各组件自适应 PC、移动端、PAD；各有独立真实场景例子，验证 PC1280×900、移动390×844触屏、PAD820×1180和1180×820触屏。
- 只有 Switch 保留设备外框样板：PC/移动/PAD切换、代码在设备外、PAD横竖同时显示并保持状态。其他组件设备切换预览按用户要求延期，见 TD-20261116-1657-001。
- 先全文读取 GOAL.md；没有用户明确的目标文件修改授权，不得修改该文件。不覆盖用户改动，不批量暂存，不自动发布或强推。

目标工具查询仍显示 `paused`，而用户已明确恢复工作；现有目标工具没有恢复为 active 的参数。本次未创建替代目标，也未把整体目标标为完成。后续按最新用户指令衔接，不用历史暂停段落覆盖最新授权。

## 2. 项目背景与阅读入口

项目是独立自包含 React 组件集合，普通 React API 优先，尽量减少运行时依赖和单组件导入体积。L0为纯工具/类型、L1为按需交互能力、L2为基础视觉、L3为组合、L4为场景区块；源码按功能域组织，禁止向上依赖和循环。React19是唯一 peer，没有第三方运行时 dependencies，没有根聚合 runtime 或必需 Provider。

组件采用 types、实现、index、style.css、component.meta.json 五文件结构；ESM相对导入使用 `.js`。公开组件与CSS各有子路径，主题CSS可选。组件根重置实例变量，语义主题继续继承；部位覆盖保持各自类型约束。生成物在 `.artifacts/`、`packages/core/dist/`、`examples/html/`，不提交。

优先阅读：

1. `GOAL.md`、`AGENTS.md`。
2. [README](../README.md)、[扩展指南](../CONTRIBUTING.md)、[独立例子索引](../examples/basic/README.md)。
3. [组件体系详细设计](design/component-system-20261115-detailed-design.md)：完整92项目录、传统React API及当前实施增量；[依赖设计](design/component-dependencies-20261115-overview.md)。
4. [Markdown协议](design/markdown-components-20261115-protocol.md)：可选单向适配设计，尚未实施，不能声称已接入用户读写器。
5. [计划索引](plans/INDEX.md)、[TODO索引](TODOS.md)。

历史里“两组件止步”“完成ButtonGroup后暂停”“全面补设备框”等安排均已被后续用户指令替代；不能据此缩减当前核心开发范围或推广其他组件设备框。

## 3. 当前交付与提交状态

| 项目 | 当前事实 |
| --- | --- |
| 分支 | `main` |
| 最新本地提交 | `08c770e0e4254bcc6e3fccf0ac97cc36e9b60cf8`，收紧Switch页首并统一后续示例约定（v0.0.24） |
| 已提交版本 | v0.0.24；Switch页首同视口外框356→164px，相关43项回归已通过 |
| 工作区版本 | `packages/core/package.json:3` 为0.0.26；PasswordInput计v0.0.25、DateInput计v0.0.26；实际统一安装验收包为0.0.26，没有单独发布或安装验收0.0.25 |
| 当前实现规模 | 24组件、111组逻辑示例；源码图24组件/102模块/137边 |
| 完整设计规模 | 92组件/92 API映射/117设计边；尚有68项规格及Markdown adapter未实现，整体目标未完成 |
| 暂存区 | 空；当前批次尚未提交或推送 |

已实现组件：Button、IconButton、ButtonGroup、Link、Icon、Text、Heading、Stack、Grid、Divider、Card、Image、Avatar、Badge、Tag、Input、Textarea、PasswordInput、Checkbox、RadioGroup、Switch、Select、DateInput、SearchField。NumberInput尚未实现。

### 待提交批次：计划020

- [计划](plans/PLAN-20261116-020-model-unknown-password-date-input.md)、[实施结果](plans/PLAN-20261116-020-model-unknown-password-date-input-OUTCOME.md)。计划分别列明两功能的实施和验收，允许统一测试，按本批次计划独立提交一次。
- [密码接口设计](design/password-input-20261116-api.md)、[日期接口设计](design/date-input-20261116-api.md)。
- 当前代码与结果已完成实施和所列验证，先前因用户暂停尚未提交；现在用户已恢复，提交收尾是下一步。

PasswordInput复用Input/IconButton，不复制密码值，显隐可受控或非受控；原生输入属性与事件、组合根ref/inputRef分开。入口 `packages/core/src/forms/password-input/PasswordInput.tsx:8`，输入和按钮分别在`:57`、`:62`；值与显隐联合在 `packages/core/src/forms/password-input/types.ts:5`、`:6`、`:17`。原生select监听及清理在实现`:31`，布局恢复和可取消下一帧补偿在`:37`、`:48`。指针操作保留已有输入焦点，键盘操作保留按钮焦点；原生reset只重置值，显隐按宿主需要另外控制。

DateInput使用原生input type=date，固定四位年YYYY-MM-DD或空串，不转换时区、不裁剪合法越界值。闰年和日期校验 `packages/core/src/forms/date-input/DateInput.tsx:5`，接口约束`:19`，原生输入`:27`；入口`:15`。非法日期/约束明确拒绝，原生validity负责required/range/step。

两个独立例子均各四组，入口 `examples/basic/023-password-input.tsx:33`、`examples/basic/024-date-input.tsx:33`，保持Select风格；在线、离线同源构建。真实消费SSR新增边界在 `tests/consumer/server.tsx:99`、`:114`，组合去重检查在 `scripts/verify-consumer.mjs:136`。

## 4. 已执行的验证、证据与限制

| 验证 | 结果 | 证据 |
| --- | --- | --- |
| `pnpm check` | 类型、构建、15工具、24/102/137源码图、92/92/117设计一致性通过 | `.artifacts/password-date-check-final.log` |
| `pnpm verify:consumer` | 实际0.0.26包外部离线安装、严格消费类型正反例、103 SSR、导出/隔离/组合去重/预算通过 | `.artifacts/password-date-consumer-final.log`、`.artifacts/consumer-result.json` |
| 全量浏览器 | 223/223通过，3.5分钟 | `.artifacts/password-date-regression.log` |
| 最终两组件专项 | 22/22通过，19.9秒 | `.artifacts/password-date-browser-final.log` |
| 日期完整七项重复三组 | 21/21通过，23.4秒 | `.artifacts/date-isolated-repeat.log` |
| 最后设计/链接检查 | 通过 | `.artifacts/password-date-design-final.log` |
| 可视复核 | 两组件各PC/移动/PAD横竖屏共八张headed截图已逐张查看，无页面横向溢出；pd26及子context已关闭 | `.artifacts/password-input-final-*.png`、`.artifacts/date-input-final-*.png` |

密码原生表单/焦点/选区/受控拒绝见 `tests/browser/password-input.spec.ts:6`、`:18`、`:29`、`:37`，四视口逐组见`:76`。日期表单/原生约束/reset/状态/方向对照见 `tests/browser/date-input.spec.ts:10`、`:18`、`:28`、`:47`，无时区与四视口例子见`:58`、`:71`。

223全量发生在日期测试隔离前；之后只调整日期测试的指针命中及夹具隔离，核心组件和例子没有再改。最终22专项和日期21重复结果对应隔离后的测试。不要把旧失败日志或单项五次通过当成最终验收，也不要声称223全量覆盖了所有最后测试代码。

恢复后只读核对发现，当前编译产物、全部TSX例子和消费夹具与此前实际安装验收快照均无内容差异，当前包版本与报告版本均为0.0.26。中断后没有重新运行原验证；后续有代码变化时再执行相关必要检查。

| 完整体积（React peer外置，minify后gzip level9） | bytes |
| --- | --- |
| PasswordInput：JS1887+CSS1876，包含依赖 | 3763 / 预算8192 |
| DateInput：JS796+CSS794 | 1590 / 预算3072 |
| PasswordInput+Input+IconButton | 3776 |
| 24组件组合 | 17003 |
| 实际0.0.26 tgz | 39147 |

只验证React19.3.1、TS5.9.3、macOS12上的Chrome150；触屏模拟不是实际iPad/Safari认证。Node24.14.1、pnpm12.3.4、Playwright1.65.1，浏览器使用系统Chrome。

### 需要保留的诊断边界

- 外部密码显隐的选区问题已用纯DOM对照复现：失焦输入切回password后会在同步恢复之后清除选择，当前以可取消的下一帧补偿处理，原场景和焦点验证已通过，不能用重新聚焦输入代替保留按钮焦点。
- 日期在RTL父容器中计算LTR，同容器纯原生date也计算LTR。当前断言检查父方向和原生一致性，没有强改日期内部顺序，不据此推断所有浏览器行为。
- 整库长页面曾偶发hover后未进入:hover，原瞬态根因未知；单项五次通过后整组曾再现。现在日期单组件检查只显示自身夹具，保留真实:hover及完整颜色断言，隔离后22/21通过。成功场景中的长页滚动数据不是失败瞬间证据；原长页面问题仍待验证，不描述为已证实产品CSS缺陷或已彻底消除根因。本次不再触发任何auto记录流程。

## 5. 工作区边界与提交范围

### 本批次实现及文档

- 修改：`packages/core/package.json`、`scripts/serve-fixture.mjs`、`scripts/verify-consumer.mjs`。
- 修改：`tests/consumer/Fixture.tsx`、`client.tsx`、`server.tsx`、`types.tsx`；`tests/browser/demo-home.spec.ts`、`offline-examples.spec.ts`。
- 修改：`README.md`、`CONTRIBUTING.md`、`examples/basic/README.md`、`docs/HANDOFF.md`、`docs/plans/INDEX.md`、`docs/design/component-system-20261115-detailed-design.md`。
- 新增：`packages/core/src/forms/password-input/`、`packages/core/src/forms/date-input/` 的五文件。
- 新增：`examples/basic/023-password-input.tsx`、`024-date-input.tsx`。
- 新增：`tests/consumer/PasswordInputFixture.tsx`、`DateInputFixture.tsx`；`tests/browser/password-input.spec.ts`、`date-input.spec.ts`。
- 新增：计划020及OUTCOME、两份API设计，路径见第3节。

### 用户已有内容，不随批次暂存

用户已有修改：`docs/TODOS.md`、`docs/todos/TD-20261115-2154-002-markdown-integration.md`。用户未跟踪文件：`AGENTS.md`、`GOAL.md`、`docs/memo/`；本次额外观察到`.AGENTS.md.swp`，不读取、清理或提交该编辑临时文件。

21:05核对，AGENTS.md、GOAL.md、TODO索引、Markdown详情和`docs/memo/20261116-0115-markdown-realtime-styling.md`与原保护快照均一致。本次交接只修改本文件。不能使用`git add .`或回滚这些用户内容。

提交前重新检查分支、暂存区和必要验证，只暂存本批次范围；提交正文须包含计划020、OUTCOME、两份设计的项目根相对路径。报告实际commit ID，不将本地提交说成已推送。当前没有新commit、push或发布。

## 6. 当前预览服务与运行方式

交接时已核实以下为本会话启动的服务，当前仍监听；再次操作前仍须重新核实PID和命令归属。

| 地址 | PID | 命令 |
| --- | --- | --- |
| `http://127.0.0.1:4173` | 35713 | `node scripts/serve-fixture.mjs --port=4173` |
| `http://127.0.0.1:53999` | 33459 | `node scripts/serve-fixture.mjs --port=53999` |

本轮实际请求4173上的`/select`、`/switch`、`/password-input`、`/date-input`、`/fixture`均返回HTTP200。没有停止或重启服务；不要停止无关或用户另开的进程。静态服务白名单在 `scripts/serve-fixture.mjs:13`，新组件增加路由后需要重载自己拥有的服务。

根目录命令：`pnpm check`、`pnpm verify:consumer`、`pnpm test:browser`；完整流程`pnpm verify`。已有4173服务时不能直接启动默认配置抢端口；当前忽略目录配置`.artifacts/playwright-current.config.ts`使用53999并关闭自动webServer，需先确认服务可用。完整浏览器与headed检查串行进行，CLI会话名用短名，结束只关闭自己的会话。

独立离线HTML从TSX生成：`pnpm examples:build`；当前`examples/html/index.html`及24份单文件HTML已生成但不提交。新环境使用项目已锁定依赖，不能把生成目录当成源码。

## 7. 剩余工作与建议接续顺序

1. 用户已恢复工作，先完成计划020的提交收尾。当前无需重做两个已实现组件，也不要重复计版本；核对工作区和验证有效性后按原计划独立中文提交。
2. 下一批从v0.0.27、当天计划021开始，创建前检查编号。C018 NumberInput仍是缺口；设计需要保留DecimalString编辑草稿及精确约束，不能用JS number格式化偷换契约。可结合C030 TimeInput、C032 FormField等常用项按明确范围继续。
3. 每功能先计划/自查，允许批量代码之后统一写测试；每组例子覆盖PC、移动和PAD，沿用Select风格；自查、修复、复验后保存结果并提交，不为已通过且无新变化的代码反复扩大测试。
4. Markdown adapter尚未实现。真实宿主路径、live-markdown版本/扩展入口、流式complete、稳定节点映射、动作和写回事务等仍需实际证据，不能按网上同名项目猜接入。
5. 保留原TODO事项：Card/SearchField收口条目TD-20261115-2154-001的索引状态仍为进行中，后续根据原详情核对，不自动覆盖；Markdown为TD-20261115-2154-002；其他组件设备框延期为TD-20261116-1657-001。当前没有KNOWN-ISSUES索引文件，不预造空目录或把未证实猜测登记成产品缺陷。

历史设计、计划和验证入口保留在[计划索引](plans/INDEX.md)及Git历史。本次整理前的未提交交接稿临时备份于`.artifacts/handoff-before-1794834604376.md`（忽略目录，不属于提交产物）。
