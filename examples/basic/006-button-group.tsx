// 用途：代码/UI 对照展示命名的普通动作集合、连体布局、pending 与原生表单。
// 仓库运行：根目录 pnpm install、pnpm demo，打开打印地址下的 /button-group。
// 离线运行：pnpm examples:build 后双击 examples/html/button-group.html。
// 独立运行：安装本库打包文件、React/ReactDOM，提供 #root 并以本 TSX 为入口。
// 预期：操作回传原始 key；pendingKey=0 只禁用对应项；提交/重置使用原生表单行为。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ButtonGroup, type ButtonGroupAction, type ButtonGroupKey } from 'block-ui/button-group';
import { Input } from 'block-ui/input';
import 'block-ui/button-group/style.css';
import 'block-ui/input/style.css';
import 'block-ui/theme.css';

const pageStyles = `
  body { margin: 0; background: #f8fafc; }
  .example-page { box-sizing: border-box; max-width: 1120px; margin: auto; padding: 40px 24px 64px; font: 16px/1.5 system-ui, sans-serif; background: transparent; }
  .example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; text-underline-offset: 4px; }
  .example-header { margin: 24px 0 32px; }
  .example-header h1 { margin: 8px 0; font-size: 32px; line-height: 1.25; }
  .example-kicker { color: #475569; font-size: 12px; }
  .example-description { margin: 8px 0 24px; color: #475569; font-size: 14px; }
  .example-grid, .example-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; }
  .example-panel { min-width: 0; padding: 24px; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; }
  .example-panel h2 { margin: 0; font-size: 24px; }
  .example-comparison { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: start; }
  .example-source { box-sizing: border-box; min-width: 0; max-width: 100%; margin: 0; padding: 16px; overflow: auto; border: 1px solid #e2e8f0; border-radius: 8px; color: #e2e8f0; background: #0f172a; font: 14px/1.6 ui-monospace, monospace; tab-size: 2; }
  .example-source:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
  .example-preview { min-width: 0; overflow-wrap: anywhere; }
  .example-result { margin: 16px 0 0; padding: 12px 16px; color: #334155; background: #f1f5f9; border-radius: 8px; font-size: 14px; }
  .example-toggle { display: flex; align-items: center; min-height: 44px; gap: 8px; font-size: 14px; }
  .example-field { display: grid; min-width: 0; gap: 8px; font-size: 14px; }
  .example-theme { padding: 16px; border-radius: 8px; }
  @media (max-width: 760px) {
    .example-page { padding: 24px 16px 40px; }
    .example-comparison { grid-template-columns: minmax(0, 1fr); }
  }
`;

const actions: readonly ButtonGroupAction[] = [
  { key: 'save', label: '保存报告' },
  { key: 'export', label: '导出报告', variant: 'outline', tone: 'neutral' },
  { key: 'copy', label: '复制链接', variant: 'ghost', tone: 'neutral' },
];
const periods: readonly ButtonGroupAction[] = [
  { key: 'day', label: '日', variant: 'outline', tone: 'neutral' },
  { key: 'week', label: '周', variant: 'outline', tone: 'neutral' },
  { key: 'month', label: '月', variant: 'outline', tone: 'neutral' },
];
function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison">
    <pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre>
    <div className="example-preview">{children}</div>
  </div>;
}

function Example() {
  const [message, setMessage] = useState('尚未执行操作');
  const [busy, setBusy] = useState(true);
  const [formMessage, setFormMessage] = useState('尚未提交');
  const act = (key: ButtonGroupKey) => setMessage(`已选择：${String(key)}`);
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style>
    <a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header">
      <p className="example-kicker">ButtonGroup · 操作</p>
      <h1>按钮组与动作集合</h1>
      <p className="example-description">左侧阅读关键 JSX，右侧操作。普通按钮组保留 Tab 顺序，各演示的操作反馈显示在第一组。</p>
    </header>
    <div className="example-grid">
      <section className="example-panel" aria-labelledby="group-try">
        <h2 id="group-try">常用报告操作</h2>
        <p className="example-description">用一个命名 group 组织操作，回调只传动作键和原生事件。</p>
        <Preview code={`const actions: readonly ButtonGroupAction[] = [
  { key: 'save', label: '保存报告' },
  { key: 'export', label: '导出报告', variant: 'outline', tone: 'neutral' },
  { key: 'copy', label: '复制链接', variant: 'ghost', tone: 'neutral' },
];
const [message, setMessage] = useState('尚未执行操作');
const act = (key: ButtonGroupKey) => setMessage(\`已选择：\${String(key)}\`);

<ButtonGroup label="报告操作" actions={actions} onAction={act} />
<p role="status">{message}</p>`}>
          <ButtonGroup label="报告操作" actions={actions} onAction={act} />
          <p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="group-layout">
        <h2 id="group-layout">连体、纵向与换行</h2>
        <p className="example-description">连体保持一行且可局部滚动，松散组按剩余宽度换行。</p>
        <Preview code={`const periods: readonly ButtonGroupAction[] = [
  { key: 'day', label: '日', variant: 'outline', tone: 'neutral' },
  { key: 'week', label: '周', variant: 'outline', tone: 'neutral' },
  { key: 'month', label: '月', variant: 'outline', tone: 'neutral' },
];

<ButtonGroup label="时段" actions={periods} attached size="sm" onAction={act} />
<ButtonGroup label="纵向时段" actions={periods} attached
  orientation="vertical" onAction={act} />
<ButtonGroup label="松散换行" actions={actions} gap={12} onAction={act} />`}>
          <div className="example-stack">
            <ButtonGroup label="时段" actions={periods} attached size="sm" onAction={act} />
            <ButtonGroup label="纵向时段" actions={periods} attached orientation="vertical" onAction={act} />
            <div style={{ maxWidth: 180 }}><ButtonGroup label="松散换行" actions={actions} gap={12} onAction={act} /></div>
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="group-state">
        <h2 id="group-state">单项忙碌与禁用</h2>
        <p className="example-description">数字 0 是有效的 pendingKey，不会禁用字符串键“0”对应的另一项。</p>
        <Preview code={`const [busy, setBusy] = useState(true);

<ButtonGroup label="同步操作" pendingKey={busy ? 0 : null} onAction={act}
  actions={[
    { key: 0, label: '同步报告' },
    { key: '0', label: '重新检查', variant: 'outline', tone: 'neutral' },
    { key: 'locked', label: '无权限操作', disabled: true },
  ]} />
<label><input type="checkbox" checked={busy}
  onChange={e => setBusy(e.currentTarget.checked)} />显示同步加载</label>`}>
          <ButtonGroup label="同步操作" pendingKey={busy ? 0 : null} onAction={act} actions={[
            { key: 0, label: '同步报告' },
            { key: '0', label: '重新检查', variant: 'outline', tone: 'neutral' },
            { key: 'locked', label: '无权限操作', disabled: true },
          ]} />
          <label className="example-toggle"><input type="checkbox" checked={busy} onChange={event => setBusy(event.currentTarget.checked)} />显示同步加载</label>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="group-form">
        <h2 id="group-form">原生提交与重置</h2>
        <p className="example-description">动作可以只用 type；按钮组不额外创建 form 或劫持提交。</p>
        <Preview code={`const [formMessage, setFormMessage] = useState('尚未提交');

<form onSubmit={event => {
  event.preventDefault();
  setFormMessage(\`已提交：\${new FormData(event.currentTarget).get('report')}\`);
}} onReset={() => setFormMessage('尚未提交')}>
  <label>报告名称<Input name="report" defaultValue="月度报告" required /></label>
  <ButtonGroup label="表单操作" actions={[
    { key: 'submit', label: '提交报告', type: 'submit' },
    { key: 'reset', label: '重置表单', type: 'reset', variant: 'outline', tone: 'neutral' },
  ]} />
</form>
<p>{formMessage}</p>`}>
          <form className="example-stack" onSubmit={event => {
            event.preventDefault(); setFormMessage(`已提交：${new FormData(event.currentTarget).get('report')}`);
          }} onReset={() => setFormMessage('尚未提交')}>
            <label className="example-field">报告名称<Input name="report" defaultValue="月度报告" required /></label>
            <ButtonGroup label="表单操作" actions={[
              { key: 'submit', label: '提交报告', type: 'submit' },
              { key: 'reset', label: '重置表单', type: 'reset', variant: 'outline', tone: 'neutral' },
            ]} />
          </form>
          <p className="example-result" data-testid="group-form-result">{formMessage}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="group-theme">
        <h2 id="group-theme">主题与局部连体边角</h2>
        <p className="example-description">子按钮继承区域主题，根半径变量控制连体首尾，单项 style 保留例外。</p>
        <Preview code={`<div data-bu-theme="light">
  <ButtonGroup label="浅色报告操作" actions={actions} onAction={act} />
</div>
<div data-bu-theme="dark">
  <ButtonGroup label="深色报告操作" actions={actions} onAction={act} />
</div>
<ButtonGroup label="局部连体样式" attached onAction={act}
  style={{ '--bu-button-group-radius': '14px' }} actions={[
    { key: 'preview', label: '预览', variant: 'outline', tone: 'neutral' },
    { key: 'details', label: '详情', variant: 'outline', tone: 'neutral',
      style: { '--bu-button-fg': '#6d28d9' } },
  ]} />`}>
          <div className="example-stack">
            <div className="example-theme" data-bu-theme="light"><ButtonGroup label="浅色报告操作" actions={actions} onAction={act} /></div>
            <div className="example-theme" data-bu-theme="dark"><ButtonGroup label="深色报告操作" actions={actions} onAction={act} /></div>
            <ButtonGroup label="局部连体样式" attached onAction={act} style={{ '--bu-button-group-radius': '14px' }} actions={[
              { key: 'preview', label: '预览', variant: 'outline', tone: 'neutral' },
              { key: 'details', label: '详情', variant: 'outline', tone: 'neutral', style: { '--bu-button-fg': '#6d28d9' } },
            ]} />
          </div>
        </Preview>
      </section>
    </div>
  </main>;
}

const container = document.getElementById('root');
if (!container) throw new Error('示例需要一个 id="root" 的容器');
createRoot(container).render(<Example />);
