# Image 实施结果（v0.0.14）

- 创建时间：2026-11-16 04:09（Asia/Shanghai）。
- 实际执行模型：Codex，基于GPT-6；完整模型ID未提供。
- 来源与范围：WORKTREE，基准完整提交 `5649d466f99aec03dca14a52078a83f3a522966d`；Image五文件/导出、消费/四组例子/浏览器及接线、版本0.0.14和相关文档。用户既有TODO、备忘录、AGENTS.md/GOAL.md未纳入本次改动。
- 对应[计划](PLAN-20261116-009-model-unknown-image.md)与[接口设计](../design/image-20261116-api.md)。

## 完成内容

C012已实现：原生img、必填alt/src、默认lazy、原生srcSet/sizes与onLoad/onError、当前HTMLImageElement ref，见 `packages/core/src/content/image/types.ts:5`、`packages/core/src/content/image/Image.tsx:17`、`:29`。框架宽高/比例与imageStyle边界见 `packages/core/src/content/image/types.ts:4`、`packages/core/src/content/image/Image.tsx:28`、`:31`；正有限数值过滤在 `packages/core/src/content/image/Image.tsx:5`。失败占位/0、装饰/ARIA和缓存先完成处理见 `packages/core/src/content/image/Image.tsx:15`、`:20`、`:23`、`:34`。资源元组key在 `packages/core/src/content/image/Image.tsx:39`，避免旧节点事件影响新资源；改变资源会替换img，不承诺跨资源DOM身份。无预加载器/fetch/全局监听或自动重试，原生选图仍由浏览器决定。

包版本从0.0.13递增为0.0.14，产物 `.artifacts/block-ui-0.0.14.tgz`；真实安装版本与源码核验通过，下一feature从0.0.15开始。四组独立代码/UI在 `examples/basic/014-image.tsx:34`，本地SVG与失败数据均无外部网络依赖。

## Review、纠正与验证

首轮复核API/属性与样式目标、资源竞争/缓存、SSR、可访问名称/装饰、比例和数值边界。针对性浏览器24项中23通过，原生候选恢复1项未满足窄屏失败前提：currentSrc实际选中较大SVG，naturalWidth还受候选密度校正。最初缓存原因仅为猜测；独立原生img/独立数据URL实验也选择大图，具体原因未定位。随后对照受控本地HTTP URI，已实证窄屏小候选失败、宽屏大候选成功。因此仅修正测试夹具与前提、增加currentSrc断言，不修改Image实现或削弱恢复断言；例子仍内联离线。此为本轮已解决的测试设计问题，非长期产品缺陷，无实质范围偏差。原生选图模型参照[HTML Standard](https://html.spec.whatwg.org/multipage/images.html#select-an-image-source)。

最终复审覆盖整个feature和关联接线/文档，无待修复逻辑问题，最后一轮未再修改实现或测试断言。验证如下：

- `pnpm check && pnpm verify:consumer`通过类型、14组件/61模块/77源码依赖、92目录/92映射/117设计边、15工具、构建、仓库外tgz安装/版本、严格类型正反例、SSR/hydration、全部独立例子编译和预算。修正夹具后再次 `pnpm verify:consumer`通过（日志 `.artifacts/image-consumer-final.log`），未改产品源码；既有12项SSR边界通过。
- `pnpm exec playwright test --config=.artifacts/playwright-current.config.ts`完整107项通过。八项Image用例见 `tests/browser/image.spec.ts:11`、`:23`、`:46`、`:60`、`:73`、`:92`、`:114`：原生属性/ref/尺寸、阻塞client脚本确认水合前缓存错误、空地址/0/装饰/ARIA、src/srcSet恢复与原生事件、晚到旧错误、sizes/窗口选图恢复、比例/非法值/窄区/style/主题、四组1280/390布局和交互。十四页file://断网交互及首页导航通过。
- 自动测试结束后，playwright-cli会话core-image逐组滚动并串行查看 `.artifacts/image-final-desktop.png`、`.artifacts/image-final-mobile.png`；cover/contain、失败/恢复、主题和宽窄屏均符合例子，无页面横向溢出，已关闭自己的会话。保留其他服务4173，使用自己的53999。
- Image完整JS min1,452/gzip776，CSS min878/gzip420，共1,196 bytes≤3,072；只含自身与L0 classNames。十四件组合8,785 bytes，tgz21,861 bytes，其他单入口值不变。React peer外置/gzip level9，原始报告 `.artifacts/consumer-result.json`。

## 边界与提交

实测Node24.14.1/pnpm12.3.4/React19.3.1/TS5.9.3、Chrome150/macOS12；没有据此宣称跨全部浏览器、SSR框架/RSC或读屏认证。框架style与原生imageStyle为明确接口边界，资源切换会更新原生节点。没有新增需跨任务跟踪的已确认缺陷。全库十四件/71组，其他78项规格仍待实施，目标active。结果文件在提交前创建；本feature单独中文本地提交，消息包含v0.0.14及计划/结果/设计，最终hash以Git记录为准，未推送/发布。
