import { useRef, useState } from 'react';
import { Switch } from 'block-ui/switch';

export function SwitchFixture() {
  const ref = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(false);
  const [cancel, setCancel] = useState(false);
  const [result, setResult] = useState('');
  return <section aria-label="二态开关测试">
    <button>开关前操作</button><Switch ref={ref} id="native-switch" className="consumer-switch" label="报告通知" name="preferences" value="reports" form="switch-form" required showStateText /><button>开关后操作</button>
    <form id="switch-form" onSubmit={event => { event.preventDefault(); setResult(new FormData(event.currentTarget).getAll('preferences').join(',')); }} onReset={event => { if (cancel) event.preventDefault(); }}>
      <Switch label="邮件通知" name="preferences" defaultChecked showStateText /><Switch label="禁用偏好" name="preferences" value="disabled" defaultChecked disabled />
      <button type="submit">提交开关表单</button><button type="reset">重置开关表单</button>
    </form>
    <label><input type="checkbox" checked={cancel} onChange={event => setCancel(event.currentTarget.checked)} />取消开关重置</label>
    <button onClick={() => { ref.current?.focus(); setResult(ref.current?.type ?? ''); }}>读取开关引用</button><output data-testid="switch-result">{result}</output>
    <Switch label="受控开关" checked={value} onChange={event => { setValue(event.currentTarget.checked); setResult(String(event.currentTarget.checked)); }} />
    <Switch label="拒绝开关请求" checked={false} onChange={event => setResult('requested:' + event.currentTarget.checked)} />
    <Switch label="取消开关激活" onClick={event => event.preventDefault()} />
    <Switch label="受控禁用开关" checked disabled /><fieldset disabled><Switch label="字段组开关" defaultChecked /></fieldset>
    <Switch label="英文状态开关" showStateText stateText={{ on: 'ON', off: 'OFF' }} />
    <Switch label="无状态文字开关" />
    {(['sm', 'md', 'lg'] as const).map(controlSize => <Switch key={controlSize} label={`开关尺寸${controlSize}`} controlSize={controlSize} />)}
    {(['neutral', 'primary', 'success', 'warning', 'danger'] as const).map(tone => <Switch key={tone} label={`开关色调${tone}`} tone={tone} defaultChecked />)}
    <Switch label="局部开关" defaultChecked style={{ '--bu-switch-on-bg': '#6d28d9', '--bu-switch-thumb': '#fff', '--bu-switch-border': '#6d28d9', '--bu-switch-radius': '6px', '--bu-switch-focus': 'purple', color: 'purple' }} />
    <div style={{ '--bu-switch-on-bg': 'red', '--bu-switch-off-bg': 'red' } as import('react').CSSProperties}><Switch label="独立开关" defaultChecked /></div>
    <Switch label="标签后置开关" labelPosition="end" /><Switch label="反向开关" dir="rtl" showStateText />
    <div data-bu-theme="dark"><Switch label="深色开关" showStateText /></div>
    <div style={{ width: 150 }}><Switch label={'unbroken-report'.repeat(12)} data-testid="switch-long" /></div>
  </section>;
}
