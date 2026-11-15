// 用途：代码/UI 对照展示图形动作、必需名称、方/圆形、尺寸、状态与主题。
// 仓库运行：根目录 pnpm install、pnpm demo，打开打印地址下的 /icon-button。
// 离线运行：pnpm examples:build 后双击 examples/html/icon-button.html。
// 独立运行：安装本库打包文件、React/ReactDOM，提供 #root 并以本 TSX 为入口。
// 预期：星形按钮切换收藏；忙碌/禁用不执行动作；无需图标库、Tooltip 或后端。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { IconButton } from 'block-ui/icon-button';
// 组合样式包含 Button，不需另行导入。
import 'block-ui/icon-button/style.css';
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
  .example-row { display: flex; flex-wrap: wrap; align-items: center; gap: 24px; }
  .example-sample { display: grid; justify-items: start; gap: 8px; font-size: 14px; }
  .example-result { margin: 16px 0 0; padding: 12px 16px; color: #334155; background: #f1f5f9; border-radius: 8px; font-size: 14px; }
  .example-toggle { display: flex; align-items: center; min-height: 44px; gap: 8px; margin-top: 16px; font-size: 14px; }
  .example-theme { padding: 16px; border-radius: 8px; }
  @media (max-width: 760px) {
    .example-page { padding: 24px 16px 40px; }
    .example-comparison { grid-template-columns: minmax(0, 1fr); }
  }
`;

const star = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z" /></svg>;
const refresh = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 7v5h-5M4 17v-5h5M5.5 7a8 8 0 0 1 13.7-1L20 12M4 12l.8 6a8 8 0 0 0 13.7-1" /></svg>;

function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison">
    <pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre>
    <div className="example-preview">{children}</div>
  </div>;
}

function Example() {
  const [saved, setSaved] = useState(false);
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(true);
  const act = () => setCount(n => n + 1);
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style>
    <a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header">
      <p className="example-kicker">IconButton · 操作</p>
      <h1>图标按钮与原生操作</h1>
      <p className="example-description">左侧阅读关键 JSX，右侧操作。名称由 aria-label 提供，图形不依赖外部图标库；后续演示共用动作计数。</p>
    </header>
    <div className="example-grid">
      <section className="example-panel" aria-labelledby="icon-try">
        <h2 id="icon-try">收藏开关</h2>
        <p className="example-description">点击星形图标切换收藏；名称保持不变，选中状态用 aria-pressed 表达。</p>
        <Preview code={`const star = <svg width="20" height="20" viewBox="0 0 24 24"
  fill="none" stroke="currentColor" strokeWidth="1.5">
  <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z" />
</svg>;
const [saved, setSaved] = useState(false);

<IconButton aria-label="收藏报告" icon={star} aria-pressed={saved}
  variant={saved ? 'soft' : 'ghost'} tone="primary"
  onClick={() => setSaved(value => !value)} />
<p role="status">{saved ? '报告已收藏' : '报告尚未收藏'}</p>`}>
          <IconButton aria-label="收藏报告" icon={star} aria-pressed={saved} variant={saved ? 'soft' : 'ghost'} tone="primary" onClick={() => setSaved(value => !value)} />
          <p className="example-result" role="status">{saved ? '报告已收藏' : '报告尚未收藏'}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="icon-shapes">
        <h2 id="icon-shapes">形状与外观</h2>
        <p className="example-description">方形、圆形与已有 Button 变体组合，图形沿用第一组的 star。</p>
        <Preview code={`const [count, setCount] = useState(0);
const act = () => setCount(n => n + 1);

<IconButton aria-label="方形操作" icon={star} onClick={act} />
<IconButton aria-label="圆形描边" icon={star} shape="circle"
  variant="outline" tone="primary" onClick={act} />
<IconButton aria-label="圆形实心" icon={star} shape="circle"
  variant="solid" tone="primary" onClick={act} />
<p>已执行 {count} 次</p>`}>
          <div className="example-row">
            <div className="example-sample"><IconButton aria-label="方形操作" icon={star} onClick={act} /><span>square · ghost</span></div>
            <div className="example-sample"><IconButton aria-label="圆形描边" icon={star} shape="circle" variant="outline" tone="primary" onClick={act} /><span>circle · outline</span></div>
            <div className="example-sample"><IconButton aria-label="圆形实心" icon={star} shape="circle" variant="solid" tone="primary" onClick={act} /><span>circle · solid</span></div>
          </div>
          <p className="example-result" data-testid="icon-action-count">已执行 {count} 次</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="icon-sizes">
        <h2 id="icon-sizes">尺寸</h2>
        <p className="example-description">三档尺寸保持等宽高；触屏下小尺寸也至少为 44px。</p>
        <Preview code={`<IconButton aria-label="小尺寸操作" icon={star} size="sm" onClick={act} />
<IconButton aria-label="默认尺寸操作" icon={star} size="md" onClick={act} />
<IconButton aria-label="大尺寸操作" icon={star} size="lg" onClick={act} />`}>
          <div className="example-row">
            <div className="example-sample"><IconButton aria-label="小尺寸操作" icon={star} size="sm" onClick={act} /><span>sm</span></div>
            <div className="example-sample"><IconButton aria-label="默认尺寸操作" icon={star} size="md" onClick={act} /><span>md</span></div>
            <div className="example-sample"><IconButton aria-label="大尺寸操作" icon={star} size="lg" onClick={act} /><span>lg</span></div>
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="icon-states">
        <h2 id="icon-states">禁用与忙碌</h2>
        <p className="example-description">忙碌时阻止重复操作，名称和按钮尺寸保留；关闭复选框后恢复。</p>
        <Preview code={`const refresh = <svg width="20" height="20" viewBox="0 0 24 24"
  fill="none" stroke="currentColor" strokeWidth="1.5">
  <path d="M20 7v5h-5M4 17v-5h5M5.5 7a8 8 0 0 1 13.7-1L20 12M4 12l.8 6a8 8 0 0 0 13.7-1" />
</svg>;
const [busy, setBusy] = useState(true);

<IconButton aria-label="禁用刷新" icon={refresh} disabled onClick={act} />
<IconButton aria-label="忙碌刷新" icon={refresh} shape="circle"
  loading={busy} onClick={act} />
<label><input type="checkbox" checked={busy}
  onChange={event => setBusy(event.currentTarget.checked)} />显示加载状态</label>`}>
          <div className="example-row">
            <div className="example-sample"><IconButton aria-label="禁用刷新" icon={refresh} disabled onClick={act} /><span>disabled</span></div>
            <div className="example-sample"><IconButton aria-label="忙碌刷新" icon={refresh} shape="circle" loading={busy} onClick={act} /><span>loading</span></div>
          </div>
          <label className="example-toggle"><input type="checkbox" checked={busy} onChange={event => setBusy(event.currentTarget.checked)} />显示加载状态</label>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="icon-themes">
        <h2 id="icon-themes">主题与局部样式</h2>
        <p className="example-description">颜色继承所在区域，公开 Button 变量控制局部外观，自有尺寸变量只作用于指定实例。</p>
        <Preview code={`<div data-bu-theme="light">
  <IconButton aria-label="浅色图标操作" icon={star} tone="primary" onClick={act} />
</div>
<div data-bu-theme="dark">
  <IconButton aria-label="深色图标操作" icon={star} tone="primary" onClick={act} />
</div>
<IconButton aria-label="自定义图标操作" icon={star} onClick={act}
  style={{ '--bu-icon-button-size': '60px', '--bu-button-fg': '#6d28d9',
    '--bu-button-radius': '14px' }} />`}>
          <div className="example-stack">
            <div className="example-theme" data-bu-theme="light"><IconButton aria-label="浅色图标操作" icon={star} tone="primary" onClick={act} /></div>
            <div className="example-theme" data-bu-theme="dark"><IconButton aria-label="深色图标操作" icon={star} tone="primary" onClick={act} /></div>
            <IconButton aria-label="自定义图标操作" icon={star} onClick={act} style={{ '--bu-icon-button-size': '60px', '--bu-button-fg': '#6d28d9', '--bu-button-radius': '14px' }} />
          </div>
        </Preview>
      </section>
    </div>
  </main>;
}

const container = document.getElementById('root');
if (!container) throw new Error('示例需要一个 id="root" 的容器');
createRoot(container).render(<Example />);
