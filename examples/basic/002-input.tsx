// 用途：以代码/UI 对照分组比较输入框外观与状态，保留受控/非受控输入的原生表单场景。
// 仓库运行：在仓库根执行 pnpm install、pnpm demo，打开终端打印地址下的 /input。
// 离线 HTML：pnpm examples:build 后双击 examples/html/input.html。
// 独立运行：安装本库打包文件、React/ReactDOM，TSX 项目以本文件为入口并提供 #root。
// 预期：输入报告名称与收件邮箱，提交后显示 FormData；没有网络请求或 Markdown 依赖。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Input } from 'block-ui/input';
import { Button } from 'block-ui/button';
import 'block-ui/input/style.css';
import 'block-ui/button/style.css';
import 'block-ui/theme.css';

// 本例保留自己的页面样式，不依赖按钮例子或其他展示文件。
const pageStyles = `
  body { margin: 0; }
  .example-page {
    box-sizing: border-box; max-width: 1160px; margin: auto; padding: 20px clamp(16px, 4vw, 48px) 64px;
    font: 15px/1.55 "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif;
    counter-reset: section;
  }
  .example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; text-decoration: none; }
  .example-back:hover { color: #1d4ed8; text-decoration: underline; }
  .example-header { position: relative; margin: 16px 0 28px; border-bottom: 1px solid #dde4ef; padding-bottom: 24px; }
  .example-header h1 { margin: 4px 0; font-size: clamp(26px, 4vw, 36px); line-height: 1.4; letter-spacing: -.025em; }
  .example-kicker { margin: 0; color: #1d4ed8; font: 600 14px/1.5 ui-monospace, monospace; }
  .example-description { margin: 4px 0 16px; color: #536079; font-size: 14px; }
  .example-header .example-description { margin: 8px 0 0; }
  .example-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 36px; }
  .example-panel { min-width: 0; counter-increment: section; }
  .example-panel h2 { display: flex; align-items: center; gap: 12px; margin: 0; font-size: 20px; }
  .example-panel h2::before { content: counter(section, decimal-leading-zero); color: #315aba; font: 600 14px ui-monospace, monospace; }
  .example-comparison {
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border: 1px solid #dbe3ef;
    border-radius: 16px; box-shadow: 0 4px 12px #18376a06; background: linear-gradient(to right, #f5f8fd 50%, white 50%);
  }
  .example-source, .example-preview { box-sizing: border-box; min-width: 0; padding: 20px 24px 24px; }
  .example-source {
    margin: 0; max-height: 24rem; overflow: auto; scrollbar-width: thin; border-inline-end: 1px solid #dde4ef;
    color: #26456e; font: 13px/1.7 ui-monospace, monospace; tab-size: 2; white-space: pre-wrap; overflow-wrap: anywhere; border-radius: 16px 0 0 16px;
  }
  .example-source:focus-visible { outline: 2px solid #2563eb; outline-offset: -2px; }
  .example-preview { overflow-wrap: anywhere; }
  .example-source::before, .example-preview::before {
    display: block; margin-bottom: 16px; font: 600 12px/20px sans-serif; letter-spacing: .06em; color: #526582;
  }
  .example-source::before { content: "JSX"; }
  .example-preview::before { content: "交互预览"; color: #1d4ed8; }
  .example-result { margin: 16px 0 0; padding: 10px 12px; border-radius: 8px; color: #36537a; background: #eff5ff; font-size: 14px; }
  .example-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .example-theme { padding: 16px; border: 1px solid #dae2ec; border-radius: 12px; }
  .example-form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; align-items: start; }
  .example-field { display: grid; min-width: 0; gap: 8px; font-size: 14px; }
  .example-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
  .example-error { margin: 0; color: #b91c1c; font-size: 14px; }
  .example-feature { margin-bottom: 36px; }
  .example-field input { font-size: 16px; }
  @media (max-width: 760px) {
    .example-page { padding: 8px 16px 40px; }
    .example-header { margin: 8px 0 20px; padding-bottom: 16px; }
    .example-grid { gap: 28px; }
    .example-comparison { grid-template-columns: minmax(0, 1fr); background: white; }
    .example-source, .example-preview { padding: 16px; }
    .example-source { background: #f5f8fd; max-height: 140px; border-radius: 16px 16px 0 0; border: 0; border-bottom: 1px solid #dde4ef; }
    .example-source::before, .example-preview::before { margin-bottom: 8px; }
  }
`;

function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison">
    <pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre>
    <div className="example-preview">{children}</div>
  </div>;
}

function Example() {
  const [title, setTitle] = useState('月度报告');
  const [message, setMessage] = useState('');
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style>
    <a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header">
      <p className="example-kicker">Input · 表单</p>
      <h1>输入与原生表单</h1>
      <p className="example-description">试填报告名称和邮箱，查看输入框在编辑、校验和重置时的变化。</p>
    </header>

    <section className="example-panel example-feature" aria-labelledby="input-try">
      <h2 id="input-try">完整表单</h2>
      <p className="example-description">输入报告名称和收件邮箱，体验浏览器校验与提交反馈。</p>
      <Preview code={`const [title, setTitle] = useState('月度报告');
const [message, setMessage] = useState('');

<form onSubmit={event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  setMessage(\`已提交：\${data.get('title')}，收件人 \${data.get('email')}\`);
}} onReset={() => { setTitle('月度报告'); setMessage(''); }}>
  <label>报告名称<Input name="title" required value={title}
    onChange={e => setTitle(e.currentTarget.value)} /></label>
  <label>收件邮箱<Input name="email" type="email" required
    autoComplete="email" placeholder="name@example.com" /></label>
  <Button type="submit">生成报告</Button>
  <Button type="reset" variant="outline" tone="neutral">重置表单</Button>
</form>
<p role="status">{message || '提交后将在这里显示报告名称和收件邮箱。'}</p>`}>
      <form className="example-form" onSubmit={event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setMessage(`已提交：${data.get('title')}，收件人 ${data.get('email')}`);
      }} onReset={() => { setTitle('月度报告'); setMessage(''); }}>
        <label className="example-field" htmlFor="report-title">报告名称
          <Input id="report-title" name="title" required value={title} onChange={event => setTitle(event.currentTarget.value)} />
        </label>
        <label className="example-field" htmlFor="report-email">收件邮箱
          <Input id="report-email" name="email" type="email" autoComplete="email" placeholder="name@example.com" required />
        </label>
        <div className="example-row">
          <Button type="submit">生成报告</Button>
          <Button type="reset" variant="outline" tone="neutral">重置表单</Button>
        </div>
      </form>
      <p className="example-result" role="status">{message || '提交后将在这里显示报告名称和收件邮箱。'}</p>
      </Preview>
    </section>

    <div className="example-grid">
      <section className="example-panel" aria-labelledby="input-variants">
        <h2 id="input-variants">外观</h2>
        <p className="example-description">描边、填充与无边框三种外观，按所在界面选择。</p>
      <Preview code={`<label>描边输入<Input variant="outlined" placeholder="清晰的输入边界" /></label>
<label>填充输入<Input variant="filled" placeholder="柔和的背景区分" /></label>
<label>无边框输入<Input variant="unstyled" placeholder="融入当前内容区域" /></label>`}>
        <div className="example-stack">
          <label className="example-field">描边输入<Input variant="outlined" placeholder="清晰的输入边界" /></label>
          <label className="example-field">填充输入<Input variant="filled" placeholder="柔和的背景区分" /></label>
          <label className="example-field">无边框输入<Input variant="unstyled" placeholder="融入当前内容区域" /></label>
        </div>
      </Preview>
      </section>

      <section className="example-panel" aria-labelledby="input-sizes">
        <h2 id="input-sizes">尺寸</h2>
        <p className="example-description">三档视觉高度，保持相同的原生输入行为。</p>
      <Preview code={`<label>小尺寸<Input controlSize="sm" placeholder="紧凑场景" /></label>
<label>默认尺寸<Input controlSize="md" placeholder="常规表单" /></label>
<label>大尺寸<Input controlSize="lg" placeholder="突出的输入入口" /></label>`}>
        <div className="example-stack">
          <label className="example-field">小尺寸<Input controlSize="sm" placeholder="紧凑场景" /></label>
          <label className="example-field">默认尺寸<Input controlSize="md" placeholder="常规表单" /></label>
          <label className="example-field">大尺寸<Input controlSize="lg" placeholder="突出的输入入口" /></label>
        </div>
      </Preview>
      </section>

      <section className="example-panel" aria-labelledby="input-states">
        <h2 id="input-states">字段状态</h2>
        <p className="example-description">空值、只读、禁用和错误，状态都有对应说明。</p>
      <Preview code={`<label>正常输入<Input placeholder="请输入内容" /></label>
<label>只读输入<Input readOnly defaultValue="可以选择并复制的内容" /></label>
<label>禁用输入<Input disabled defaultValue="当前不可编辑" /></label>
<label htmlFor="example-invalid">错误提示</label>
<Input id="example-invalid" type="email" invalid defaultValue="reader@"
  aria-describedby="example-input-error" />
<p id="example-input-error">请输入有效的邮箱地址。</p>`}>
        <div className="example-stack">
          <label className="example-field">正常输入<Input placeholder="请输入内容" /></label>
          <label className="example-field">只读输入<Input readOnly defaultValue="可以选择并复制的内容" /></label>
          <label className="example-field">禁用输入<Input disabled defaultValue="当前不可编辑" /></label>
          <div className="example-field">
            <label htmlFor="example-invalid">错误提示</label>
            <Input id="example-invalid" type="email" invalid defaultValue="reader@" aria-describedby="example-input-error" />
            <p className="example-error" id="example-input-error">请输入有效的邮箱地址。</p>
          </div>
        </div>
      </Preview>
      </section>

      <section className="example-panel" aria-labelledby="input-types">
        <h2 id="input-types">常见用途</h2>
        <p className="example-description">搜索、密码与网址使用各自的原生输入类型。</p>
      <Preview code={`<label>搜索内容<Input type="search" placeholder="搜索报告" /></label>
<label>密码输入<Input type="password" autoComplete="off"
  placeholder="输入后以圆点显示" /></label>
<label>网址输入<Input type="url" placeholder="https://example.com" /></label>`}>
        <div className="example-stack">
          <label className="example-field">搜索内容<Input type="search" placeholder="搜索报告" /></label>
          <label className="example-field">密码输入<Input type="password" autoComplete="off" placeholder="输入后以圆点显示" /></label>
          <label className="example-field">网址输入<Input type="url" placeholder="https://example.com" /></label>
        </div>
      </Preview>
      </section>

      <section className="example-panel" aria-labelledby="input-custom">
        <h2 id="input-custom">局部外观</h2>
        <p className="example-description">修改指定输入框的颜色和圆角，不影响相邻字段。</p>
      <Preview code={`<label>自定义输入<Input placeholder="紫色描边与圆角" style={{
  '--bu-input-fg': '#6d28d9', '--bu-input-border': '#8b5cf6',
  '--bu-input-radius': '14px', '--bu-input-focus': '#7c3aed',
}} /></label>
<label>相邻默认输入<Input placeholder="仍然使用默认外观" /></label>`}>
        <div className="example-stack">
          <label className="example-field">自定义输入<Input placeholder="紫色描边与圆角" style={{ '--bu-input-fg': '#6d28d9', '--bu-input-border': '#8b5cf6', '--bu-input-radius': '14px', '--bu-input-focus': '#7c3aed' }} /></label>
          <label className="example-field">相邻默认输入<Input placeholder="仍然使用默认外观" /></label>
        </div>
      </Preview>
      </section>

      <section className="example-panel" aria-labelledby="input-themes">
        <h2 id="input-themes">主题</h2>
        <p className="example-description">同样的填充输入，跟随所在区域的浅色或深色主题。</p>
      <Preview code={`<div data-bu-theme="light">
  <label>浅色主题输入<Input variant="filled" placeholder="浅色区域" /></label>
</div>
<div data-bu-theme="dark">
  <label>深色主题输入<Input variant="filled" placeholder="深色区域" /></label>
</div>`}>
        <div className="example-stack">
          <div className="example-theme" data-bu-theme="light"><label className="example-field">浅色主题输入<Input variant="filled" placeholder="浅色区域" /></label></div>
          <div className="example-theme" data-bu-theme="dark"><label className="example-field">深色主题输入<Input variant="filled" placeholder="深色区域" /></label></div>
        </div>
      </Preview>
      </section>
    </div>
  </main>;
}
const container=document.getElementById('root');
if(!container)throw new Error('示例需要一个 id="root" 的容器');
createRoot(container).render(<Example />);
