import { useRef, useState, type CSSProperties } from 'react';
import { FormField } from 'block-ui/form-field';
import { Input } from 'block-ui/input';
import { Checkbox } from 'block-ui/checkbox';
import { Button } from 'block-ui/button';

export function FormFieldFixture() {
  const ref = useRef<HTMLDivElement>(null), group = useRef<HTMLFieldSetElement>(null);
  const [error, setError] = useState('字段需要修正'), [result, setResult] = useState('');
  return <section aria-label="FormField消费" style={{ maxWidth: 600, marginTop: 24 }}>
    <h2>FormField</h2><p id="external-field-help">外部帮助</p>
    <FormField ref={ref} label="关联字段" controlId="linked-field" required description="字段说明" error={error} invalid={false} describedBy="external-field-help linked-field-description external-field-help">
      {control => <Input {...control} defaultValue="原始内容" />}
    </FormField>
    <Button onClick={() => setError('')}>清除字段错误</Button><Button onClick={() => setResult(ref.current?.tagName + ':' + group.current?.tagName)}>读取字段引用</Button>
    <FormField as="fieldset" ref={group} label="报表分组" controlId="linked-group" description="选择需要的报告" disabled>
      {control => <div {...control} role="group"><Checkbox label="组内日报" defaultChecked /><Checkbox label="组内月报" /></div>}
    </FormField>
    <FormField as="fieldset" label="横排分组" controlId="horizontal-group" labelPosition="start" description="宽屏标签在行首">{control => <div {...control} role="group"><Checkbox label="横排日报" /></div>}</FormField>
    <FormField label="横排字段" controlId="horizontal-field" labelPosition="start" style={{ '--bu-form-field-label-width': '120px' }}>{control => <Input {...control} />}</FormField>
    <FormField label="局部字段" controlId="local-field" style={{ '--bu-form-field-gap': '16px' }} partStyles={{ label: { color: 'purple' } }}>{control => <Input {...control} />}</FormField>
    <div style={{ '--bu-form-field-gap': '32px' } as CSSProperties}><FormField label="独立字段" controlId="separate-field">{control => <Input {...control} />}</FormField></div>
    <div data-bu-theme="dark"><FormField label="深色字段" controlId="dark-field" description="深色说明">{control => <Input {...control} />}</FormField></div>
    <div dir="rtl"><FormField label="反向标签" controlId="rtl-field" labelPosition="start">{control => <Input {...control} />}</FormField></div>
    <div style={{ width: 180 }}><FormField label={'长标签'.repeat(12)} controlId="long-field" description={'长说明'.repeat(20)} error={'长错误'.repeat(20)}>{control => <Input {...control} />}</FormField></div>
    <output data-testid="field-result">{result}</output>
  </section>;
}
