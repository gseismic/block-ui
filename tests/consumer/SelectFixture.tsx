import { useRef, useState, type CSSProperties } from 'react';
import { Select } from 'block-ui/select';
import { Button } from 'block-ui/button';

const formats = [{ key: 'csv', label: 'CSV表格' }, { key: 'xlsx', label: 'Excel暂不可用', disabled: true }, { key: 'json', label: 'JSON数据' }, { key: '0', label: '字符串零' }];
const periods = [{ key: 'daily', label: '日报' }, { key: 'weekly', label: '周报' }, { key: 'monthly', label: '月报' }];
export function SelectFixture() {
  const ref = useRef<HTMLSelectElement>(null);
  const [result, setResult] = useState(''), [changes, setChanges] = useState(0), [cancelReset, setCancelReset] = useState(false);
  const [controlled, setControlled] = useState('csv'), [available, setAvailable] = useState(true), [dynamic, setDynamic] = useState('weekly');
  const items = available ? periods : periods.filter(item => item.key !== 'weekly');
  return <section aria-label="Select消费" style={{ maxWidth: 480, marginTop: 24 }}>
    <h2>Select</h2>
    <form id="select-form" onSubmit={event => { event.preventDefault(); setResult(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)))); }} onReset={event => { if (cancelReset) event.preventDefault(); }}>
      <Button type="submit">提交选择器表单</Button><Button type="reset">重置选择器表单</Button>
      <Select aria-label="禁用选择器" name="ignored" items={formats} value="csv" disabled />
    </form>
    <label htmlFor="native-select">报告格式选择</label>
    <Select id="native-select" ref={ref} className="consumer-select" name="format" form="select-form" required items={formats} defaultValue="csv" aria-describedby="select-help"
      onInvalid={() => setResult('选择器缺值')} onChange={event => { setChanges(value => value + 1); setResult(`${event.currentTarget.tagName}:${event.currentTarget.value}`); }} />
    <p id="select-help">选择要提交的报告格式</p>
    <label><input type="checkbox" checked={cancelReset} onChange={event => setCancelReset(event.currentTarget.checked)} />取消选择器重置</label>
    <Button onClick={() => { ref.current?.focus(); setResult(ref.current?.type ?? ''); }}>读取选择器引用</Button>
    <Button onClick={() => { const form = ref.current?.form; form?.reset(); if (form) setResult('同步重置:' + new FormData(form).get('format')); }}>同步读取选择器重置</Button>
    <output data-testid="select-result">{result}</output><output data-testid="select-changes">{changes}</output>
    <form onReset={() => setControlled('csv')} onSubmit={event => event.preventDefault()}>
      <Select aria-label="受控选择器" items={formats} value={controlled} onChange={event => setControlled(event.currentTarget.value)} />
      <Button type="reset">重置受控选择器</Button><Button onClick={() => setControlled('')}>清空受控选择器</Button>
    </form>
    <Select aria-label="拒绝选择请求" items={formats} value="csv" onChange={event => setResult('请求:' + event.currentTarget.value)} />
    <Select aria-label="动态业务周期" items={items} value={dynamic} onChange={event => { setDynamic(event.currentTarget.value); setChanges(value => value + 1); }} />
    <Select aria-label="原生动态周期" items={items} defaultValue="weekly" />
    <label>对照原生周期<select defaultValue="weekly"><option value="">请选择</option>{items.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}</select></label>
    <Button onClick={() => setAvailable(value => !value)}>切换选择器周报选项</Button><output data-testid="select-dynamic">{dynamic}</output>
    <Select aria-label="空选项选择器" items={[]} required /><Select aria-label="零值选择器" items={formats} defaultValue="0" />
    <Select aria-label="键盘列表选择器" items={formats} size={4} defaultValue="csv" onChange={event => setResult('键盘:' + event.currentTarget.value)} />
    <Select aria-label="列表空项选择器" items={formats} size={4} required />
    <fieldset disabled><legend>禁用选择字段组</legend><Select aria-label="字段组选择器" items={formats} /></fieldset>
    {(['sm', 'md', 'lg'] as const).map(controlSize => <Select key={controlSize} aria-label={`选择器尺寸${controlSize}`} items={formats} controlSize={controlSize} />)}
    <Select aria-label="填充选择器" items={formats} variant="filled" />
    <Select aria-label="无效选择器" items={formats} invalid aria-describedby="select-error" /><p id="select-error">请选择有效格式</p>
    <Select aria-label="原生无效选择器" items={formats} aria-invalid="grammar" />
    <Select aria-label="覆盖无效选择器" items={formats} invalid={false} aria-invalid="true" />
    <Select aria-label="局部选择器" items={formats} style={{ '--bu-select-fg': 'purple', '--bu-select-hover-bg': '#ede9fe', '--bu-select-radius': '6px', color: 'purple', width: 180 }} />
    <div style={{ '--bu-select-fg': 'red', '--bu-select-bg': 'pink' } as CSSProperties}><Select aria-label="独立选择器" items={formats} /></div>
    <div data-bu-theme="dark"><Select aria-label="深色选择器" items={formats} /></div>
    <div dir="rtl"><Select aria-label="反向选择器" items={formats} /></div>
    <div style={{ width: 160 }}><Select aria-label="长标签选择器" items={[{ key: 'long', label: '报告周期'.repeat(40) }]} defaultValue="long" /></div>
  </section>;
}
