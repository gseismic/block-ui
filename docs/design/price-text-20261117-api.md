# PriceText API

- 创建：2026-11-17 05:33（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `91a5ca9250494b36cb32c8d6a7df5b737091170a`；C064，实施于 `packages/core/src/data/price-text/`。

场景为标价、报表金额、不同币种精度、未知币种及缺失报价。amount只接受普通十进制字符串或null，currency为三字母code，locale必填；不接受number作金额。currencyDisplay=symbol/code，默认symbol；已知币种的默认小数位采用当前Intl规则，fractionDigits可明确覆盖0–20位。未知code原样以code表达，未指定小数位则保留输入精度，不猜汇率或币种小数位。

直接组合NumberText与currencyFormat，复用精确定点、grouping/signDisplay、emptyText/invalidText、accessibleText和tabular。className/style/ref指同一span，不加无意义外层；PriceText CSS负责交付NumberText CSS，实例颜色变量可覆盖且不会继承泄漏。金额与币种不触发请求、换汇或业务校验；非法币种/配置抛错，非法金额显示异常文本。

比较手写货币符号和整体Number浮点格式后，采用Intl分部模式处理前后缀/间距，数字部分继续精确。已复核JPY、三位小数币种、负半数、未知code、缺失和同层组合去重；界面待用户确认。
