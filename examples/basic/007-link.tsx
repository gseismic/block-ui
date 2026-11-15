// 用途：原生文档导航、宿主取消、新窗口、下载以及局部链接样式的代码/UI 对照。
// 仓库运行：根目录 pnpm install、pnpm demo，打开打印地址下的 /link。
// 离线运行：pnpm examples:build 后双击 examples/html/link.html。
// 独立运行：安装本库打包文件、React/ReactDOM，提供 #root 并以本 TSX 为入口。
// 预期：页内跳转、取消导航、新窗口和下载都使用浏览器原生行为，无网络服务依赖。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Link } from 'block-ui/link';
import 'block-ui/link/style.css';
import 'block-ui/theme.css';

const pageStyles = `
  body { margin: 0; background: #f8fafc; }
  .example-page { box-sizing: border-box; max-width: 1120px; margin: auto; padding: 40px 24px 64px; font: 16px/1.5 system-ui, sans-serif; }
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
  .example-preview p { margin-top: 0; }
  .example-result { margin: 16px 0 0; padding: 12px 16px; color: #334155; background: #f1f5f9; border-radius: 8px; font-size: 14px; }
  .example-target { margin-top: 24px; padding: 16px; border: 1px dashed #cbd5e1; border-radius: 8px; scroll-margin-top: 24px; }
  .example-target:focus { outline: 2px solid #2563eb; outline-offset: 2px; }
  .example-theme { padding: 16px; border-radius: 8px; background: var(--bu-surface); color: var(--bu-text); }
  @media (max-width: 760px) {
    .example-page { padding: 24px 16px 40px; }
    .example-comparison { grid-template-columns: minmax(0, 1fr); }
  }
`;

function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison">
    <pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre>
    <div className="example-preview">{children}</div>
  </div>;
}

function Example() {
  const [message, setMessage] = useState('尚未接管导航');
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style>
    <a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header">
      <p className="example-kicker">Link · 导航</p>
      <h1>链接与原生导航</h1>
      <p className="example-description">左侧阅读关键 JSX，右侧实际操作。示例使用本页和本地目录，在线、离线都可体验。</p>
    </header>
    <div className="example-grid">
      <section className="example-panel" aria-labelledby="link-basic">
        <h2 id="link-basic">阅读报告</h2>
        <p className="example-description">通过 href 跳到摘要；Tab 聚焦后按 Enter，或使用浏览器原生链接操作。</p>
        <Preview code={`<p>本期报告已发布，<Link href="#report-summary">阅读季度摘要</Link>。</p>
<div id="report-summary" tabIndex={-1}>
  季度摘要：收入同比增长 12%。
</div>`}>
          <p>本期报告已发布，<Link href="#report-summary">阅读季度摘要</Link>。</p>
          <div className="example-target" id="report-summary" tabIndex={-1}>季度摘要：收入同比增长 12%。</div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="link-intercept">
        <h2 id="link-intercept">宿主接管导航</h2>
        <p className="example-description">应用可以取消本次默认跳转，并展示自己的内容或调用路由。</p>
        <Preview code={`function RoutedLink() {
  const [message, setMessage] = useState('尚未接管导航');
  return <>
    <Link href="#report-detail" onClick={event => {
      event.preventDefault();
      setMessage('已在当前视图打开报告详情');
    }}>在当前视图查看详情</Link>
    <p role="status">{message}</p>
  </>;
}`}>
          <Link href="#report-detail" onClick={event => {
            event.preventDefault(); setMessage('已在当前视图打开报告详情');
          }}>在当前视图查看详情</Link>
          <p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="link-window">
        <h2 id="link-window">新窗口阅读</h2>
        <p className="example-description">可见文字提示新窗口；装饰箭头不重复进入名称。新窗口不会获得 opener 或来源信息。</p>
        <Preview code={`<Link href="./index.html" target="_blank" showExternal>
  打开组件目录（新窗口）
</Link>`}>
          <Link href="./index.html" target="_blank" showExternal>打开组件目录（新窗口）</Link>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="link-download">
        <h2 id="link-download">下载和富内容</h2>
        <p className="example-description">下载使用原生 download；图形和文字可以直接作为 children，图形标为装饰。</p>
        <Preview code={`<Link href="data:text/plain;charset=utf-8,report-summary" download="summary.txt">
  下载报告摘要
</Link>
<Link href="#report-summary" underline="always">
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
    <path d="M4 2h6l2 2v10H4z" fill="none" stroke="currentColor" />
  </svg> 阅读带图标的摘要
</Link>`}>
          <div className="example-stack">
            <div><Link href="data:text/plain;charset=utf-8,report-summary" download="summary.txt">下载报告摘要</Link></div>
            <div><Link href="#report-summary" underline="always">
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M4 2h6l2 2v10H4z" fill="none" stroke="currentColor" /></svg> 阅读带图标的摘要
            </Link></div>
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="link-style">
        <h2 id="link-style">主题和局部外观</h2>
        <p className="example-description">常见变体用参数表达，临时外观可使用标准 style 和实例颜色变量。</p>
        <Preview code={`<Link href="#report-summary" underline="always" tone="neutral">常驻下划线</Link>
<Link href="#report-summary" underline="none">简洁链接</Link>
<div data-bu-theme="dark">
  <Link href="#report-summary">深色主题摘要</Link>
</div>
<Link href="#report-summary" style={{
  '--bu-link-fg': '#6d28d9',
  '--bu-link-hover-fg': '#5b21b6',
  fontWeight: 600,
}}>品牌摘要</Link>`}>
          <div className="example-stack">
            <div><Link href="#report-summary" underline="always" tone="neutral">常驻下划线</Link></div>
            <div><Link href="#report-summary" underline="none">简洁链接</Link></div>
            <div className="example-theme" data-bu-theme="dark"><Link href="#report-summary">深色主题摘要</Link></div>
            <div><Link href="#report-summary" style={{ '--bu-link-fg': '#6d28d9', '--bu-link-hover-fg': '#5b21b6', fontWeight: 600 }}>品牌摘要</Link></div>
          </div>
        </Preview>
      </section>
    </div>
  </main>;
}

const root = document.getElementById('root');
if (!root) throw new Error('Link 示例需要 HTML 中存在 #root 容器。');
createRoot(root).render(<Example />);
