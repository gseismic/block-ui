import { useRef, useState, type CSSProperties } from 'react';
import { PasswordInput } from 'block-ui/password-input';
import { Button } from 'block-ui/button';

export function PasswordInputFixture() {
  const root = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState(''), [changes, setChanges] = useState(0), [toggles, setToggles] = useState(0);
  const [cancelReset, setCancelReset] = useState(false), [value, setValue] = useState('controlled-demo'), [shown, setShown] = useState(false);
  return <section aria-label="PasswordInput消费" style={{ maxWidth: 480, marginTop: 24 }}>
    <h2>PasswordInput</h2>
    <form id="password-native-form" onSubmit={event => { event.preventDefault(); const data = new FormData(event.currentTarget); setResult(`已提交:${String(data.get('credential')).length}:${data.has('ignored')}`); }} onReset={event => { if (cancelReset) event.preventDefault(); }}>
      <Button type="submit">提交口令表单</Button><Button type="reset">重置口令表单</Button>
      <PasswordInput name="ignored" aria-label="禁用口令输入" revealLabel="显示禁用输入" defaultValue="ignored-demo" disabled />
    </form>
    <label htmlFor="native-password">原生口令</label>
    <PasswordInput id="native-password" ref={root} inputRef={input} className="consumer-password" form="password-native-form" name="credential" defaultValue="demo-12345" required minLength={8} autoComplete="current-password" aria-describedby="password-help" revealLabel="显示原生口令"
      onChange={event => { setChanges(count => count + 1); setResult('INPUT:' + event.currentTarget.value.length); }} onInvalid={() => setResult('口令无效')}
      onVisibleChange={() => setToggles(count => count + 1)} />
    <p id="password-help">仅用于本地测试</p>
    <label><input type="checkbox" checked={cancelReset} onChange={event => setCancelReset(event.currentTarget.checked)} />取消口令重置</label>
    <Button onClick={() => { input.current?.focus(); setResult(`${root.current?.tagName}:${input.current?.tagName}:${input.current?.type}`); }}>读取口令引用</Button>
    <output data-testid="password-result">{result}</output><output data-testid="password-changes">{changes}</output><output data-testid="password-toggles">{toggles}</output>
    <form onSubmit={event => event.preventDefault()} onReset={() => { setValue('controlled-demo'); setShown(false); }}>
      <PasswordInput aria-label="受控口令" revealLabel="显示受控口令" value={value} onChange={event => setValue(event.currentTarget.value)} visible={shown} onVisibleChange={setShown} />
      <Button type="reset">重置受控口令</Button><Button onClick={() => setShown(current => !current)}>外部切换口令显隐</Button>
    </form>
    <PasswordInput aria-label="拒绝口令" revealLabel="请求显示拒绝口令" value="fixed-demo" onChange={() => setResult('拒绝值请求')} visible={false} onVisibleChange={() => setResult('拒绝显隐请求')} />
    <PasswordInput aria-label="只读口令输入" revealLabel="显示只读输入" defaultValue="readonly-demo" readOnly />
    <fieldset disabled><legend>禁用口令组</legend><PasswordInput aria-label="字段组口令" revealLabel="显示字段组口令" /></fieldset>
    {(['sm', 'md', 'lg'] as const).map(controlSize => <PasswordInput key={controlSize} controlSize={controlSize} aria-label={'消费口令尺寸' + controlSize} revealLabel={'显示消费' + controlSize} />)}
    <PasswordInput aria-label="填充口令输入" revealLabel="显示填充输入" variant="filled" />
    <PasswordInput aria-label="无效口令输入" revealLabel="显示无效输入" invalid aria-describedby="password-invalid-help" /><p id="password-invalid-help">请检查口令</p>
    <PasswordInput aria-label="局部口令输入" revealLabel="显示局部输入" partClassNames={{ input: 'custom-password-input', reveal: 'custom-password-reveal' }} style={{ '--bu-password-input-gap': '12px' }} partStyles={{ input: { '--bu-input-fg': 'purple', '--bu-input-radius': '6px' }, reveal: { '--bu-button-fg': 'purple', '--bu-button-radius': '6px' } }} />
    <div style={{ '--bu-password-input-gap': '80px', '--bu-input-fg': 'red', '--bu-button-fg': 'red' } as CSSProperties}><PasswordInput aria-label="独立口令输入" revealLabel="显示独立输入" /></div>
    <div data-bu-theme="dark"><PasswordInput aria-label="深色口令输入" revealLabel="显示深色输入" /></div>
    <PasswordInput dir="rtl" aria-label="反向口令输入" revealLabel="显示反向输入" />
    <PasswordInput aria-label="起始按钮口令" revealLabel="显示起始输入" revealPlacement="start" />
    <div style={{ width: 140 }}><PasswordInput aria-label="窄口令输入" revealLabel="显示窄输入" defaultValue="long-demo-passphrase" /></div>
  </section>;
}
