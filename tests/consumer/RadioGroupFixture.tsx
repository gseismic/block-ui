import { useRef, useState } from 'react';
import { RadioGroup, type RadioGroupItem } from 'block-ui/radio-group';

const basic = [{ key: 'daily', label: '日报' }, { key: 'paused', label: '暂停周报', disabled: true }, { key: 'monthly', label: '月报' }];
const dynamicItems = [{ key: 'a', label: '动态甲' }, { key: 'b', label: '动态乙' }, { key: 'c', label: '动态丙' }];
export function RadioGroupFixture() {
  const root = useRef<HTMLFieldSetElement>(null);
  const [value, setValue] = useState<string | null>('email');
  const [defaultValue, setDefaultValue] = useState('daily');
  const [cancel, setCancel] = useState(false);
  const [mounted, setMounted] = useState(true);
  const [items, setItems] = useState<readonly RadioGroupItem[]>(dynamicItems);
  const [result, setResult] = useState('');
  const [events, setEvents] = useState(0);
  return <section aria-label="单选组测试">
    <button>单选前操作</button><RadioGroup ref={root} id="native-radio-group" className="consumer-radio-group" label="报告周期" name="cycle" form="radio-group-form" items={basic} defaultValue={defaultValue} required onValueChange={key => { setResult(key); setEvents(n => n + 1); }} /><button>单选后操作</button>
    <form id="radio-group-form" onSubmit={event => { event.preventDefault(); setResult(String(new FormData(event.currentTarget).get('cycle'))); }} onReset={event => { if (cancel) event.preventDefault(); }}>
      <button type="submit">提交单选表单</button><button type="reset">重置单选表单</button>
      {mounted && <RadioGroup label="可卸载单选" name="mount" items={[{ key: 'a', label: '卸载甲' }, { key: 'b', label: '卸载乙' }]} />}
    </form>
    <button onClick={() => { const form = document.getElementById('radio-group-form') as HTMLFormElement; form.reset(); setResult('同步重置:' + new FormData(form).get('cycle')); }}>同步读取单选重置</button>
    <label><input type="checkbox" checked={cancel} onChange={event => setCancel(event.currentTarget.checked)} />取消单选重置</label>
    <button onClick={() => { root.current?.focus(); setResult(root.current?.tagName ?? ''); }}>读取单选组引用</button>
    <button onClick={() => setDefaultValue('monthly')}>改变单选默认属性</button>
    <button onClick={() => { (document.getElementById('radio-group-form') as HTMLFormElement).reset(); setMounted(false); }}>重置并卸载单选</button>
    <output data-testid="radio-group-result">{result}</output><output data-testid="radio-group-events">{events}</output>
    <form id="controlled-radio-form"><RadioGroup label="受控发送" name="delivery" value={value} onValueChange={setValue} items={[{ key: 'email', label: '邮件发送' }, { key: 'sms', label: '短信发送' }]} /><button type="reset">重置受控单选</button></form>
    <button onClick={() => setValue(null)}>清空受控单选</button><output data-testid="radio-group-value">{value ?? 'none'}</output>
    <RadioGroup label="拒绝单选变更" value="a" onValueChange={setResult} items={[{ key: 'a', label: '保留甲' }, { key: 'b', label: '拒绝乙' }]} />
    <RadioGroup label="动态选项" items={items} defaultValue="a" />
    <button onClick={() => setItems(list => list.some(item => item.key === 'a') ? list.filter(item => item.key !== 'a') : [...list, dynamicItems[0]!])}>增删动态甲</button>
    <button onClick={() => setItems(list => list.some(item => item.key === 'b') ? list.filter(item => item.key !== 'b') : [...list, dynamicItems[1]!])}>增删动态乙</button><button onClick={() => setItems(list => [...list].reverse())}>反转动态顺序</button>
    <RadioGroup label="默认独立一" items={[{ key: 'a', label: '独立一甲' }, { key: 'b', label: '独立一乙' }]} defaultValue="a" />
    <RadioGroup label="默认独立二" items={[{ key: 'a', label: '独立二甲' }, { key: 'b', label: '独立二乙' }]} defaultValue="a" />
    <RadioGroup label="空键选项" name="empty-key" items={[{ key: '', label: '空字符串键' }, { key: '0', label: '字符串零键' }]} onValueChange={key => setResult(JSON.stringify(key))} />
    <RadioGroup label="空列表" items={[]} />
    <RadioGroup label="必填空值" items={[{ key: 'a', label: '必填选项' }]} required value={null} onValueChange={setResult} />
    <RadioGroup label="禁用单选" items={basic} disabled defaultValue="daily" /><fieldset disabled><RadioGroup label="字段组禁用单选" items={basic} /></fieldset>
    <RadioGroup label="取消单选激活" items={[{ key: 'a', label: '取消甲' }, { key: 'b', label: '取消乙' }]} defaultValue="a" onClickCapture={event => event.preventDefault()} onValueChange={() => setResult('不应派发')} />
    <RadioGroup label="卡片选择" items={[{ key: 'short', label: '简版卡片' }, { key: 'full', label: '完整版卡片' }]} variant="cards" orientation="horizontal" defaultValue="short" gap={0} data-testid="radio-group-cards" />
    {(['sm', 'md', 'lg'] as const).map(controlSize => <RadioGroup key={controlSize} label={`单选尺寸${controlSize}`} controlSize={controlSize} items={[{ key: 'a', label: `尺寸${controlSize}选项` }]} />)}
    <RadioGroup label="局部单选" items={[{ key: 'a', label: '局部选项' }]} variant="cards" defaultValue="a" gap={20} style={{ '--bu-radio-group-gap': '3px', '--bu-radio-group-accent': '#6d28d9', '--bu-radio-group-selected-bg': '#ede9fe', '--bu-radio-group-radius': '6px', color: 'purple' }} />
    <div style={{ '--bu-radio-group-accent': 'red' } as import('react').CSSProperties}><RadioGroup label="独立单选样式" items={[{ key: 'a', label: '独立选项' }]} gap={-1} /></div>
    <div data-bu-theme="dark"><RadioGroup label="深色单选" items={[{ key: 'a', label: '深色选项' }]} variant="cards" /></div>
    <RadioGroup label="反向单选" dir="rtl" orientation="horizontal" items={[{ key: 'a', label: '方向甲' }, { key: 'b', label: '方向乙' }]} />
    <div style={{ width: 120 }}><RadioGroup label="长标签单选" variant="cards" items={[{ key: 'a', label: 'unbroken-report'.repeat(10) }]} /></div>
  </section>;
}
