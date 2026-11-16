import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Checkbox } from 'block-ui/checkbox';

export function CheckboxFixture() {
  const ref = useRef<HTMLInputElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [cancel, setCancel] = useState(false);
  const [result, setResult] = useState('');
  const [parts, setParts] = useState([true, false]);
  const [flushed, setFlushed] = useState(true);
  const count = parts.filter(Boolean).length;
  return <section aria-label="复选测试">
    <button>复选前操作</button><Checkbox ref={ref} id="native-checkbox" label="每周报告" name="topics" value="weekly" form="checkbox-form" required className="consumer-checkbox" data-testid="checkbox-native" /><button>复选后操作</button>
    <form id="checkbox-form" onSubmit={event => { event.preventDefault(); setResult(new FormData(event.currentTarget).getAll('topics').join(',')); }} onReset={event => { if (cancel) event.preventDefault(); }}>
      <Checkbox label="每月报告" name="topics" value="monthly" defaultChecked /><Checkbox label="禁用主题" name="topics" value="disabled" defaultChecked disabled />
      <button type="submit">提交复选表单</button><button type="reset">重置复选表单</button>
    </form>
    <label><input type="checkbox" checked={cancel} onChange={event => setCancel(event.currentTarget.checked)} />取消复选重置</label>
    <button onClick={() => { ref.current?.focus(); setResult(ref.current?.type ?? ''); }}>读取复选引用</button><output data-testid="checkbox-result">{result}</output>
    <Checkbox label="受控通知" checked={enabled} onChange={event => { setEnabled(event.currentTarget.checked); setResult(`controlled:${event.currentTarget.checked}`); }} />
    <Checkbox label="宿主拒绝更改" checked={false} onChange={event => setResult(`requested:${event.currentTarget.checked}`)} />
    <Checkbox label="固定半选" indeterminate onChange={event => setResult(`mixed:${event.currentTarget.checked}:${event.currentTarget.indeterminate}`)} />
    <Checkbox label="同步提交半选" indeterminate={flushed} onChange={() => flushSync(() => setFlushed(false))} />
    <Checkbox label="全选报告" checked={count === 2} indeterminate={count > 0 && count < 2} onChange={event => setParts([event.currentTarget.checked, event.currentTarget.checked])} />
    {parts.map((checked, index) => <Checkbox key={index} label={`报告${index + 1}`} checked={checked} onChange={event => { const value = event.currentTarget.checked; setParts(previous => previous.map((part, i) => i === index ? value : part)); }} />)}
    <fieldset disabled><Checkbox label="字段组复选" defaultChecked /></fieldset><Checkbox label="受控禁用复选" checked disabled />
    <Checkbox label="拒绝激活" onClick={event => event.preventDefault()} />
    <Checkbox label="错误复选" aria-invalid aria-describedby="checkbox-error" /><span id="checkbox-error">至少选一项</span>
    {(['sm', 'md', 'lg'] as const).map(controlSize => <Checkbox key={controlSize} label={`尺寸${controlSize}`} controlSize={controlSize} />)}
    {(['neutral', 'primary', 'success', 'warning', 'danger'] as const).map(tone => <Checkbox key={tone} label={`色调${tone}`} tone={tone} defaultChecked />)}
    <Checkbox label="局部复选" style={{ '--bu-checkbox-accent': '#6d28d9', '--bu-checkbox-label': 'purple', '--bu-checkbox-focus': 'purple' }} defaultChecked />
    <div style={{ '--bu-checkbox-accent': 'red' } as import('react').CSSProperties}><Checkbox label="独立复选" /></div>
    <Checkbox label="标准样式复选" style={{ color: 'green' }} inputStyle={{ accentColor: 'purple', width: 26, height: 26 }} />
    <div data-bu-theme="dark"><Checkbox label="深色复选" /></div>
    <Checkbox label="前置文字" labelPosition="start" /><Checkbox label="反向复选" dir="rtl" />
    <div style={{ width: 120 }}><Checkbox label={'unbroken-report'.repeat(12)} data-testid="checkbox-long" /></div>
  </section>;
}
