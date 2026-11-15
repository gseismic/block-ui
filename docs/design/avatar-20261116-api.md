# Avatar：姓名与照片的同一身份

- 创建时间：2026-11-16 04:18（Asia/Shanghai）；模型：Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准完整提交 `f507f48f1f6b9c1465d425db39265b62308ab83c`；计划 `docs/plans/PLAN-20261116-010-model-unknown-avatar.md`，版本v0.0.15。

| 场景（定性高频优先） | 接口 |
| --- | --- |
| 成员行且旁有姓名 | name、decorative；避免重复图片名称 |
| 独立照片 | name作为完整alt，src可选 |
| 无图/坏图 | Image的fallback显示姓名缩写 |
| 中文/组合字符/Emoji | 内建Intl.Segmenter，最多两字素 |
| 大小与轮廓 | size=32、shape=circle/square，style例外 |
| 主题和原生操作 | fg/bg变量、宿主Button，native回调/ref属于img |

AvatarProps复用ImageProps，替换src/alt/尺寸/fit/fallback/style与命名字段；name非空必填，缺失/空白抛TypeError，src可选。size正有限px默认32、非法值回退32；shape默认circle，square继承语义圆角。完整trim后的name为alt；decorative时alt空串且aria-hidden。ARIA名称/隐藏/role由name和decorative统一管理，保留描述属性与其他原生img属性/事件/ref。className/style作用框架，imageStyle保留原生图形例外。

缩写按Unicode字素：多词取首末词第一字素，单词取前两个；转Unicode大写后再次限制两字素，避免ß等扩展超宽。不自动音译/随机颜色；完整可访问名称不使用缩写代替。内建Intl.Segmenter在模块中复用，不额外捆国际化依赖。

只组合Image，错误/缓存/恢复由Image处理。CSS直接导入Image样式，以.bu-image.bu-avatar保持派生规则优先于基础CSS，不依赖组合导入顺序。实例--bu-avatar-bg/fg重置，映射到Image颜色，字号按size的40%且不小于12px，fallback去padding并继承字号。标准style最后合并；原生操作用宿主按钮。已复核六场景、空名与SSR、缩写字素、样式去重/隔离、ref/资源恢复和闭包3KiB预算。

验收补充（2026-11-16 04:49）：shape用外框class修饰符bu-avatar--square，不能通过Image原生属性通道把data标记放到img后再选择框架。最小字号12px保护24px缩写。真实触屏验证使用独立例子；形状/字素/主题/图片恢复/44px按钮已通过全量回归，详见结果。
