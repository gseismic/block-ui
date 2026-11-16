# NumberText API

- 创建：2026-11-17 05:33（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `91a5ca9250494b36cb32c8d6a7df5b737091170a`；C063，实施于 `packages/core/src/data/number-text/` 及共享格式化工具。

场景按频次为普通计数、精确长小数、摘要与完整值、地区格式、无数据与非法数据。value为十进制字符串/number/null，locale必填且须为运行环境支持的locale；字符串沿用普通记法、1000字符边界。number须有限，整数超安全范围显示invalidText，提示调用方改用字符串；null用emptyText，0有效。fractionDigits不传保留小数，显式0–20位采用现有半数远离0的显示舍入，不修改输入；grouping=true、notation=standard、signDisplay=auto、tabular=true。unit为可选文字。

选择BigInt整数分组、精确小数及Intl符号/分隔/数字系统模式组合，而非把整个字符串转Number。数值长度有界，时间/空间随输入长度增长；无全局缓存和订阅。Intl分部模式依据[ECMA-402 FormatNumericToParts](https://tc39.es/ecma402/#sec-formatnumerictoparts)；实际Node探测证明直接传超大字符串仍可能溢出，不能替代本库的精确路径。

compact只提供摘要：整数通过BigInt交给Intl缩写，较小值保留标准形式，完整原值使用屏幕阅读文本及title。accessibleText可覆盖完整文本；不只依赖generic span上的aria-label。高级currencyFormat为{currency,display}，只供需要本地化币种前后缀的组合场景，PriceText复用该出口，不开放结算。className/style/ref属于span，原生属性可用。配置错误抛错、数值异常显式显示，不静默改为0。

已复核标准精度、舍入进位、负小数、地区分组、超长整数/小数、摘要辅助文本与嵌套CSS变量。独立入口无视觉依赖，界面待用户确认。
