import { useRef, useState } from 'react';
import { Tag } from 'block-ui/tag';

export function TagFixture() {
  const ref = useRef<HTMLSpanElement>(null);
  const [selected, setSelected] = useState(false);
  const [message, setMessage] = useState('');
  const [parentClicks, setParentClicks] = useState(0);
  const [cancel, setCancel] = useState(false);
  const [submits, setSubmits] = useState(0);
  return <section aria-label="标签测试">
    <button>标签前操作</button><Tag ref={ref} className="consumer-tag" id="native-tag" data-testid="tag-static">静态分类</Tag><button>标签后操作</button>
    <button onClick={() => setMessage(ref.current?.tagName ?? '')}>读取标签根</button><output data-testid="tag-event">{message}</output>
    <div onClick={() => setParentClicks(value => value + 1)}>
      <Tag selected={selected} onClick={event => { setSelected(value => !value); setMessage(`select:${event.currentTarget.tagName}`); }}
        removable itemKey={0} onRemove={(key, event) => setMessage(`remove:${typeof key}:${String(key)}:${event.currentTarget.tagName}`)}
        onClickCapture={event => { if (cancel) event.preventDefault(); }} data-testid="tag-combined">已发布</Tag>
    </div>
    <output data-testid="tag-parent-clicks">{parentClicks}</output><label><input type="checkbox" checked={cancel} onChange={event => setCancel(event.currentTarget.checked)} />取消标签移除</label>
    <Tag removable itemKey="0" onRemove={key => setMessage(`remove:${typeof key}:${String(key)}`)}>字符串键</Tag>
    <Tag key="private-only" removable onRemove={key => setMessage(`remove:${String(key)}`)}>无显式键</Tag>
    <Tag removable onRemove={() => setMessage('富文本移除')}>富<strong>标签</strong></Tag>
    <Tag removable onRemove={() => setMessage('零标签移除')}>{0}</Tag>
    <Tag removable removeLabel="清除自定义条件" onRemove={() => setMessage('自定义移除')}>视觉条件</Tag>
    <Tag removable disabled selected data-testid="tag-disabled">禁用组合</Tag>
    <div data-testid="tag-empty"><Tag>{null}</Tag><Tag>{false}</Tag><Tag>{'  '}</Tag></div>
    <form onSubmit={event => { event.preventDefault(); setSubmits(value => value + 1); }} onReset={() => setMessage('form-reset')}>
      <Tag onClick={() => setMessage('form-select')} removable onRemove={() => setMessage('form-remove')}>表单标签</Tag>
      <fieldset disabled><Tag onClick={() => setMessage('fieldset-select')} removable onRemove={() => setMessage('fieldset-remove')}>字段组标签</Tag></fieldset>
      <button type="submit">真正提交标签表单</button>
    </form><output data-testid="tag-submits">{submits}</output>
    {(['sm', 'md', 'lg'] as const).map(size => <Tag key={size} size={size} data-testid={`tag-size-${size}`}>尺寸</Tag>)}
    <Tag tone="success" data-testid="tag-soft">通过</Tag><Tag tone="danger" variant="solid" data-testid="tag-solid">拒绝</Tag><Tag tone="warning" variant="outline" data-testid="tag-outline">复核</Tag>
    <Tag data-testid="tag-custom" style={{ '--bu-tag-bg': '#6d28d9', '--bu-tag-fg': '#fff', '--bu-tag-border': '#6d28d9', '--bu-tag-radius': '6px' }}>局部</Tag>
    <div style={{ '--bu-tag-bg': 'red', '--bu-tag-fg': 'red' } as import('react').CSSProperties}><Tag data-testid="tag-reset">实例</Tag></div>
    <Tag data-testid="tag-style" style={{ color: 'purple', borderRadius: 2 }}>原生样式</Tag>
    <div data-bu-theme="dark"><Tag tone="success" data-testid="tag-dark">深色通过</Tag></div>
    <div style={{ width: 120 }}><Tag removable onRemove={() => setMessage('长标签移除')} data-testid="tag-long">{'unbroken-report'.repeat(10)}</Tag></div>
    <Tag dir="rtl" removable onRemove={() => setMessage('RTL移除')} onClick={() => setMessage('RTL选择')} data-testid="tag-rtl">方向标签</Tag>
  </section>;
}
