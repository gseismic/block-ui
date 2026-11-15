import { useRef, useState } from 'react';
import { Divider } from 'block-ui/divider';

export function DividerFixture() {
  const ref = useRef<HTMLElement>(null);
  const [event, setEvent] = useState('');
  return <section aria-label="分隔测试">
    <button>分隔前操作</button><Divider data-testid="divider-default" /><button>分隔后操作</button>
    <Divider label={<>报告<strong>分段</strong></>} ref={ref} className="consumer-divider" data-testid="divider-labelled"
      onClick={event => setEvent(event.currentTarget.tagName)} />
    <button onClick={() => setEvent(ref.current?.tagName ?? '')}>读取分隔根</button><output data-testid="divider-event">{event}</output>
    <Divider label="视觉标签" aria-label="显式分隔名" />
    <span id="divider-external-name">外部分隔名</span><Divider label="视觉说明" aria-labelledby="divider-external-name" />
    <Divider label={0} data-testid="divider-zero" />
    {[undefined, null, false, true, '', '  ', []].map((label, index) => <Divider key={index} label={label} data-testid={`divider-empty-${index}`} />)}
    {[0, -1, NaN, Infinity].map((inset, index) => <Divider key={index} inset={inset} data-testid={`divider-invalid-inset-${index}`} />)}
    <div style={{ width: 240 }}><Divider inset={16} data-testid="divider-inset" /></div>
    <div style={{ display: 'flex', alignItems: 'center', height: 60 }}><span>甲</span><Divider orientation="vertical" inset={8} aria-label="行内分隔" data-testid="divider-vertical" /><span>乙</span></div>
    <Divider orientation="vertical" label="纵向" style={{ height: 140 }} data-testid="divider-vertical-label" />
    <Divider aria-hidden="true" data-testid="divider-decorative" />
    {(['start', 'center', 'end'] as const).map(position => <div dir="rtl" key={position} style={{ width: 240 }}><Divider label="位置" labelPosition={position} data-testid={`divider-rtl-${position}`} /></div>)}
    <div style={{ width: 160 }}><Divider label={'unbroken-report-identifier'.repeat(10)} data-testid="divider-long" /></div>
    <Divider data-testid="divider-custom" label="局部" inset={20} style={{ '--bu-divider-color': '#6d28d9', '--bu-divider-label-color': '#6d28d9', '--bu-divider-thickness': '3px', marginInline: 4 }} />
    <div style={{ '--bu-divider-color': 'red', '--bu-divider-thickness': '8px' } as import('react').CSSProperties}><Divider label="隔离" data-testid="divider-reset" /></div>
    <div data-bu-theme="dark"><Divider label="深色" data-testid="divider-dark" /><Divider tone="default" label="强调" data-testid="divider-tone" /></div>
  </section>;
}
