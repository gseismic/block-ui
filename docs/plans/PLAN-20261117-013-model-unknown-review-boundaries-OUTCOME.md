# 结果：Review 六项边界缺陷修复

- 创建时间：2026-11-17 08:41（Asia/Shanghai）。
- 实际执行模型：Codex，基于 GPT-6；环境未提供可核实的完整模型 ID，使用 `model-unknown`。
- 修复版本：WORKTREE，基准 `4d9dd326d58d6946339ff9918dd47e325e3ebf0b`。本文件是独立提交前的验证快照，实际 commit 在最终回复中报告。
- [计划](PLAN-20261117-013-model-unknown-review-boundaries.md)；[Review 与循环复审记录](../reviews/20261117-0825-REVIEW-model-unknown-4d9dd326-boundary-fixes.md)。

## 完成情况

原 6 项已修复，并修复同一遮罩入口对宿主 pointerdown 取消的忽略。修复中发现的 CSS 外部类定制回归及模态初始化重入回归也已通过定向失败用例确认、修正并复验。最后一轮覆盖全部约定范围，没有再修改受审代码/测试，未发现待修复逻辑问题。

| 范围 | 最终行为与代码依据 |
| --- | --- |
| 选择重置 | 等 reset 完整分发后检查取消，清理未执行任务；`packages/core/src/internal/behavior/use-choice-form.ts:13` |
| 嵌套模态初始化 | 同批祖先先开、后代后开；原生聚焦后检查卸载，祖先激活后重验登记身份，保留最新初焦配置；`packages/core/src/internal/behavior/use-modal.ts:19`、`:20`、`:26` |
| 顶层与遮罩 | 嵌套关闭层保持祖先在前；捕获 pointerdown 的顶层归属，Dialog 不在后续 click 级联关闭，尊重宿主取消并保留拖动边界；`packages/core/src/internal/behavior/use-dismiss-layer.ts:20`、`:29`，`packages/core/src/overlay/dialog/Dialog.tsx:29` |
| 上传禁用 | 选择、拖放反馈与接收统一检查原生 input 的 `:disabled`，保留 fieldset 首个 legend 的原生例外；`packages/core/src/forms/file-upload/FileUpload.tsx:18` |
| compact 精度 | 原始小数直接进入 Intl 最终舍入，不经 Number；整数仍为 BigInt，超出字符串运行时范围时显示精确标准值；`packages/core/src/internal/utils/format-number.ts:74` |
| PriceText 样式 | 只提高内部映射优先级，公开变量的重置仍是单类规则，保留导入顺序稳定性、实例隔离和外部类定制；`packages/core/src/data/price-text/style.css:2`、`:4` |

上述 7 个源码文件、新增 `tests/consumer/ReviewBoundaryFixture.tsx`、`tests/browser/review-boundaries.spec.ts`、更新的 `tests/tooling/number-format.test.mjs` 以及计划/结果/Review/索引构成本次改动。未新增组件、公共 props 或依赖，包版本保持 v0.0.61；不重复计算既有 feature 的修复版本。

## 实际验证

| 检查 | 结果 | 本机证据 |
| --- | --- | --- |
| 修复前真实安装 | 原源码包重新构建与消费验证通过 | `.artifacts/review-boundaries-20261117/baseline-{build,consumer}.log` |
| 修复前边界复现 | 12 项浏览器中 10 项预期失败、2 项通过；数值工具新断言失败，确认原问题 | 同目录 `baseline-browser.log`、`baseline-number.log` |
| 首轮修复回归 | 33 工具、真实消费、47 项 Chrome 通过；后续复审另发现两处修复回归并继续处理 | `check.log`、`consumer.log`、`browser.log`；`css-review-before.log`、`modal-reentrant-before.log` |
| 最终 `pnpm check` | 类型、架构、设计、33 工具和构建全部通过 | `check-final.log` |
| 最终 `pnpm verify:consumer` | 真实 v0.0.61 离线安装、严格类型、SSR、导出、58 组件隔离/依赖和预算通过 | `consumer-final.log`、`.artifacts/consumer-result.json` |
| 最终 Chrome | 7 个 spec 共 48/48 通过，42.3 秒；13 个新增边界用例与 35 个原有相关用例 | `browser-final.log` |

Chrome 实际命令为 `pnpm exec playwright test -c .artifacts/review-boundaries-20261117/playwright.config.ts`，选择 `review-boundaries.spec.ts`、`choice-and-menu.spec.ts`、`overlay-foundations.spec.ts`、`overlay-review.spec.ts`、`modal-compositions.spec.ts`、`file-upload.spec.ts` 和 `numeric-display.spec.ts`。夹具使用真实临时安装包，CSS 两种导入顺序均由 esbuild 实际组合。临时配置沿用仓库 Chrome 配置，仅使用独立 53999 端口和 2 秒断言超时；测试服务已随测试结束退出，未停止/重启原有服务。

## 计划偏差与剩余边界

- 仅补充了同入口的宿主按下取消，以及修复过程中发现的两处回归；没有扩大至其他组件或新功能。
- 未执行全仓库浏览器回归、完整跨浏览器/设备矩阵或读屏认证，不把触屏模拟当成真实设备认证；已有扩展验证待办保持原状态。
- 无遗留待修复的确认缺陷，因此不为本次已解决问题机械创建 KNOWN-ISSUES/TODO。超范围精确小数的 compact 标准显示是避免错误数值的回退路径，已明确测试。
- 保留用户已有 docs/HANDOFF.md、docs/TODOS.md、Markdown TODO、AGENTS.md、GOAL.md、docs/memo/ 和旧 Review；提交仅包含本计划改动，不推送/发布。
