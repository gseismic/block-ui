/**
 * 用途：原生凭据表单、受控显隐、保留选区及外观状态，四组代码/UI。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/password-input.html；或 pnpm demo 打开 /password-input。
 * 前置：已声明的 Node/pnpm/React；无账号、后端或网络，只使用公开入口。
 * 预期：切换显隐不改变值/选区，不提交表单；示例只报告状态/长度，不回显或存储密码。
 */
import { useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { PasswordInput } from 'block-ui/password-input';
import { Button } from 'block-ui/button';
import 'block-ui/password-input/style.css';
import 'block-ui/button/style.css';
import 'block-ui/theme.css';
const pageStyles = `
body { margin: 0; background: #f8fafc; }
.example-page { box-sizing: border-box; max-width: 1120px; margin: auto; padding: 40px 24px 64px; font: 16px/1.5 system-ui, sans-serif; }
.example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; text-underline-offset: 4px; }
.example-header { margin: 24px 0 32px; } .example-header h1 { margin: 8px 0; font-size: 32px; line-height: 1.25; }
.example-kicker { color: #475569; font-size: 12px; } .example-description { margin: 8px 0 24px; color: #475569; font-size: 14px; }
.example-panels { display: grid; gap: 24px; } .example-panel { min-width: 0; padding: 24px; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; }
.example-panel h2 { margin: 0; font-size: 24px; }
.example-comparison { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: start; }
.example-source { box-sizing: border-box; min-width: 0; max-width: 100%; margin: 0; padding: 16px; overflow: auto; border: 1px solid #e2e8f0; border-radius: 8px; color: #e2e8f0; background: #0f172a; font: 14px/1.6 ui-monospace, monospace; tab-size: 2; }
.example-source:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; } .example-preview { min-width: 0; overflow-wrap: anywhere; }
.example-result { margin: 16px 0 0; padding: 12px 16px; color: #334155; background: #f1f5f9; border-radius: 8px; font-size: 14px; }
.example-field { display: grid; gap: 8px; margin-bottom: 16px; } .example-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 16px; }
@media (max-width: 760px) { .example-page { padding: 24px 16px 40px; } .example-comparison { grid-template-columns: minmax(0, 1fr); } }
`;

function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre><div className="example-preview">{children}</div></div>;
}
function Example() {
  const [message, setMessage] = useState('尚未确认演示凭据');
  const [password, setPassword] = useState(''), [visible, setVisible] = useState(false);
  const editing = useRef<HTMLInputElement>(null);
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header"><p className="example-kicker">PasswordInput · 表单</p><h1>密码输入与显隐核对</h1><p className="example-description">每组左代码右UI。值交给原生输入与宿主，显隐独立；所有内容仅供本地演示。</p></header>
    <div className="example-panels">
      <section className="example-panel" aria-labelledby="password-form"><h2 id="password-form">确认演示凭据</h2><p className="example-description">原生name、autocomplete、required与reset。显隐按钮不提交表单，重置只重置输入值。</p>
        <Preview code={['<form onSubmit={event => {', '  event.preventDefault();', '  setMessage("已确认演示凭据");', '}}>', '  <label htmlFor="account-password">演示密码</label>', '  <PasswordInput id="account-password" name="password"', '    autoComplete="current-password" required minLength={8} />', '  <Button type="submit">确认凭据</Button>', '  <Button type="reset">清空输入</Button>', '</form>'].join('\n')}>
          <form onSubmit={event => { event.preventDefault(); setMessage('已确认演示凭据'); }} onReset={() => setMessage('已清空演示输入')}>
            <div className="example-field"><label htmlFor="account-password">演示密码</label><PasswordInput id="account-password" name="password" autoComplete="current-password" required minLength={8} revealLabel="显示演示密码" /></div>
            <div className="example-actions"><Button type="submit">确认凭据</Button><Button type="reset" variant="outline">清空输入</Button></div>
          </form><p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="password-controlled"><h2 id="password-controlled">受控输入与统一遮盖</h2><p className="example-description">值与显隐分别受控，宿主可以随时重新遮盖；状态区只展示输入长度。</p>
        <Preview code={['const [password, setPassword] = useState("");', 'const [visible, setVisible] = useState(false);', '<PasswordInput aria-label="确认密码" value={password}', '  onChange={event => setPassword(event.currentTarget.value)}', '  visible={visible} onVisibleChange={setVisible}', '  autoComplete="new-password" />', '<Button onClick={() => setVisible(false)}>重新遮盖</Button>'].join('\n')}>
          <div className="example-field"><label htmlFor="confirm-password">确认密码</label><PasswordInput id="confirm-password" value={password} onChange={event => setPassword(event.currentTarget.value)} visible={visible} onVisibleChange={setVisible} autoComplete="new-password" revealLabel="显示确认密码" /></div><Button variant="outline" onClick={() => setVisible(false)}>重新遮盖</Button><p className="example-result" data-testid="password-example-length">已输入{password.length}个字符</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="password-edit"><h2 id="password-edit">选择后继续编辑</h2><p className="example-description">先选中片段，再用眼睛按钮切换显隐，选区保留；输入内容始终由原生输入管理。</p>
        <Preview code={['const editing = useRef<HTMLInputElement>(null);', '<PasswordInput inputRef={editing} aria-label="编辑演示口令"', '  defaultValue="demo-passphrase" autoComplete="off" />', '<Button onClick={() => {', '  editing.current?.focus();', '  editing.current?.setSelectionRange(5, 9);', '}}>选择中间片段</Button>'].join('\n')}>
          <div className="example-field"><label htmlFor="edit-password">编辑演示口令</label><PasswordInput id="edit-password" inputRef={editing} defaultValue="demo-passphrase" autoComplete="off" revealLabel="显示编辑口令" /></div><Button variant="outline" onClick={() => { editing.current?.focus(); editing.current?.setSelectionRange(5, 9); }}>选择中间片段</Button>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="password-appearance"><h2 id="password-appearance">外观、位置与状态</h2><p className="example-description">尺寸同步输入与按钮；只读仍可核对，禁用时两者都不可操作，实例外观按部位覆盖。</p>
        <Preview code={['<PasswordInput controlSize="sm" aria-label="小号口令" />', '<PasswordInput variant="filled" revealPlacement="start" aria-label="填充口令" />', '<PasswordInput defaultValue="demo-readonly" readOnly aria-label="只读口令" />', '<PasswordInput disabled aria-label="禁用口令" />', '<PasswordInput invalid aria-label="待修正口令" />', '<PasswordInput aria-label="局部口令" partStyles={{', '  input: { "--bu-input-border": "#6d28d9", "--bu-input-radius": "14px" },', '  reveal: { "--bu-button-fg": "#6d28d9" }', '}} />'].join('\n')}>
          <div style={{ display: 'grid', gap: 16 }}>{(['sm', 'md', 'lg'] as const).map(controlSize => <PasswordInput key={controlSize} controlSize={controlSize} aria-label={'口令尺寸' + controlSize} revealLabel={'显示' + controlSize + '口令'} />)}<PasswordInput variant="filled" revealPlacement="start" aria-label="填充口令" revealLabel="显示填充口令" /><PasswordInput defaultValue="demo-readonly" readOnly aria-label="只读口令" revealLabel="显示只读口令" /><PasswordInput disabled aria-label="禁用口令" revealLabel="显示禁用口令" /><PasswordInput invalid aria-label="待修正口令" aria-describedby="password-error" revealLabel="显示待修正口令" /><p id="password-error" style={{ margin: 0, color: '#b91c1c' }}>请检查演示口令</p><div data-bu-theme="dark" style={{ padding: 16, borderRadius: 8 }}><PasswordInput aria-label="深色口令" revealLabel="显示深色口令" /></div><PasswordInput aria-label="局部口令" revealLabel="显示局部口令" partStyles={{ input: { '--bu-input-border': '#6d28d9', '--bu-input-radius': '14px' }, reveal: { '--bu-button-fg': '#6d28d9' } }} /></div>
        </Preview>
      </section>
    </div>
  </main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('PasswordInput 示例需要 HTML 中存在 #root 容器。');
createRoot(root).render(<Example />);
