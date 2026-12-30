// 用途：以代码/UI 对照分组比较按钮的外观、尺寸、状态和主题，保留可操作的刷新场景。
// 仓库运行：在仓库根执行 pnpm install、pnpm demo，打开终端打印地址下的 /button。
// 离线 HTML：pnpm examples:build 后双击 examples/html/button.html。
// 独立运行：安装本库打包文件、React/ReactDOM，在 TSX 项目提供 #root 并以此文件为入口。
// 预期：点击增加刷新次数；紫色例外不改变旁边的默认按钮；无需后端或 Provider。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Button } from 'block-ui/button';
import 'block-ui/button/style.css';
import 'block-ui/theme.css';

// 页面样式留在本文件，使本例无需读取其他例子或共享展示框架。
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
  .example-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
  .example-samples { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 16px; }
  .example-label { display: block; margin-bottom: 8px; color: var(--bu-muted, #475569); font-size: 14px; }
  .example-toggle { display: flex; align-items: center; gap: 8px; width: fit-content; min-height: 44px; margin-top: 16px; font-size: 14px; }
  .example-feature { margin-bottom: 36px; }
  .example-keycap-link { display: inline-flex; align-items: center; min-height: 44px; color: #1d4ed8; font-size: 14px; text-underline-offset: 4px; }
  @media (min-width: 761px) { .example-keycap-link { position: absolute; right: 0; top: 24px; } }
  @media (max-width: 380px) { .example-samples { grid-template-columns: 1fr; } }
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

const variants = [
  ['solid', '实心按钮'], ['soft', '柔和按钮'], ['outline', '描边按钮'], ['ghost', '文字按钮'],
] as const;
const tones = [
  ['primary', '主要操作'], ['neutral', '次要操作'], ['success', '成功操作'],
  ['warning', '警告操作'], ['danger', '危险操作'],
] as const;
const arrowIcon = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;

function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison">
    <pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre>
    <div className="example-preview">{children}</div>
  </div>;
}

function Example() {
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const refreshReport = () => setCount(value => value + 1);
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style>
    <a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header">
      <p className="example-kicker">Button · 操作</p>
      <h1>按钮与局部外观</h1>
      <p className="example-description">刷新报告，试用不同样式、尺寸和状态的按钮。</p>
      <a className="example-keycap-link" href={location.protocol === 'file:' ? './button-keycaps.html' : './button-keycaps'}>查看机械键帽按钮</a>
    </header>

    <section className="example-panel example-feature" aria-labelledby="button-try">
      <h2 id="button-try">快速试用</h2>
      <p className="example-description">各组共用刷新计数，点击「清零计数」可重新开始。</p>
      <Preview code={`const [count, setCount] = useState(0);
const refreshReport = () => setCount(n => n + 1);

<Button onClick={refreshReport}>刷新报告</Button>
<Button variant="outline" tone="neutral"
  onClick={() => setCount(0)}>清零计数</Button>
<p role="status">已请求刷新 {count} 次</p>`}>
      <div className="example-row">
        <Button onClick={refreshReport}>刷新报告</Button>
        <Button variant="outline" tone="neutral" onClick={() => setCount(0)}>清零计数</Button>
      </div>
      <p className="example-result" role="status">已请求刷新 {count} 次</p>
      </Preview>
    </section>

    <div className="example-grid">
      <section className="example-panel" aria-labelledby="button-variants">
        <h2 id="button-variants">外观</h2>
        <p className="example-description">同一主色的四种表达，按操作的重要程度选择。</p>
      <Preview code={`<Button variant="solid" onClick={refreshReport}>实心按钮</Button>
<Button variant="soft" onClick={refreshReport}>柔和按钮</Button>
<Button variant="outline" onClick={refreshReport}>描边按钮</Button>
<Button variant="ghost" onClick={refreshReport}>文字按钮</Button>`}>
        <div className="example-samples">
          {variants.map(([variant, label]) => <div key={variant}>
            <span className="example-label">{variant}</span>
            <Button variant={variant} onClick={refreshReport}>{label}</Button>
          </div>)}
        </div>
      </Preview>
      </section>

      <section className="example-panel" aria-labelledby="button-tones">
        <h2 id="button-tones">语义颜色</h2>
        <p className="example-description">主要、次要与结果提示，颜色和文字共同表达含义。</p>
      <Preview code={`<Button tone="primary" onClick={refreshReport}>主要操作</Button>
<Button tone="neutral" onClick={refreshReport}>次要操作</Button>
<Button tone="success" onClick={refreshReport}>成功操作</Button>
<Button tone="warning" onClick={refreshReport}>警告操作</Button>
<Button tone="danger" onClick={refreshReport}>危险操作</Button>`}>
        <div className="example-row">
          {tones.map(([tone, label]) => <Button key={tone} tone={tone} onClick={refreshReport}>{label}</Button>)}
        </div>
      </Preview>
      </section>

      <section className="example-panel" aria-labelledby="button-sizes">
        <h2 id="button-sizes">尺寸</h2>
        <p className="example-description">小、中、大三档，适配紧凑工具栏到主要行动。</p>
      <Preview code={`<Button size="sm" onClick={refreshReport}>小尺寸</Button>
<Button size="md" onClick={refreshReport}>默认尺寸</Button>
<Button size="lg" onClick={refreshReport}>大尺寸</Button>`}>
        <div className="example-row">
          <Button size="sm" onClick={refreshReport}>小尺寸</Button>
          <Button size="md" onClick={refreshReport}>默认尺寸</Button>
          <Button size="lg" onClick={refreshReport}>大尺寸</Button>
        </div>
      </Preview>
      </section>

      <section className="example-panel" aria-labelledby="button-states">
        <h2 id="button-states">交互状态</h2>
        <p className="example-description">加载时阻止重复操作，可以保留原文案或显示提示。</p>
      <Preview code={`const [busy, setBusy] = useState(false);

<Button loading={busy} onClick={refreshReport}>加载示例</Button>
<Button disabled>禁用按钮</Button>
<Button loading loadingLabel="正在保存">保存</Button>
<label><input type="checkbox" checked={busy}
  onChange={e => setBusy(e.currentTarget.checked)} />显示加载状态</label>`}>
        <div className="example-row">
          <Button loading={busy} onClick={refreshReport}>加载示例</Button>
          <Button disabled>禁用按钮</Button>
          <Button loading loadingLabel="正在保存">保存</Button>
        </div>
        <label className="example-toggle"><input type="checkbox" checked={busy} onChange={event => setBusy(event.currentTarget.checked)} />显示加载状态</label>
      </Preview>
      </section>

      <section className="example-panel" aria-labelledby="button-icons">
        <h2 id="button-icons">图标与宽度</h2>
        <p className="example-description">图标可放在文字前后；整行按钮适合空间明确的区域。</p>
      <Preview code={`const arrowIcon = <svg width="16" height="16" viewBox="0 0 16 16"
  fill="none" stroke="currentColor" strokeWidth="1.5">
  <path d="M3 8h10M9 4l4 4-4 4" />
</svg>;

<Button icon={arrowIcon} onClick={refreshReport}>前置图标</Button>
<Button icon={arrowIcon} iconPosition="end" variant="outline"
  onClick={refreshReport}>后置图标</Button>
<Button fullWidth onClick={refreshReport}>整行按钮</Button>`}>
        <div className="example-stack">
          <div className="example-row">
            <Button icon={arrowIcon} onClick={refreshReport}>前置图标</Button>
            <Button icon={arrowIcon} iconPosition="end" variant="outline" onClick={refreshReport}>后置图标</Button>
          </div>
          <Button fullWidth onClick={refreshReport}>整行按钮</Button>
        </div>
      </Preview>
      </section>

      <section className="example-panel" aria-labelledby="button-themes">
        <h2 id="button-themes">主题与局部外观</h2>
        <p className="example-description">主题协调一片区域，局部外观只改变指定的按钮。</p>
      <Preview code={`<div data-bu-theme="light">
  <Button variant="outline" onClick={refreshReport}>浅色描边</Button>
  <Button variant="soft" onClick={refreshReport}>浅色柔和</Button>
</div>
<div data-bu-theme="dark">
  <Button variant="outline" onClick={refreshReport}>深色描边</Button>
  <Button variant="soft" onClick={refreshReport}>深色柔和</Button>
</div>
<Button variant="outline" style={{ color: '#6d28d9', borderRadius: 14 }}
  onClick={refreshReport}>自定义外观</Button>
<Button tone="neutral" style={{ borderRadius: 999 }}
  onClick={refreshReport}>胶囊按钮</Button>`}>
        <div className="example-stack">
          <div className="example-theme" data-bu-theme="light">
            <span className="example-label">浅色主题</span>
            <div className="example-row"><Button variant="outline" onClick={refreshReport}>浅色描边</Button><Button variant="soft" onClick={refreshReport}>浅色柔和</Button></div>
          </div>
          <div className="example-theme" data-bu-theme="dark">
            <span className="example-label">深色主题</span>
            <div className="example-row"><Button variant="outline" onClick={refreshReport}>深色描边</Button><Button variant="soft" onClick={refreshReport}>深色柔和</Button></div>
          </div>
          <div>
            <span className="example-label">局部颜色与圆角</span>
            <div className="example-row">
              <Button variant="outline" style={{ color: '#6d28d9', borderRadius: 14 }} onClick={refreshReport}>自定义外观</Button>
              <Button tone="neutral" style={{ borderRadius: 999 }} onClick={refreshReport}>胶囊按钮</Button>
            </div>
          </div>
        </div>
      </Preview>
      </section>
    </div>
  </main>;
}
const container = document.getElementById('root');
if (!container) throw new Error('示例需要一个 id="root" 的容器');
createRoot(container).render(<Example />);
