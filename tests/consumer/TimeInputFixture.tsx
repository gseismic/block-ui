import { useRef, useState, type CSSProperties } from 'react';
import { TimeInput, type LocalTime } from 'block-ui/time-input';
import { Button } from 'block-ui/button';

export function TimeInputFixture() {
  const ref = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState(''), [changes, setChanges] = useState(0), [cancel, setCancel] = useState(false), [value, setValue] = useState<LocalTime | ''>('10:20:30');
  return <section aria-label="TimeInput消费" style={{ maxWidth: 480, marginTop: 24 }}>
    <h2>TimeInput</h2>
    <form id="time-native" onSubmit={event => { event.preventDefault(); setResult(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)))); }} onReset={event => { if (cancel) event.preventDefault(); }}>
      <Button type="submit">提交时间表单</Button><Button type="reset">重置时间表单</Button>
    </form>
    <label htmlFor="time-native-input">原生时刻</label>
    <TimeInput id="time-native-input" ref={ref} name="time" form="time-native" defaultValue="10:20:30" min="10:00:00" max="11:00:00" stepSeconds={2} required aria-describedby="time-help"
      onChange={event => { setChanges(count => count + 1); setResult(event.currentTarget.tagName + ':' + event.currentTarget.value); }} />
    <p id="time-help">无日期或时区转换</p>
    <label><input type="checkbox" checked={cancel} onChange={event => setCancel(event.currentTarget.checked)} />取消时间重置</label>
    <Button onClick={() => { ref.current?.focus(); setResult(ref.current?.type ?? ''); }}>读取时间引用</Button>
    <TimeInput aria-label="受控时刻" value={value} onChange={event => setValue(event.currentTarget.value as LocalTime | '')} stepSeconds={1} />
    <Button onClick={() => setValue('')}>清空受控时刻</Button><Button onClick={() => setValue('10:20:30')}>恢复受控时刻</Button>
    <TimeInput aria-label="拒绝时刻请求" value="09:30" onChange={event => setResult('请求:' + event.currentTarget.value)} />
    <TimeInput aria-label="夜间范围时刻" defaultValue="23:00" min="22:00" max="06:00" allowOvernight />
    <TimeInput aria-label="只读时刻" value="09:30" readOnly /><TimeInput aria-label="禁用时刻" disabled />
    <fieldset disabled><legend>禁用时间组</legend><TimeInput aria-label="字段组时刻" /></fieldset>
    {(['sm', 'md', 'lg'] as const).map(controlSize => <TimeInput key={controlSize} aria-label={'消费时间尺寸' + controlSize} controlSize={controlSize} />)}
    <TimeInput aria-label="原生尺寸时刻" size={12} controlSize="sm" />
    <TimeInput aria-label="填充时刻" variant="filled" /><TimeInput aria-label="无效时刻" invalid aria-describedby="time-error" /><p id="time-error">请检查时刻</p>
    <TimeInput aria-label="局部时刻" style={{ '--bu-time-input-fg': 'purple', '--bu-time-input-hover-bg': '#ede9fe', '--bu-time-input-radius': '6px' }} />
    <div style={{ '--bu-time-input-fg': 'red' } as CSSProperties}><TimeInput aria-label="独立时刻" /></div>
    <div data-bu-theme="dark"><TimeInput aria-label="深色时刻" /></div><div dir="rtl"><TimeInput aria-label="反向时刻" /></div>
    <div style={{ width: 140 }}><TimeInput aria-label="窄时刻" /></div>
    <output data-testid="time-result">{result}</output><output data-testid="time-changes">{changes}</output>
  </section>;
}
