# Checkbox 原生复选与半选实施结果（v0.0.19）

- 创建时间：2026-11-16 08:17（Asia/Shanghai）；模型：Codex，基于GPT-6，完整模型ID未提供，沿用model-unknown。
- 来源：WORKTREE，基准完整提交 `3726a222e7e159db045bca20c7a205d92d93ed24`；本次C020五文件、版本/导出/示例接线、消费测试与相关文档；最终独立提交hash查git log。用户AGENTS.md/GOAL.md、Markdown备忘录/TODO保持原样且不纳入提交。
- 计划：[实施计划](PLAN-20261116-014-model-unknown-checkbox.md)；设计：[接口与取舍](../design/checkbox-20261116-api.md)。

## 完成与复核

原生input type=checkbox+可见label，无复制checked状态；类型表达checked/defaultChecked互斥、可编辑受控需要onChange、disabled可省回调，见 `packages/core/src/forms/checkbox/types.ts:5`、`:11`。ref/id/name/value/form/aria/事件指input，className/style指label、inputStyle指input，见 `packages/core/src/forms/checkbox/Checkbox.tsx:11`、`:14`、`:16`。

indeterminate同步真实DOM属性，与checked独立；change后恢复最新已提交prop，原生reset恢复checked。复核修正了直接恢复旧闭包半选值会覆盖flushSync更新的风险，改为布局同步提交值ref，见 `packages/core/src/forms/checkbox/Checkbox.tsx:10`、`:12`、`:17`。消费类型首轮发现仅Omit的连字符aria-checked仍可经JSX传入，改为明确never并防止该属性进入DOM，见 `packages/core/src/forms/checkbox/types.ts:14`、`packages/core/src/forms/checkbox/Checkbox.tsx:16`；严格反例已通过。

原生appearance/accent-color、五色/三尺寸、标签位置、局部变量、fieldset禁用、RTL/长文/高对比与触屏label44px完成，CSS见 `packages/core/src/forms/checkbox/style.css:1`。四组独立例子见 `examples/basic/019-checkbox.tsx:33`，真实订阅FormData、受控通知、列表全选/半选、状态主题；十九件共91组。

## 验证证据

- `pnpm check`通过：严格类型、19组件/82模块/107源码依赖、92目录/92 API/117设计边、15工具测试与构建。
- `pnpm verify:consumer`通过：真实tgz外部安装、版本0.0.19/入口/依赖/类型正反例/35项SSR边界与水合构建。Checkbox完整JS+CSS gzip1,210 bytes（JS589/CSS621），低于3,072；十九件组合12,925 bytes，React外置/gzip level9，tgz30,371 bytes。
- 专项9/9通过；最终 `pnpm exec playwright test --config=.artifacts/playwright-current.config.ts` **152/152通过**，含十九个断网file://入口。Checkbox表单/Space/ref/reset/取消/禁用/受控/真实半选辅助语义/flushSync/样式/方向/forced-colors/真实触屏、四组宽窄屏见 `tests/browser/checkbox.spec.ts:6`、`:17`、`:26`、`:32`、`:42`、`:52`、`:60`、`:72`。
- headed Chrome逐组预览，订阅保存、通知与全选操作正常，已查看 `.artifacts/checkbox-final-desktop.png`、`.artifacts/checkbox-final-mobile.png`；自动/手工串行，预览会话已关闭。自己的53999继续服务，默认4173保留。

首轮全量151/152，Avatar独立页面导航超时且组件断言未执行；服务返回200，该原测试单独复核1/1通过，完整重跑也通过。超时原因未确认，未降低断言或修改既有实现。

最后一轮覆盖接口、checked/半选所有权、原生事件/重置/表单、SSR/水合、样式/辅助语义、例子与所有接线；未再修改实现，必要检查全部通过，本次范围未发现待修复逻辑问题。无实质范围偏差；交接历史误称C018 Checkbox已纠正为C020，不改目录或发布序号。

## 边界与接续

SSR无法序列化DOM半选属性，水合布局同步；未用假ARIA/横线冒充。原生勾形随平台绘制，当前验收系统Chrome150/React19.3.1/TS5.9.3，不扩称完整浏览器/读屏矩阵。未新增持续缺陷；现有TD保持。版本从0.0.18增至0.0.19，下一feature0.0.20。其余73项规格仍需实现，包括C018 NumberInput/C019 PasswordInput及后续基础表单/导航/反馈/数据等；Markdown适配仍按现有TODO。仅本地提交，未推送或发布。
