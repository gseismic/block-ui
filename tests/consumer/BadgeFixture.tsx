import { useRef, useState } from 'react';
import { Badge } from 'block-ui/badge';
import { Button } from 'block-ui/button';

export function BadgeFixture() {
  const ref = useRef<HTMLSpanElement>(null);
  const [message, setMessage] = useState('');
  const [count, setCount] = useState(12);
  return <section aria-label="徽章测试">
    <button>徽章前操作</button><Badge text="待复核" data-testid="badge-default" ref={ref} id="native-badge" className="consumer-badge" /><button>徽章后操作</button>
    <button onClick={() => setMessage(ref.current?.tagName ?? '')}>读取徽章根</button><output data-testid="badge-event">{message}</output>
    <Badge text={<>测试<strong>版</strong></>} data-testid="badge-rich" /><Badge text={0} data-testid="badge-text-zero" />
    {[undefined, null, false, true, '', '  ', []].map((text, index) => <div key={index} data-testid={`badge-empty-${index}`}><Badge text={text} /></div>)}
    <div data-testid="badge-hidden-zero"><Badge count={0} /></div><Badge count={0} showZero data-testid="badge-visible-zero" />
    <Badge count={12} data-testid="badge-count" /><Badge count={123} data-testid="badge-capped" />
    <Badge count={Number.MAX_SAFE_INTEGER} data-testid="badge-largest" /><Badge count={1} maxCount={0} data-testid="badge-zero-limit" />
    {[-1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1].map((count, index) => <div key={index} data-testid={`badge-invalid-count-${index}`}><Badge count={count} /></div>)}
    {[-1, 1.5, NaN, Infinity].map((maxCount, index) => <Badge key={index} count={123} maxCount={maxCount} data-testid={`badge-invalid-limit-${index}`} />)}
    <Badge count={123} title="调用方说明" data-testid="badge-title" />
    <Badge count={count} data-testid="badge-changing" /><button onClick={() => setCount(value => value === 0 ? 12 : 0)}>切换未读数量</button>
    {(['sm', 'md', 'lg'] as const).map(size => <Badge key={size} size={size} text="尺寸" data-testid={`badge-size-${size}`} />)}
    {(['neutral', 'primary', 'success', 'warning', 'danger'] as const).map(tone => <div key={tone}>
      {(['soft', 'solid', 'outline'] as const).map(variant => <Badge key={variant} text="状态" tone={tone} variant={variant} data-testid={`badge-${tone}-${variant}`} />)}
    </div>)}
    <Badge text="局部" tone="danger" variant="outline" data-testid="badge-custom" style={{ '--bu-badge-bg': '#6d28d9', '--bu-badge-fg': '#fff', '--bu-badge-border': '#6d28d9', '--bu-badge-radius': '12px' }} />
    <div style={{ '--bu-badge-bg': 'red', '--bu-badge-fg': 'red', '--bu-badge-radius': '99px' } as import('react').CSSProperties}><Badge text="实例" data-testid="badge-reset" /></div>
    <Badge text="原生样式" tone="danger" data-testid="badge-style" style={{ color: 'purple', backgroundColor: 'white', borderRadius: 2 }} />
    <div data-bu-theme="dark"><Badge text="深色通过" tone="success" data-testid="badge-dark" /></div>
    <div style={{ width: 120 }}><Badge text={'unbroken-report-identifier'.repeat(8)} data-testid="badge-long" /></div>
    <Button onClick={() => setMessage('已打开123条消息')}>消息 <Badge count={123} /></Button>
  </section>;
}
