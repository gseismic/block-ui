# 数值与指标展示链路结果

- 创建：2026-11-17 05:59（Asia/Shanghai）；执行模型：Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `91a5ca9250494b36cb32c8d6a7df5b737091170a`；四个data组件目录、共享format-number工具、主题market tokens、公开导出、044–047独立例子及必要验证接入。提交前快照，实际commit由提交后回复报告。
- [计划](PLAN-20261117-006-model-unknown-numeric-display.md)；0.0.46→0.0.50，47组件/186组，仍45项核心及Markdown未实现。

## 完成

| 功能 | 版本 | 实现与实际例子 |
| --- | --- | --- |
| NumberText | 0.0.47 | 精确标准数值、摘要完整辅助文本、地区/零/缺失/异常；3组 |
| PriceText | 0.0.48 | 币种前后缀、规则与业务精度、未知code/缺失报价；3组 |
| TrendIndicator | 0.0.49 | 方向/比例/未知、市场颜色、简化符号仍有文字；3组 |
| Statistic | 0.0.50 | 零值、缺失恢复、宿主加载；前后缀及可选变化；3组 |

NumberText和TrendIndicator无视觉组件依赖，PriceText只依赖NumberText，Statistic只依赖NumberText/TrendIndicator；独立JS/CSS入口，不引入第三方运行时包、Provider或全局订阅。API与取舍见[数值](../design/number-text-20261117-api.md)、[金额](../design/price-text-20261117-api.md)、[变化](../design/trend-indicator-20261117-api.md)、[指标](../design/statistic-20261117-api.md)。

标准显示的BigInt分组、精确小数和本地化模式见 `packages/core/src/internal/utils/format-number.ts:34`；摘要辅助值见 `packages/core/src/data/number-text/NumberText.tsx:14`；已知/未知币种选择见 `packages/core/src/data/price-text/PriceText.tsx:11`；方向契约见 `packages/core/src/data/trend-indicator/TrendIndicator.tsx:13`；指标分组及前后缀见 `packages/core/src/data/statistic/Statistic.tsx:18`、`packages/core/src/data/statistic/Statistic.tsx:22`；独立market色见 `packages/core/src/theme/theme.css:30`。没有把字符串强制转浮点作标准显示或结算。

## Review与必要验证

末轮核对标准/摘要精度、舍入与进位、地区数字系统、零/缺失/异常、币种未知策略、涨跌文字/符号、泛型以外的原生ref和实际组合依赖。复核总规格时补齐Statistic prefix/suffix，并在加载时隐藏其未确认内容。修正了未知方向运行时检查与TypeScript联合类型收窄的冲突、例子代码片段换行转义，以及compact在小值或无本地缩写时保留标准显示。没有新待跟踪的确认缺陷，未改原decimal.ts。

- 六项纯格式化检查通过（.artifacts/numeric-unit.log），覆盖独立预期舍入、本地化、400位整数/超长小数、异常/不安全number、摘要及非法配置；compact边界修改后只复验该项，通过（.artifacts/numeric-compact-final.log）。
- 最终pnpm build通过（.artifacts/numeric-build.log）；真实0.0.50 tgz外部离线安装、严格类型（五处错误接口期望）、SSR四项非法配置及精度/币种/辅助完整值/零空/加载/前后缀通过（.artifacts/numeric-consumer.log）。既有SSR随消费脚本运行，没有扩跑旧浏览器套件。
- 四项基本浏览器用例4/4通过（7.2秒，.artifacts/numeric-browser.log），各独立例子均实际打开或操作；核对四个ref及hydration、地区/币种、方向与深色区域惯例、指标宿主确认。补齐prefix/suffix后仅复验Statistic，1/1通过（3.8秒，.artifacts/numeric-statistic-final.log）。窄屏只作一处必要溢出核对，未做设备矩阵或截图。
- 单入口隔离、预算及PriceText+NumberText、Statistic+NumberText/TrendIndicator的JS/CSS复用检查通过，见.artifacts/consumer-result.json。全部独立例子/离线HTML已生成。

完整JS+CSS gzip（React peer外置）：NumberText2297、PriceText2536、TrendIndicator1415、Statistic4023 bytes，均低于8192预算；47件组合39202 bytes，tgz85630 bytes。

## 边界、工作区与提交

Intl/CLDR具体字形和币种规则随宿主实现；locale显式、标准原始精度独立保留，不宣称跨所有环境认证。compact只是绘制摘要并有完整辅助文本；无汇率请求、财务计算或行情自动判断。界面继续待用户确认，TD-20261117-0317-001保持进行中；总目标未完成。

用户原有GOAL/AGENTS/Markdown条目/memo和TODO索引/交接编辑保持，交接仅暂存本次新增节、TODO索引仅暂存本条时间；53999测试服务已结束，4173用户预览未重启。按本计划独立中文提交，不推送/发布；未扩跑全量验证，不调用auto系列skill。

## 2026-11-17 06:06 用户指定的最终必要测试

用户澄清只完成本批四件的必要范围。最终统一检查为6/6格式化（.artifacts/numeric-stage-final-unit.log）和4/4浏览器（5.7秒，.artifacts/numeric-stage-final-browser.log），当前实现全部通过。pnpm check:design与git diff --check通过。测试不足清单与暂停交接另作用户要求的文档提交；本feature版本不重复增加。用户已纠正下一步优先级，金额类扩展不作为默认下一任务。
