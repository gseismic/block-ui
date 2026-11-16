import { createRef } from 'react';
import { NumberText } from 'block-ui/number-text';
import { PriceText } from 'block-ui/price-text';
import { TrendIndicator } from 'block-ui/trend-indicator';
import { Statistic } from 'block-ui/statistic';
<NumberText value="9007199254740993.001" locale="en-US" ref={createRef<HTMLSpanElement>()} />;
<PriceText amount="1.005" currency="USD" locale="en-US" ref={createRef<HTMLSpanElement>()} />;
<TrendIndicator direction="flat" ratio={0} ref={createRef<HTMLSpanElement>()} />;
<Statistic label="条数" prefix={<span>共</span>} suffix={<span>条</span>} value={0} locale="zh-CN" ref={createRef<HTMLDivElement>()} deltaRatio={null} />;
// @ts-expect-error locale不能隐式依赖服务进程默认
<NumberText value="1" />;
// @ts-expect-error 金额禁止混入number
<PriceText amount={1.05} currency="USD" locale="en-US" />;
// @ts-expect-error 未知方向不能同时提供比例
<TrendIndicator direction="unknown" ratio={0} />;
// @ts-expect-error 持平不能提供非零比例
<TrendIndicator direction="flat" ratio={0.1} />;
// @ts-expect-error Statistic需要明确value，null才表示缺失
<Statistic label="条数" locale="zh-CN" />;
