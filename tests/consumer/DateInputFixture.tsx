import { useRef, useState, type CSSProperties } from 'react';
import { DateInput, type LocalDate } from 'block-ui/date-input';
import { Button } from 'block-ui/button';

export function DateInputFixture() {
  const ref = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState(''), [changes, setChanges] = useState(0), [cancelReset, setCancelReset] = useState(false);
  const [value, setValue] = useState<LocalDate | ''>('2026-11-16');
  return <section aria-label="DateInput消费" style={{ maxWidth: 480, marginTop: 24 }}>
    <h2>DateInput</h2>
    <form id="date-native-form" onSubmit={event => { event.preventDefault(); setResult(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)))); }} onReset={event => { if (cancelReset) event.preventDefault(); }}>
      <Button type="submit">提交日期表单</Button><Button type="reset">重置日期表单</Button>
      <DateInput aria-label="禁用日期输入" name="ignored" defaultValue="2024-02-29" disabled />
    </form>
    <label htmlFor="native-date">原生日期</label>
    <DateInput id="native-date" ref={ref} name="date" form="date-native-form" className="consumer-date" required defaultValue="2024-02-29" min="2024-02-01" max="2024-03-01" step={2} aria-describedby="date-help"
      onChange={event => { setChanges(count => count + 1); setResult(event.currentTarget.tagName + ':' + event.currentTarget.value); }} onInvalid={() => setResult('日期无效')} />
    <p id="date-help">不转换日期时区</p>
    <label><input type="checkbox" checked={cancelReset} onChange={event => setCancelReset(event.currentTarget.checked)} />取消日期重置</label>
    <Button onClick={() => { ref.current?.focus(); setResult(ref.current?.type ?? ''); }}>读取日期引用</Button>
    <Button onClick={() => { ref.current?.form?.reset(); setResult('同步重置:' + ref.current?.value); }}>同步重置日期</Button>
    <output data-testid="date-result">{result}</output><output data-testid="date-changes">{changes}</output>
    <form onSubmit={event => event.preventDefault()} onReset={() => setValue('2026-11-16')}>
      <DateInput aria-label="受控日期输入" value={value} onChange={event => setValue(event.currentTarget.value as LocalDate | '')} />
      <Button type="reset">重置受控日期</Button><Button onClick={() => setValue('')}>清空受控日期</Button>
    </form>
    <DateInput aria-label="拒绝日期请求" value="2026-11-16" onChange={event => setResult('请求:' + event.currentTarget.value)} />
    <DateInput aria-label="越界受控日期" value="2026-11-16" min="2026-12-01" readOnly />
    <DateInput aria-label="只读日期输入" name="readonly" form="date-readonly-form" value="2000-02-29" readOnly />
    <form id="date-readonly-form" />
    <fieldset disabled><legend>禁用日期组</legend><DateInput aria-label="字段组日期" /></fieldset>
    {(['sm', 'md', 'lg'] as const).map(controlSize => <DateInput key={controlSize} controlSize={controlSize} aria-label={'消费日期尺寸' + controlSize} />)}
    <DateInput aria-label="填充日期输入" variant="filled" /><DateInput aria-label="原生行数日期" size={12} controlSize="sm" />
    <DateInput aria-label="无效日期输入" invalid aria-describedby="date-invalid-help" /><p id="date-invalid-help">请选择有效日期</p>
    <DateInput aria-label="原生无效日期输入" aria-invalid="grammar" /><DateInput aria-label="覆盖无效日期输入" invalid={false} aria-invalid="true" />
    <DateInput aria-label="局部日期输入" style={{ '--bu-date-input-fg': 'purple', '--bu-date-input-hover-bg': '#ede9fe', '--bu-date-input-radius': '6px', width: 180 }} />
    <div style={{ '--bu-date-input-fg': 'red', '--bu-date-input-bg': 'pink' } as CSSProperties}><DateInput aria-label="独立日期输入" /></div>
    <div data-bu-theme="dark"><DateInput aria-label="深色日期输入" /></div>
    <div dir="rtl"><DateInput aria-label="反向日期输入" /></div>
    <div style={{ width: 140 }}><DateInput aria-label="窄日期输入" defaultValue="2026-11-16" /></div>
  </section>;
}
