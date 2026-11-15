import { useRef, useState, type CSSProperties } from 'react';
import { Icon } from 'block-ui/icon';
import { Button } from 'block-ui/button';
import { IconButton } from 'block-ui/icon-button';

function Graphic() {
  return <svg width="99" height="99" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
    <title>图形内部标题</title><path d="M3 8l3 3 7-7" />
  </svg>;
}

export function IconFixture() {
  const ref = useRef<HTMLSpanElement>(null);
  const [result, setResult] = useState('');
  return <section data-testid="graphic-fixture" aria-label="图形测试">
    <Icon data-testid="graphic-decorative" ref={ref} title="原生说明" className="consumer-icon"><Graphic /></Icon>
    <button onClick={() => setResult(ref.current?.tagName ?? 'missing')}>读取图形 ref</button>
    <output data-testid="graphic-result">{result}</output>
    <Icon data-testid="graphic-labelled" label=" 报告已生成 "><Graphic /></Icon>
    <Icon data-testid="graphic-blank-label" label={' \n '}><Graphic /></Icon>
    <Icon data-testid="graphic-image" label="图片状态"><img alt="内部图片名称" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Ccircle cx='8' cy='8' r='6' fill='green'/%3E%3C/svg%3E" /></Icon>
    <Icon data-testid="graphic-text" label="星标">★</Icon>
    <Icon data-testid="graphic-escaped">{'<svg onload="alert(1)">'}<span /></Icon>
    {[12, 16, 20, 24, 31.5, 0, -1, NaN, Infinity].map((size, index) =>
      <Icon key={index} data-testid={`graphic-size-${index}`} size={size}><Graphic /></Icon>)}
    <Icon data-testid="graphic-stroke" size={24} strokeWidth={4}><Graphic /></Icon>
    <Icon data-testid="graphic-stroke-zero" strokeWidth={0}><Graphic /></Icon>
    <Icon data-testid="graphic-stroke-invalid" strokeWidth={-1}><Graphic /></Icon>
    <Icon data-testid="graphic-stroke-nan" strokeWidth={NaN}><Graphic /></Icon>
    <Icon data-testid="graphic-explicit-path" strokeWidth={4}><svg viewBox="0 0 16 16"><path strokeWidth={3} d="M2 8h12" /></svg></Icon>
    <div style={{ color: '#15803d' }}><Icon data-testid="graphic-inherit"><Graphic /></Icon></div>
    <Icon data-testid="graphic-color" color="#6d28d9"><Graphic /></Icon>
    <Icon data-testid="graphic-style" color="#6d28d9" size={12} strokeWidth={1}
      style={{ color: '#be123c', '--bu-icon-size': '28px', '--bu-icon-stroke-width': '3' }}><Graphic /></Icon>
    <div style={{ '--bu-icon-size': '80px', '--bu-icon-stroke-width': '8' } as CSSProperties}>
      <Icon data-testid="graphic-reset"><Graphic /></Icon>
    </div>
    <div data-bu-theme="dark"><Icon data-testid="graphic-dark"><Graphic /></Icon></div>
    <Button data-testid="graphic-button-combination" icon={<Icon label="不会替代按钮名称"><Graphic /></Icon>} onClick={() => setResult('保存')}>图形组合保存</Button>
    <IconButton data-testid="graphic-only-combination" aria-label="图形组合收藏" icon={<Icon><Graphic /></Icon>} onClick={() => setResult('收藏')} />
    <svg data-testid="graphic-plain-svg" aria-hidden="true" width="27" height="29" strokeWidth="5"><circle cx="8" cy="8" r="6" /></svg>
  </section>;
}
