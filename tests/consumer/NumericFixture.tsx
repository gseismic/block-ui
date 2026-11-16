import { useEffect, useRef, useState } from 'react';
import { NumberText } from 'block-ui/number-text';
import { PriceText } from 'block-ui/price-text';
import { TrendIndicator } from 'block-ui/trend-indicator';
import { Statistic } from 'block-ui/statistic';
export function NumericFixture(){
  const number=useRef<HTMLSpanElement>(null),price=useRef<HTMLSpanElement>(null),trend=useRef<HTMLSpanElement>(null),statistic=useRef<HTMLDivElement>(null),[ready,setReady]=useState(false);
  useEffect(()=>{setReady(number.current?.tagName==='SPAN'&&price.current?.tagName==='SPAN'&&trend.current?.tagName==='SPAN'&&statistic.current?.tagName==='DIV');},[]);
  return <section aria-label="数值消费"><NumberText ref={number} value="9007199254740993.005" locale="en-US" /><PriceText ref={price} amount="0" currency="CNY" locale="zh-CN" /><TrendIndicator ref={trend} direction="up" ratio={0.1} /><Statistic ref={statistic} label="消费零值" value={0} locale="zh-CN" /><p data-testid="numeric-ref-status">{ready?'数值引用就绪':'等待引用'}</p></section>;
}
