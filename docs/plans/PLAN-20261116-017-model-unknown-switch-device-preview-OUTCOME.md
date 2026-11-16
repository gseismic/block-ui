# Switch 三端切换样板实施结果（v0.0.22）

- 创建时间：2026-11-16 17:42（Asia/Shanghai）。
- 执行模型：Codex，基于 GPT-6；完整模型 ID 未提供，沿用计划的 model-unknown 文件名。
- 实施范围：WORKTREE，基准提交 `746fbc6dc40b7a5fea389b5844b104d8e57b6768`。本次修改 Switch TSX、四份浏览器测试（含新预览专项）、包版本及相关说明，新增本计划/结果、设计与 TODO 详情；内容尚未固定为提交，最终提交用 `git log -1 -- examples/basic/021-switch.tsx` 查询。
- 关联：[计划](PLAN-20261116-017-model-unknown-switch-device-preview.md)、[设计](../design/switch-preview-20261116-devices.md)、[延期条目](../todos/TD-20261116-1657-001-component-device-previews.md)。

## 完成情况

本 feature 已完成：Switch 入口现在可直接选择 PC、移动端、PAD；代码位于设备外，PAD 两向同时显示，加入显示器/手机/平板外框。其他组件没有推广，已按用户要求登记 TD-20261116-1657-001。组件仍为21件、99组真实场景，完整92项目标尚未完成。

- 同一业务实现提供原始对照、外层代码、设备界面三种呈现，设备里没有代码块：`examples/basic/021-switch.tsx:31`、`:43`、`:192`。直接自适应页面保留旧四组对照入口。
- 外层代码按场景原生展开，默认即时通知，其余可键盘打开；设备切换不改变文字、宽高和展开状态：`examples/basic/021-switch.tsx:37`、`:107`、`:109`、`:185`。
- PC1280×900、移动390×844、PAD820×1180，另有1180×820横屏；实际iframe尺寸触发媒体查询，容器不足时等比缩放并显示比例：`examples/basic/021-switch.tsx:91`、`:134`、`:147`、`:156`。固定src和组件身份保留主预览状态；横屏独立操作、隐藏后恢复：`:165`、`:182`、`:183`。
- 手机听筒、平板摄像头、显示器底座为CSS装饰，不引入图片或依赖：`examples/basic/021-switch.tsx:112`、`:115`、`:120`、`:154`、`:159`。
- 参考用户指定的 huffman-ui-philosophy-zh：窄宿主DOM和视觉顺序都优先效果；代码按需展开、三设备入口滚动可达；宽宿主PAD并排。使用频次是假设，没有伪造统计：`examples/basic/021-switch.tsx:100`、`:123`、`:124`、`:181`、`:185`；取舍记录在设计。
- 每个预览独立处理加载、来源校验、超时与重试，卸载清理observer/listener/timer：`examples/basic/021-switch.tsx:131`、`:138`、`:141`、`:151`。在线与离线仍从单份TSX构建，无其他示例依赖。
- `packages/core/package.json:3` 从0.0.21升至0.0.22。本次没有修改核心组件/API/CSS，没有新增运行时依赖；锁文件不保存该包的自身版本，无需变更。

## 计划变化与复核

用户在实施中明确补充“代码区不参与设备排版、PAD横竖同时显示、套设备外框”，随后指定哈夫曼skill。均先更新计划/设计再实施，同一feature不重复升版本。初稿整页iframe/横屏按钮已被最终结构替代。

初稿6项专项及184项回归曾通过，只作为历史验证。按最终方向加入原生代码折叠后，第一轮专项3/6失败：比较了折叠pre的缓存尺寸，隐藏内容从0宽到已计算宽导致误判。独立浏览器检查确认四个details的可见尺寸、open状态与实际代码可见性保持；证据 `.artifacts/switch-code-layout-evidence.json`。测试改为比较全部源码文字、四个可见details的开闭/几何，以及展开代码的实际宽高，不依赖未显示内容的内部布局缓存。没有降低视口、状态保留、代码隔离或PAD同时可见的要求。

最后一轮已复核当前实现、原始内容入口、导航、在线/离线构建、事件清理与测试边界，没有发现本次范围内待修复的逻辑问题；该轮不再改实现。最后全量浏览器使用最终实现和断言，退出0。

## 验证结果

| 检查 | 实际结果 |
| --- | --- |
| `pnpm check` | 通过；严格类型、21组件/90模块/117源码边、92目录/92 API/117设计边、15项工具单元、构建/导出 |
| `pnpm verify:consumer` | 通过；真实0.0.22 tgz在外部临时项目离线安装，示例独立复制/严格类型、51项SSR边界、hydration产物、公开导出/依赖隔离/组合去重/预算；消费样本与最终TSX逐字一致 |
| 预览专项 | 最终6/6通过；PC/移动/PAD宿主、三预设与PAD横屏、代码隔离和展开状态、两向同时可用、无递归/目录导航、复制单HTML断网运行、超时/重试及消息来源校验 |
| 全量Chrome回归 | 最终26份spec、184/184通过，2.8分钟，退出0；包含原始四视口Switch场景和21个离线入口，不以历史运行替代 |
| Headed实际查看 | 已查看PC、手机、PAD两向并排和触屏390px宿主截图；真实tap可开启，内外无横向溢出，设备内code数量0；自己的sw22会话及子context已关闭 |
| 版本/体积 | 0.0.22；Switch完整JS+CSS gzip1,592 bytes、21件组合14,755 bytes、tgz34,446 bytes；React外置/gzip level9，核心体积未增加 |

可重建的忽略产物：`.artifacts/switch-preview-check.log`、`switch-preview-consumer.log`、`switch-preview-browser-huffman-final.log`、`switch-preview-regression-final.log`、`consumer-result.json`；已实际查看 `.artifacts/switch-preview-final-pc.png`、`switch-preview-final-mobile.png`、`switch-preview-final-pad.png`、`switch-preview-final-mobile-host.png`。早期失败专项保留于 `switch-preview-browser-huffman.log`，不记为通过。

系统Chrome150、React19.3.1、TypeScript5.9.3；视口/触屏上下文验证是本次实际范围，未声称真实iPad/Safari认证。设备按钮只改变预览布局，不伪造宿主输入硬件。

## 遗留与提交范围

其他组件三端预览和PAD补测明确延期，见TD-20261116-1657-001；真实操作系统IME及Markdown集成继续原TODO索引，不新建重复事项。本轮没有确认需长期新增的代码缺陷，未创建空KNOWN-ISSUES。

只提交本计划改动和TODO索引的本次部分；保留用户Markdown事件/备忘录、GOAL.md、AGENTS.md与索引旧条目改动。单独中文本地提交，不推送、不发布。自己的53999预览服务保留，入口 `http://127.0.0.1:53999/switch`；既有4173服务不停止。后续仍持续核心组件工作，其他组件预览不自动推广。
