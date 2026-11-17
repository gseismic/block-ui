# Review 报告：Card、SearchField、Popover、Dialog、Tooltip

- 创建时间：2026-11-17 07:04（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6；环境未提供可核实的完整模型 ID，文件标识使用 `model-unknown`。
- 分析范围：提交 `54efdfc7d6976ad060c564582574ce434cc92b55`。审查 Card、SearchField、Popover、Dialog、Tooltip 的实现、类型、样式、组件元数据与对应测试，并读取相关浮层行为模块。当前工作区的 Choice/Menu 未提交改动不在审查范围内；本报告结论基于上述提交，不代表这些未提交改动已被检查。
- 方法与限制：静态代码审查；未运行测试、构建或真实浏览器/触屏验收。

## 结论

发现 4 项需要处理的问题，均为 P2；集中在 Tooltip 的输入方式/关闭协调，以及 Popover 的关闭回调和箭头定位。Card、SearchField、Dialog 本次未发现有充分依据的代码缺陷。SearchField 的真实操作系统 IME 验收仍是已有测试覆盖缺口，见 `docs/todos/TD-20261115-2154-001-composite-samples.md`，不作为本次新缺陷。

## 发现

### P2：Tooltip 在焦点离开时会忽略仍然有效的悬停

- 触发条件：指针仍悬停在 Tooltip 触发器上时，用户把键盘焦点移到其他元素。
- 影响：Tooltip 的 `onBlur` 在 `hovered` 为真时不会关闭，但共享的 focus-out 监听器仍会直接关闭它。指针没有再次进入触发器时，Tooltip 会继续隐藏，直到下一次 pointer-enter。
- 依据：`Tooltip.tsx:19-24` 同时维护焦点与悬停状态；`use-dismiss-layer.ts:21` 的 focus-out 关闭不读取这两个状态。
- 建议：让 Tooltip 的关闭决策统一检查焦点和悬停状态，避免共享层在仍悬停时关闭提示。

### P2：触屏激活在部分浏览器上仍会因获得焦点而打开 Tooltip

- 触发条件：触屏点击使按钮获得焦点的浏览器环境。
- 影响：虽然 `Tooltip.tsx:23` 忽略 `pointerType === 'touch'` 的 pointer-enter，`Tooltip.tsx:21` 仍会在任何 focus 上立即打开提示，触屏点击因而可能打开覆盖内容的 Tooltip。这不符合设计中默认不因触屏点击强制开启的约定。
- 依据：`docs/design/overlay-20261117-api.md:18`；当前 `tests/browser/overlay-foundations.spec.ts:39-45` 覆盖键盘焦点和鼠标悬停，没有触屏激活场景。
- 建议：区分键盘焦点与触屏激活，并为触屏点击补充验收。

### P2：Popover 受控拒绝关闭时，一次外部点击可能发出两次关闭回调

- 触发条件：受控 Popover 的 `onOpenChange` 拒绝把 `open` 设为 `false`，用户点击一个外部可聚焦元素。
- 影响：`pointerdown` 先报告 `outside`；因为受控状态仍为打开，后续 `focusin` 又报告 `focus-out`。宿主可能对一次操作执行两次关闭处理，且最后收到的原因会变成 `focus-out`。
- 依据：Popover 默认同时启用 `closeOnOutside` 和 `closeOnFocusOut`（`Popover.tsx:9-17`）；共享监听分别在 `use-dismiss-layer.ts:20-21` 调用关闭回调；受控状态仍打开时 `use-open-state.ts:18-21` 会继续报告关闭意图。
- 建议：对同一次外部交互合并关闭意图，保留一个稳定的关闭原因。现有受控拒绝用例覆盖内容内关闭，没有覆盖外部点击。

### P2：Popover 箭头位置没有跟随触发器对齐

- 触发条件：启用 `arrow`，并使用居中、`*-end` 对齐，或面板因视口避让发生偏移。
- 影响：箭头仍固定在面板左侧 16px，可能不再指向触发器，造成位置关系误导。
- 依据：Popover 定位支持多种对齐并可能翻转/避让（`use-anchored-layer.ts:19-28`）；箭头样式只固定了 left/top/right 偏移，没有根据触发器位置计算（`popover/style.css:11-14`）。
- 建议：根据触发器与面板的实际位置计算箭头偏移，并为居中、end 对齐及避让后的结果添加用例。

## 未发现明确问题的组件

- **Card**：本次阅读了内容区域渲染、标题/说明关联、部位样式和对应浏览器用例，未发现有足够证据的功能缺陷。
- **SearchField**：本次阅读了受控/非受控值、表单重置、原生约束和 Enter/IME 合成事件处理，未发现明确代码缺陷。真实系统输入法流程仍未验收，见上述既有 TODO。
- **Dialog**：本次阅读了原生模态打开/关闭、焦点和滚动锁、关闭意图处理及对应例子用例，未发现有足够证据的功能缺陷。

## 验证空白

- 本次未运行测试；报告中的问题来自代码路径审查，不是运行时复现结果。
- 尚无本次对 Tooltip 触屏焦点、悬停中焦点离开、Popover 受控外部拒绝关闭及箭头避让的浏览器验证结果。
- 本报告没有覆盖 TODO 测试缺口清单中的其余组件。
