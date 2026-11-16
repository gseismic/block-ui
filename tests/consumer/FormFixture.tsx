import { useRef, useState } from 'react';
import { Form } from 'block-ui/form';
import { Input } from 'block-ui/input';
import { Checkbox } from 'block-ui/checkbox';
import { Button } from 'block-ui/button';

export function FormFixture() {
  const ref = useRef<HTMLFormElement>(null), summary = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState(''), [events, setEvents] = useState<string[]>([]), [cancel, setCancel] = useState(false), [cancelReset, setCancelReset] = useState(false), [busy, setBusy] = useState(false), [count, setCount] = useState(0);
  return <section aria-label="Form消费" style={{ maxWidth: 600, marginTop: 24 }}>
    <h2>Form</h2>
    <Form id="consumer-native-form" ref={ref} name="report" onSubmit={event => { setEvents(list => [...list, 'native']); if (cancel) event.preventDefault(); }}
      onReset={event => { if (cancelReset) event.preventDefault(); }} submitting={busy}
      onValuesSubmit={(data, event) => {
        setEvents(list => [...list, 'values']); setCount(value => value + 1);
        setResult(JSON.stringify({ entries: [...data.entries()].map(([key, value]) => [key, typeof value === 'string' ? value : { name: value.name, size: value.size }]), prevented: event.defaultPrevented, form: event.currentTarget.tagName }));
      }} errorSummary={[{ fieldId: 'form:定位字段', message: '请检查报告名称' }]} summaryRef={summary}>
      <label htmlFor="form:定位字段">表单名称</label><Input id="form:定位字段" name="title" defaultValue="报告" required />
      <Checkbox label="格式CSV" name="format" value="csv" defaultChecked /><Checkbox label="格式JSON" name="format" value="json" defaultChecked />
      <Input aria-label="只读表单字段" name="readonly" value="保持" readOnly /><Input aria-label="禁用表单字段" name="ignored" defaultValue="忽略" disabled />
      <label>表单附件<input type="file" name="attachment" multiple /></label>
      <Button type="submit" name="intent" value="save">提交设置</Button><Button type="submit" name="intent" value="preview">预览设置</Button><Button type="reset">重置设置</Button>
    </Form>
    <Input aria-label="外部表单字段" name="outside" defaultValue="外部" form="consumer-native-form" />
    <label><input type="checkbox" checked={cancel} onChange={event => setCancel(event.currentTarget.checked)} />取消表单提交</label>
    <label><input type="checkbox" checked={cancelReset} onChange={event => setCancelReset(event.currentTarget.checked)} />取消表单重置</label>
    <Button onClick={() => setBusy(!busy)}>切换表单忙碌</Button>
    <Button onClick={() => { ref.current?.requestSubmit(); }}>程序提交设置</Button>
    <Button onClick={() => { summary.current?.focus(); setResult(ref.current?.tagName ?? ''); }}>读取表单引用</Button>
    <Form noValidate aria-label="跳过验证表单" onValuesSubmit={data => setResult('跳过:' + data.get('empty'))}><Input aria-label="跳过必填字段" name="empty" required /><Button type="submit">跳过验证提交</Button></Form>
    <Form action="/native-submit" method="post" aria-label="原生导航表单"><Input name="native" defaultValue="保留" aria-label="原生导航字段" /><Button type="submit">原生导航提交</Button></Form>
    <Form layout="inline" aria-label="行内表单" style={{ '--bu-form-gap': '24px' }}><Input aria-label="行内第一项" /><Input aria-label="行内第二项" /></Form>
    <output data-testid="form-result">{result}</output><output data-testid="form-events">{events.join(',')}</output><output data-testid="form-count">{count}</output>
  </section>;
}
