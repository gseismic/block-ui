# Switch 页首密度修正结果（v0.0.24）

- 创建时间：2026-11-16 19:16（Asia/Shanghai）。
- 执行模型：Codex，基于GPT-6；完整模型ID未提供，沿用model-unknown。
- 范围：WORKTREE，基准 `5202ef27c50b248c071223457cb0cbef17c0d651`；Switch例子、密度回归、包版本及相关文档，尚未固定为提交。最终hash用 `git log -1 -- examples/basic/021-switch.tsx` 查询。
- 关联：[计划](PLAN-20261116-019-model-unknown-switch-header.md)、[设计](../design/switch-header-20261116-density.md)。

## 完成结果

按用户截图收紧了重复页首。标题与设备按钮并排，代码区只保留“调用代码”，设备名称/尺寸合并一行；设备内只保留必要标题，减少重复说明与间距。正文与触控目标未缩小，三设备切换、PAD两向同时显示、设备外框、代码独立/展开和状态保持均保留。实现见 `examples/basic/021-switch.tsx:63`、`:100`、`:106`、`:110`、`:125`、`:156`、`:182`。

实际1440×1000宿主测量（CSS px），同浏览器同视口：

| 位置 | 修正前 | 修正后 | 提前 |
| --- | --- | --- | --- |
| 设备外框顶部 | 356 | 164 | 192 |
| 首个代码场景顶部 | 419.8125 | 164 | 255.8125 |
| 首个可操作Switch顶部 | 594.375 | 299 | 295.375 |

后续例子默认使用用户指定的 `http://127.0.0.1:4173/select` 风格，源码为 `examples/basic/022-select.tsx:14`、`:32`；没有将Switch设备框推广给其他组件。已记录允许一批实现多个组件、之后统一编写测试/复核/回归的方式，每功能仍保留计划、结果和版本记录；提交按计划范围执行。

## 验证与复核

- `pnpm check`通过：15工具、22组件/94模块/122源码边、92目录/92API/117设计边、严格类型及构建。
- `pnpm verify:consumer`通过：真实0.0.24外部安装、消费类型、66SSR边界、导出/隔离/去重/预算及例子生成。核心实现未改，Switch gzip1,592、22件组合15,491、tgz35,752 bytes。
- 受影响浏览器43/43通过（1.1分钟）：Switch组件/四视口、设备样板三宿主、首屏密度、PAD同时可见、代码展开、状态保留、加载重试、首页及22份离线HTML。密度断言在 `tests/browser/switch-preview.spec.ts:32`，没有降低功能断言或44px目标。
- 实际在4173查看Select参考页和Switch前后；PC/移动设备、PAD两向以及390px触屏宿主均检查，真实tap可开启，前后截图已查看，sw24及子context关闭。原始自适应对照页的四组原生行为回归通过。
- 最后复核覆盖当前实现、样式作用域、iframe身份/src、三端/导航/离线及新增约束，未发现本次范围待修复逻辑问题；最后一轮没有再改实现。没有计划降级或必要验证失败。

证据位于忽略目录：`.artifacts/switch-header-check.log`、`switch-header-consumer.log`、`switch-header-browser.log`、`select-style-reference.png`、`switch-header-before.png`、`switch-header-after.png`、`switch-header-mobile-device.png`、`switch-header-pad.png`、`switch-header-mobile-host.png`。前三张前后/参考图及PC/PAD/移动宿主图均已查看；图像与构建不提交。未为未改动核心重复运行199项全量，完整基线仍见Select结果，本次如实报告43项相关回归。

## 遗留与提交

版本0.0.23→0.0.24，仍22组件/103组，核心整体目标继续进行。PasswordInput此前仅调研，尚未实现；后续按批次继续主要组件。其他设备框/旧组件PAD补测、真实IME和Markdown继续原TODO，不新增重复条目。用户GOAL.md、AGENTS.md、Markdown备忘录/事件与TODO索引原改动保持。独立中文本地提交，不推送/发布；4173及53999服务均保留。
