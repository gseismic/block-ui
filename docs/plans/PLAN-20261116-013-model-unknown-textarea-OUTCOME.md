# Textarea 多行输入与自动高度实施结果（v0.0.18）

- 创建时间：2026-11-16 06:26（Asia/Shanghai）；执行模型：Codex，基于GPT-6；完整模型ID未提供，沿用model-unknown。
- 来源：WORKTREE，基准完整提交 `84e41e9a88f60bc2b6ac10134d81caecf8da9118`；本计划的Textarea五个约定文件及私有hook、版本/接线、四组例子、消费与浏览器测试和相关说明。用户AGENTS.md/GOAL.md、Markdown备忘录与两份TODO改动未修改、未纳入提交。最终独立提交hash用git log查询。
- 计划：[实施计划](PLAN-20261116-013-model-unknown-textarea.md)；设计：[接口与取舍](../design/textarea-20261116-api.md)。

## 完成情况

C017名称为Textarea。原生textarea/ref、字符串受控/非受控联合类型与原生表单/选区/输入法事件保留，见 `packages/core/src/forms/textarea/types.ts:12`、`packages/core/src/forms/textarea/Textarea.tsx:9`、`:19`、`:24`。rows/resize、Input一致的外观、语义主题与独立变量完成，无Input/第三方运行时依赖。

可选autosize只存高度；隐藏测量不改真实值/选区，支持minRows/maxRows、placeholder/normal行高、padding/border/content-box、宽度/字体变化，见 `packages/core/src/forms/textarea/use-textarea-autosize.ts:9`、`:22`、`:31`、`:43`。外部原生表单reset延后检查取消，关闭/卸载释放探针/观察器/监听/定时器，见同文件第50、56行。显式style.height/手动resize优先关闭自动测量，见 `packages/core/src/forms/textarea/Textarea.tsx:16`、`:23`。

四组独立公开API代码/UI见 `examples/basic/018-textarea.tsx:33`：报告保存/重置、受控草稿、长说明自动高度、状态/主题。十八件共87组，在线首页/白名单/离线/真实包消费已接线；包版本从0.0.17递增0.0.18，下一feature0.0.19。

## 验证与复核

- `pnpm check`：严格类型、18组件/78模块/102实际源码边；92目录/92 API/117设计边与18元数据一致；15工具测试和构建全部通过。
- `pnpm verify:consumer`：真实tgz外部安装，版本0.0.18/依赖/公开入口/严格类型正反例/31项SSR边界与水合构建全部通过。tgz29,270 bytes；Textarea完整JS+CSS gzip2,547 bytes（JS1,680/CSS867），低于3,072；十八件组合12,423 bytes，React外置、gzip level9。
- `pnpm exec playwright test --config=.artifacts/playwright-current.config.ts`：142/142通过。原生多行值/FormData/maxLength/ref选区、合成composition、只读/禁用、增长/收缩/上限滚动、宿主更新、宽度/字体、placeholder/normal/content-box/行数、外部表单与取消reset、样式优先/清理、无ResizeObserver回退及四组宽窄屏见 `tests/browser/textarea.spec.ts:6`、`:25`、`:35`、`:44`、`:54`、`:62`、`:74`、`:81`、`:93`。十八个file://入口断网交互通过。
- headed Chrome实际打开Textarea四组，保存说明/添加段落、390px多行输入，检查桌面/移动截图 `.artifacts/textarea-final-desktop.png`、`.artifacts/textarea-final-mobile.png`；左代码右UI/窄屏上下与可见焦点正常，预览会话已关闭。自动回归与手工预览串行，自己的53999服务保留，未停止4173服务。

首轮专项9/10通过；失败是测试把深色页面色#0f172a误当组件surface，按 `packages/core/src/theme/theme.css:43` 的既有#1e293b修正预期，未改变实现。已复核API/值与尺寸所有权、SSR、测量/清理、reset、样式与全部接线；最终一轮未再修改实现，必要验证全部通过，本次范围未发现待修复逻辑问题。

## 偏差与剩余范围

无实质计划偏差；未新建无复用场景的共享L1。当前系统Chrome150/React19.3.1/TS5.9.3验证，不扩称跨浏览器/读屏或真实操作系统IME；后者继续由现有TD-20261115-2154-001跟踪。缺少ResizeObserver时输入/React布局与窗口resize仍重测，未承诺无观察器时自动检测任意容器变化。其余74项规格和Markdown适配继续按现有目标/TODO推进；未新增持续缺陷记录。仅本地提交，未推送或发布。
