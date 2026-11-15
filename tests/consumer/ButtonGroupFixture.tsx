import { useRef, useState, type CSSProperties } from 'react';
import { ButtonGroup, type ButtonGroupAction, type ButtonGroupKey } from 'block-ui/button-group';

const choices: readonly ButtonGroupAction[] = [
  { key: 'first', label: '组首项', variant: 'outline', tone: 'neutral' },
  { key: 'middle', label: '组中项', variant: 'outline', tone: 'neutral' },
  { key: 'last', label: '组末项', variant: 'outline', tone: 'neutral' },
];

export function ButtonGroupFixture() {
  const [pending, setPending] = useState<ButtonGroupKey | null>(0);
  const [disabled, setDisabled] = useState(false);
  const [last, setLast] = useState('');
  const [calls, setCalls] = useState(0);
  const [submits, setSubmits] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  return <section aria-label="按钮组验证">
    <ButtonGroup label="原生焦点组" ref={root} tabIndex={-1} actions={[
      { key: 'a', label: '焦点第一项' }, { key: 'b', label: '焦点第二项' },
      { key: 'off', label: '焦点禁用项', disabled: true }, { key: 'c', label: '焦点第三项' },
    ]} />
    <button onClick={() => root.current?.focus()}>聚焦动作组根</button>
    <ButtonGroup label="键值操作" pendingKey={pending} disabled={disabled} actions={[
      { key: 0, label: '数字零项' }, { key: '0', label: '字符零项' }, { key: 'locked', label: '锁定项', disabled: true },
    ]} onAction={(key, event) => { setLast(JSON.stringify({ key, kind: typeof key, tag: event.currentTarget.tagName })); setCalls(n => n + 1); }} />
    <button onClick={() => setPending(value => value === 0 ? null : 0)}>切换组内忙碌</button>
    <button onClick={() => setDisabled(value => !value)}>切换整组禁用</button>
    <ButtonGroup label="水平连体" attached actions={choices} pendingKey="middle" data-testid="group-joined-ltr" />
    <ButtonGroup label="RTL 连体" dir="rtl" attached actions={choices} data-testid="group-joined-rtl" />
    <ButtonGroup label="纵向连体" orientation="vertical" attached actions={choices} data-testid="group-joined-vertical" />
    <ButtonGroup label="单项连体" dir="rtl" attached actions={[{ key: 'one', label: '单项' }]} data-testid="group-single" />
    <ButtonGroup label="空动作组" actions={[]} />
    <ButtonGroup label="零间距" gap={0} actions={choices} data-testid="group-gap-zero" />
    <ButtonGroup label="非法间距" gap={-4} actions={choices} data-testid="group-gap-invalid" />
    <ButtonGroup label="局部组样式" gap={12} attached actions={choices} data-testid="group-custom"
      style={{ '--bu-button-group-radius': '14px' }} />
    <div style={{ '--bu-button-group-gap': '80px' } as CSSProperties}><ButtonGroup label="间距隔离" actions={choices} data-testid="group-gap-reset" /></div>
    <div style={{ width: 180, maxWidth: '100%' }}><ButtonGroup label="窄区连体" attached actions={choices} data-testid="group-scroll" /></div>
    <div style={{ width: 180, maxWidth: '100%' }}><ButtonGroup label="窄区换行" actions={choices} data-testid="group-wrap" /></div>
    <ButtonGroup label="单字符组" size="sm" actions={[{ key: 'short', label: 'I' }]} data-testid="group-short" />
    <form onSubmit={event => { event.preventDefault(); setSubmits(n => n + 1); }}>
      <label>组表单输入<input name="groupValue" defaultValue="默认组值" /></label>
      <ButtonGroup label="组内原生表单" actions={[
        { key: 'submit', label: '组内提交', type: 'submit' }, { key: 'reset', label: '组内重置', type: 'reset' },
        { key: 'cancel-submit', label: '取消组内提交', type: 'submit' }, { key: 'cancel-reset', label: '取消组内重置', type: 'reset' },
      ]} onAction={(key, event) => { if (String(key).startsWith('cancel-')) event.preventDefault(); }} />
    </form>
    <span data-testid="group-calls">{calls}</span><span data-testid="group-last">{last}</span><span data-testid="group-submits">{submits}</span>
  </section>;
}
