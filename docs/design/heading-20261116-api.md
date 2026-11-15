# Heading：语义层级与字号分离

- 创建时间：2026-11-16 02:35（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6；完整模型 ID 未提供。
- 版本：`WORKTREE`，基准 `1475d96bfbc97ff00ec6593d79ea5e029593eff3`；实现待本计划。关联 `docs/plans/PLAN-20261116-005-model-unknown-heading.md`。

| 场景（定性高频优先） | 最小接口 |
| --- | --- |
| 章节标题 | `<Heading level={2}>收入概览</Heading>`，默认20px/600 |
| 页面标题 | level=1、scale=page，28px |
| 局部强调但保留结构 | level=3、scale=page；h3仍是h3 |
| 长标题 | 默认换行；truncate 显式单行省略，宿主控制展开 |
| 主题与排版 | 区域 --bu-font-size-heading/title 与 --bu-text；align 逻辑对齐 |
| 富标题和例外 | children、原生属性/事件/ref、className、标准 style |

Props 扩展 HTMLAttributes<HTMLHeadingElement>，排除与内容冲突的 dangerouslySetInnerHTML，并用组件的 align 覆盖旧字段。level 必填1–6；scale=section/page，默认section；weight=regular/medium/semibold/bold，默认semibold；truncate=false；align=start/center/end，默认start。没有第二套 as/size/label。

选择直接创建有限原生 h1–h6，不使用 role=heading 的通用容器，不复用 Text（否则形成不必要依赖和语义折中）。原生 ARIA 由宿主负责，level 决定实际标签。JS 输入不是1–6整数时抛出中文 RangeError，避免输出无语义的 h7 或悄悄改变文档结构；SSR 单元验证此边界。

section/page 字号使用 --bu-font-size-heading（fallback20px）/--bu-font-size-title（fallback28px）；不占用正文密度字号。color 使用 --bu-text，实例 --bu-heading-fg 在根重置；标准 style 可以覆盖字体、颜色、行高等，保留原生优先级。ref 指向 HTMLHeadingElement。

截断只用 overflow/nowrap/ellipsis，不生成 title 或文字副本，完整内容保留在 DOM。默认长词允许换行；选择和展开由宿主负责。需要访问的交互内容应在截断区外或展开后可见。定稿前复核六个场景、层级/视觉独立、SSR、数值异常、RTL、主题和空值，无状态/副作用/网络或运行时外部依赖。
