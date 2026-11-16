import { renderToString } from 'react-dom/server';
import { NumberText } from 'block-ui/number-text';
import { PriceText } from 'block-ui/price-text';
import { TrendIndicator, type TrendIndicatorProps } from 'block-ui/trend-indicator';
import { Statistic } from 'block-ui/statistic';
const price=renderToString(<PriceText amount="9007199254740993.995" currency="USD" locale="en-US" />);
if(!price.includes('$9,007,199,254,740,994.00'))throw new Error('金额精度丢失');
const jpy=renderToString(<PriceText amount="9876.5" currency="JPY" locale="en-US" />),unknown=renderToString(<PriceText amount="1.234500" currency="ZZZ" locale="en-US" />);
if(!jpy.includes('9,877')||!unknown.includes('ZZZ')||!unknown.includes('1.234500'))throw new Error('币种精度或未知code契约错误');
const compact=renderToString(<NumberText value="1200500.25" locale="en-US" notation="compact" />);
if(!compact.includes('aria-hidden="true"')||!compact.includes('bu-number-text__accessible')||!compact.includes('1,200,500.25'))throw new Error('摘要丢失辅助完整值');
const empty=renderToString(<NumberText value={null} locale="en-US" />),invalid=renderToString(<NumberText value={NaN} locale="en-US" />);
if(!empty.includes('>—<')||!invalid.includes('无效数值'))throw new Error('空值与异常混同');
const loading=renderToString(<Statistic label="收入" value="123" locale="en-US" loading deltaRatio={0.1} prefix="预先前缀" suffix="预先后缀" />);
if(!loading.includes('aria-busy="true"')||!loading.includes('载入中')||loading.includes('bu-number-text')||loading.includes('bu-trend-indicator')||loading.includes('预先'))throw new Error('加载展示了未确认值');
const affixes=renderToString(<Statistic label="条数" value={0} locale="zh-CN" prefix={<b>共</b>} suffix="条" />);if(!affixes.includes('<b>共</b>')||!affixes.includes('bu-statistic__suffix'))throw new Error('指标前后缀未按ReactNode显示');
for(const render of [()=> <PriceText amount="1" currency="USD!" locale="en-US" />,()=> <TrendIndicator direction="down" ratio={0.1} />,()=> <TrendIndicator {...{direction:'unknown',ratio:0} as unknown as TrendIndicatorProps} />,()=> <Statistic label=" " value={0} locale="en-US" />]){let failed=false;try{renderToString(render());}catch{failed=true;}if(!failed)throw new Error('数值组件未拒绝矛盾配置');}
console.log('数值SSR：精度/币种/摘要/数据状态/加载及四项非法接口通过。');
