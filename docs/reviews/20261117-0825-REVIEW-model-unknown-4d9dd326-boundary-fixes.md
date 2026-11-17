# Review：选择重置、模态协调、上传禁用与数值展示边界

- 创建时间：2026-11-17 08:25（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6；环境未提供可核实的完整模型 ID，使用 `model-unknown`。
- 分析版本：`4d9dd326d58d6946339ff9918dd47e325e3ebf0b`。
- 范围：会话中上一轮 Review 的 6 项发现，以及对应共享行为、组合组件与验证路径。不是全仓库审查。已有未提交文档和未跟踪 AGENTS.md、GOAL.md、docs/memo/、旧 Review 不属于本次修改范围。
- 方法：本轮已逐项读取当前实现与现有测试；下列代码路径均仍存在。先前 Review 报告了浏览器复现，本轮定向复现和修复结果将另追加，不能将此前通过的检查当成本轮验证。

## 已确认的代码问题

1. **P2：取消表单 reset 后仍恢复默认选择。** `packages/core/src/internal/behavior/use-choice-form.ts:11` 使用微任务读取 `defaultPrevented`；原生 form 监听器可能在 React 根节点的委托 `onReset` 之前执行。Combobox / MultiSelect 非受控业务值和搜索词会被恢复，违背宿主取消语义，FormData 也随之改变。应在事件完整分发后的任务中检查，并清理卸载后的任务。既有测试只覆盖未取消的重置。
2. **P2：同时挂载的嵌套模态窗以父窗为顶层。** `packages/core/src/internal/behavior/use-modal.ts:13` 直接在子组件先运行的 layout effect 中调用 `showModal()`；`packages/core/src/internal/behavior/use-dismiss-layer.ts:18` 同样按 effect 顺序追加关闭层。两个 `defaultOpen` Dialog 同时挂载时，父窗最后打开/登记，第一次 Esc 会关闭父窗，内窗可能隐藏但仍保持 open 和滚动锁。应协调原生打开顺序和共享登记顺序，均保证父先子后，并保留逐层回焦与资源释放。
3. **P2：一次遮罩点击同时关闭 Popover 和外层 Dialog。** `packages/core/src/overlay/dialog/Dialog.tsx:29` 只记录几何位置；`:30` 在 click 独立发出 outside，不考虑 pointerdown 开始时哪一层拥有本次交互。Popover 已在 pointerdown 处理关闭后，Dialog 又关闭。应让遮罩沿用共享层的指针归属，同时保留按下/释放均在遮罩才关闭的行为。
4. **P2：祖先 fieldset 的禁用不能阻止拖放。** `packages/core/src/forms/file-upload/FileUpload.tsx:19` 及 `:26`、`:28`、`:29` 仅检查组件 `disabled` prop；放入 `<fieldset disabled>` 时原生输入/按钮禁用，drop 仍会报告文件。应统一读取文件 input 的实际 `:disabled` 状态，覆盖选择、拖入反馈和接收入口，并尊重首个 legend 的原生例外。
5. **P2：compact 小数双重舍入。** `packages/core/src/internal/utils/format-number.ts:71` 先经 `formatDecimal(..., 0)` 舍入整数，再交 Intl 做摘要舍入。`1234.5` / en-US / fractionDigits=2 被显示为 `1.24K`，应为 `1.23K`。应让最终格式化接收原始精确小数，避免转换为 Number；还需保留超浮点范围输入的准确显示。
6. **P2：PriceText 变量映射依赖 CSS 导入顺序。** `packages/core/src/data/price-text/style.css:2` 与基础 `.bu-number-text` 优先级相同。先导入派生 CSS、再导入基础 CSS 时，esbuild 去重后的基础规则会覆盖映射，公开 `--bu-price-text-fg` 失效。应使用同一实例的基础类与派生类提高映射优先级，并验证两种导入顺序及实例隔离。

## 修复与复审安排

先保存报告，再按 `docs/plans/PLAN-20261117-013-model-unknown-review-boundaries.md` 修复；以真实安装包的交互回归、精确数值工具测试和必要静态/消费检查验证。最后从实际修改结果复审全部 6 项及相关关闭/回焦/清理行为；结果追加于本报告和对应 OUTCOME。未执行的完整设备、浏览器和读屏矩阵不记为通过。

## 2026-11-17 08:31：基线定向复现与相邻发现

- 模型：Codex，基于 GPT-6，完整 ID 未提供。基线源码仍为上述完整提交；新增测试和夹具处于 WORKTREE。未修复包 v0.0.61 已重新构建、真实安装与严格消费检查通过，日志 `.artifacts/review-boundaries-20261117/baseline-{build,consumer}.log`。
- 新增 12 项浏览器边界用例在未修复包上 10 项失败、2 项通过（1.1 分钟）：两类取消 reset 均错误恢复默认；内窗未获得焦点且无法交互，相关两项失败同属嵌套初始化问题；两种内浮层关闭策略均出现 `popover:outside,dialog:outside`；禁用上传区域仍接受 dragenter；先派生后基础 CSS 时红色变为父级蓝色；compact 可见值为 `1.24K`。反向 CSS 顺序和首个 legend 原生例外通过。日志 `baseline-browser.log`。独立数值工具回归也复现 `1.24K` 与 `1.23K` 的差异，见 `baseline-number.log`。
- **补充 P2：遮罩按下取消仍然关闭。** 同版本 `packages/core/src/overlay/dialog/Dialog.tsx:29` 在调用宿主 `onPointerDown` 后未读取 `event.defaultPrevented`。宿主取消遮罩按下后仍在 click 收到 `dialog:outside`。这是第 3 项同入口的另一处事件仲裁缺陷；纳入已计划的宿主事件取消验证与修复，不扩大至其他组件。
- 首轮源码修复已完成，后续重新安装包和定向回归的结论另记录；以上失败均为修复前证据。

## 2026-11-17 08:34：第二轮复审

- 模型同上；WORKTREE 基准仍为 `4d9dd326d58d6946339ff9918dd47e325e3ebf0b`。第一轮 `pnpm check`（33 项工具）与真实安装消费验证通过，原有相关例子及新增边界共 47 项 Chrome 回归通过（50.5 秒），见 `check.log`、`consumer.log`、`browser.log`。
- **发现本轮 CSS 修复的一处回归，继续修复。** 把 PriceText 的全部声明一起提高到组合选择器，会把公开 `--bu-price-text-fg` 的实例重置规则也提高优先级，压过宿主后置单类样式。已用两种 CSS 导入顺序复现：宿主 `.boundary-price-custom` 设置绿色，实际仍为父级蓝色，见 `css-review-before.log`（2 项失败）。
- 修正方案：公开变量的重置仍留在 `.bu-price-text`；仅内部 `--bu-number-text-fg` 映射使用 `.bu-number-text.bu-price-text`。这样同时保留导入顺序稳定性、实例隔离和宿主 className 定制。此轮尚不能宣称最终无问题。

## 2026-11-17 08:38：第三轮复审

- 第二轮修正后，33 项工具、真实安装消费及 16 项边界/数值浏览器补验通过（11.6 秒）。CSS 外部类定制、两种导入顺序和原六类边界均通过。
- **发现模态初始化修复的重入问题，继续修复。** WORKTREE `packages/core/src/internal/behavior/use-modal.ts:19` 激活祖先时，原生初焦可触发宿主同步更新内窗 `initialFocusRef`。三层同时打开时，旧内窗回调恢复执行后无条件删除同一元素的新登记，使内窗未打开。公开入口夹具已复现内窗和更新后的焦点不可见，见 `modal-reentrant-before.log`（1 项失败）。
- 修正方案：祖先激活完成后，再次检查当前回调是否仍有效且仍为该元素的最新登记，再删除自己的待执行项。保留新版登记及其取消清理；继续执行完整约定范围的最终复审与相关回归。

## 2026-11-17 08:41：最后一轮结论

- 模型同上；修复版本为 WORKTREE，基准 `4d9dd326d58d6946339ff9918dd47e325e3ebf0b`。本轮从修改后的实际源码重新覆盖全部 6 项与相邻取消语义，复核受控拒绝、逐层关闭/回焦、任务取消/重入、滚动锁、上传入口一致性、精确舍入以及样式定制/隔离。该轮没有再修改受审代码或测试。
- 原 6 项及补充的遮罩按下取消问题均已修复；第二、三轮发现的修复回归也已消除。依据分别为 `packages/core/src/internal/behavior/use-choice-form.ts:13`、`packages/core/src/internal/behavior/use-modal.ts:19` 和 `:20`、`packages/core/src/internal/behavior/use-dismiss-layer.ts:20` 和 `:29`、`packages/core/src/overlay/dialog/Dialog.tsx:29`、`packages/core/src/forms/file-upload/FileUpload.tsx:18`、`packages/core/src/internal/utils/format-number.ts:74`、`packages/core/src/data/price-text/style.css:4`。
- 最终 `pnpm check` 全部通过（33 项工具），`pnpm verify:consumer` 的真实安装/严格类型/SSR/58 组件依赖隔离及预算通过，相关 7 个 spec 共 **48 项 Chrome 回归通过，42.3 秒**。证据为 `.artifacts/review-boundaries-20261117/{check-final,consumer-final,browser-final}.log`；新增 13 项边界用例和原有 35 项相关用例均来自真实安装包。
- **本次审查范围内未发现待修复的逻辑问题。** 这是本次范围和必要验证下的结论；未执行全仓库浏览器回归、完整浏览器/设备矩阵及读屏认证。超出运行时 Intl 小数字符串范围的 compact 值采用精确标准显示，避免 Infinity；整数仍使用 BigInt。
- [实施结果](../plans/PLAN-20261117-013-model-unknown-review-boundaries-OUTCOME.md)。维持 v0.0.61，无新公共 props、运行时依赖或待长期跟踪的确认缺陷；原有用户文档改动保留，不推送/发布。
