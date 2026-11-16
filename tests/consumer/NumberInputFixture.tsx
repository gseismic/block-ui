import { useRef, useState, type CSSProperties } from 'react';
import { NumberInput } from 'block-ui/number-input';
import { Button } from 'block-ui/button';

export function NumberInputFixture() {
  const input = useRef<HTMLInputElement>(null), root = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState(''), [changes, setChanges] = useState(0), [cancel, setCancel] = useState(false);
  const [value, setValue] = useState<string | null>('2.50'), [large, setLarge] = useState<string | null>('9007199254740993.10');
  const [baseline, setBaseline] = useState('1.25');
  return <section aria-label="NumberInput消费" style={{ maxWidth: 480, marginTop: 24 }}>
    <h2>NumberInput</h2>
    <form id="number-native" onSubmit={event => { event.preventDefault(); setResult(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)))); }} onReset={event => { if (cancel) event.preventDefault(); }}>
      <Button type="submit">提交数值表单</Button><Button type="reset">重置数值表单</Button>
    </form>
    <label htmlFor="number-native-input">原生数量</label>
    <NumberInput id="number-native-input" ref={root} inputRef={input} form="number-native" name="quantity" defaultValue={baseline} min="-10" max="10" step="0.05" required showSteppers className="consumer-number" aria-describedby="number-help"
      onValueChange={next => { setChanges(count => count + 1); setResult('提交:' + (next ?? 'null')); }} onInvalidDraft={(text, reason) => setResult('无效:' + reason + ':' + text)} />
    <p id="number-help">确认后提交精确值</p>
    <label><input type="checkbox" checked={cancel} onChange={event => setCancel(event.currentTarget.checked)} />取消数值重置</label>
    <Button onClick={() => { input.current?.focus(); setResult(root.current?.tagName + ':' + input.current?.type); }}>读取数值引用</Button>
    <Button onClick={() => setBaseline('2.00')}>更换数值默认值</Button>
    <NumberInput aria-label="受控数值" value={value} onValueChange={setValue} />
    <Button onClick={() => setValue(null)}>清空受控数值</Button><Button onClick={() => setValue('2.50')}>恢复受控数值</Button>
    <NumberInput aria-label="拒绝数值请求" value="2.00" onValueChange={next => setResult('请求:' + next)} />
    <NumberInput aria-label="拒绝越界数值" value="-1" min="0" step="1" showSteppers incrementLabel="修正越界数值" decrementLabel="降低越界数值" onValueChange={next => setResult('越界请求:' + next)} />
    <NumberInput aria-label="大整数数值" value={large} onValueChange={setLarge} step="0.01" showSteppers incrementLabel="增加大整数" decrementLabel="减少大整数" />
    <NumberInput aria-label="格式化数值" defaultValue="12345.6789" grouping fractionDigits={2} name="formatted" onValueChange={next => setResult('格式原值:' + next)} />
    <NumberInput aria-label="非格点数值" defaultValue="1.3" min="0" max="2" step="0.2" showSteppers incrementLabel="提高到格点" decrementLabel="降低到格点" />
    <NumberInput aria-label="空范围数值" min="1.1" max="1.3" step="0.2" showSteppers incrementLabel="增加空范围" decrementLabel="减少空范围" />
    <NumberInput aria-label="只读数值" value="3.25" readOnly showSteppers name="readonly" form="number-native" />
    <form onSubmit={event => { event.preventDefault(); setResult('只读提交:' + new FormData(event.currentTarget).get('frozen')); }}>
      <NumberInput aria-label="只读越界数值" value="-1" min="0" readOnly name="frozen" /><Button type="submit">提交只读数值</Button>
    </form>
    <NumberInput aria-label="禁用数值" defaultValue="4" disabled showSteppers name="ignored" form="number-native" />
    <fieldset disabled><legend>禁用数值组</legend><NumberInput aria-label="字段组数值" defaultValue="2" showSteppers /></fieldset>
    {(['sm', 'md', 'lg'] as const).map(controlSize => <NumberInput key={controlSize} aria-label={'消费数值尺寸' + controlSize} controlSize={controlSize} />)}
    <NumberInput aria-label="局部数值" style={{ '--bu-number-input-gap': '16px' }} partStyles={{ input: { '--bu-input-fg': 'purple' }, increment: { '--bu-button-radius': '4px' } }} showSteppers />
    <div style={{ '--bu-number-input-gap': '24px' } as CSSProperties}><NumberInput aria-label="独立数值" showSteppers /></div>
    <div data-bu-theme="dark"><NumberInput aria-label="深色数值" /></div>
    <div dir="rtl"><NumberInput aria-label="反向数值" showSteppers /></div>
    <div style={{ width: 180 }}><NumberInput aria-label="窄数值" showSteppers /></div>
    <output data-testid="number-result">{result}</output><output data-testid="number-changes">{changes}</output>
  </section>;
}
