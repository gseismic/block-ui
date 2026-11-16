# Switch 二态设置与原生表单计划（v0.0.21）

- 创建时间：2026-11-16 10:37（Asia/Shanghai）；模型：Codex，基于GPT-6，完整模型ID未提供。
- 来源：WORKTREE，基准完整提交 `5c2796bfabae75b9a0df68e6f5816e527a6d7e07`；C022五文件、版本/接线、四组例子/测试与文档，保留用户AGENTS.md/GOAL.md及Markdown备忘录/TODO。

## 目标与边界

六场景：即时通知设置、原生偏好表单、宿主异步保存与失败、只读业务通过disabled表达、二态可见反馈、尺寸/主题/方向/触屏。原生input type=checkbox role=switch，嵌套label固定名称；ref/id/name/value/form/aria/事件指input，className/style指label。checked/defaultChecked互斥，可编辑受控需onChange，disabled可省；value可选字符串默认原生on，不提供无效readOnly、indeterminate、自有值状态或请求逻辑。非空label字符串必填。

视觉轨道与圆点由aria-hidden span绘制，透明原生input覆盖整个label，保留原生焦点/Space/校验/取消/reset与表单提交。CSS :checked同步轨道/圆点/可选状态文案，无第二状态源。showStateText默认false，可选stateText={on,off}默认开启/关闭；状态文案从辅助名称排除，label不随开关状态改变。tone默认primary五色，controlSize sm/md/lg轨道32×20/40×24/48×28；labelPosition=start/end默认start，RTL逻辑定位，七局部变量off-bg/on-bg/border/thumb/label/focus/radius，style保持原生根覆盖。粗指针label至少44px，高对比使用系统色和圆点位置表达状态。

## 实施与验收

1. 复核上述场景、原生checkbox与switch语义、固定名称、异步值所有权；比较直接绘制input伪元素与透明原生input+span，采用后者使轨道/圆点跨状态可控且不依赖替换元素伪元素。
2. 实现五文件/出口，版本0.0.20→0.0.21，无共享状态hook/第三方运行时依赖。
3. 四组独立公开API代码/UI：通知设置、偏好表单、宿主异步确认/失败、外观状态与主题；宽屏左代码右UI、窄屏上下、离线可操作。
4. 类型正反例、SSR标签/角色/默认值/非法label、真实包版本/3KiB预算；浏览器测试固定名称/AX状态/ref/标签/Space/Tab/可见焦点，原生FormData/外部form/reset取消/required/禁用与fieldset、受控拒绝/异步确认与失败、状态文案本地化、五色/尺寸/变量/RTL/高对比/44px实际触屏、四组宽窄屏与离线，完整回归。
5. review/修复/复审直到最终范围无待修复逻辑问题且必要验证通过；OUTCOME/索引齐全后独立v0.0.21中文提交，下一featurev0.0.22。

## 风险与自查

按[WAI Switch模式](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)复核：checkbox用原生checked表达二态，不重复aria-checked；名称固定，可见状态aria-hidden。不假定请求开始等于成功；宿主控制checked/disabled/aria-busy，例子本地模拟确认与失败。原生input不display:none/不aria-hidden，完整label覆盖保证可交互；焦点由原生:focus-visible派生到轨道，forced-colors显式系统色。默认关闭轨道/圆点分别使用主题muted/surface，开启使用tone solid/on-solid，保持可辨轮廓与位置。两轮API/事件/表单/状态/SSR/视觉自查无未决范围问题。回滚只涉及本feature/版本/接线，不动用户与既有组件。

## 2026-11-16 15:34 范围更新：PC、移动端、PAD

更新者：Codex，基于GPT-6，完整模型ID未提供；来源为用户当前指令及用户更新的GOAL.md（未跟踪的当前内容，包含三端自适应和每组件三端例子要求），源码仍为WORKTREE，基准完整提交 `5c2796bfabae75b9a0df68e6f5816e527a6d7e07`。实施前先更新本计划：Switch四组例子必须在PC1280×900、移动端390×844、PAD竖屏820×1180、PAD横屏1180×820分别验证；移动/PAD使用真实浏览器触屏模拟，检查代码/UI布局、无页面横向溢出、四组业务操作和44px输入目标。补齐PAD实际预览后才生成结果/提交，版本仍是同一feature的0.0.21。原“宽窄屏”验收扩展为上述四个视口，不据此宣称其他组件已完成三端。

后续独立feature统一补齐既有组件三端预览入口和回归矩阵，未来新增组件沿用此门槛；旧历史结果保留原验收范围，不补写未做过的PAD测试。已复核触屏上下文/viewport与CSS媒体查询使用真实浏览器条件，沿用既有自适应布局，不通过缩小一个普通div冒充PAD viewport。

2026-11-16 15:54 验证执行调整（Codex，基于GPT-6，完整模型ID未提供；WORKTREE基准同上）：新增三端4项专项已全部通过。单次178项全量进程在164项后以143结束，未产出完整结果，不计作全量通过。完整集合改按测试文件分4批串行执行，保持原断言/超时/浏览器配置；固定运行时源码、消费夹具、例子及生成资产的指纹，逐批保存JSON报告，并核对全部测试文件/178项结果无遗漏后才验收。不更改既有组件或降低验证要求。
