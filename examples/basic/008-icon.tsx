// 用途：宿主 SVG/字形、装饰与命名、尺寸描边、原生按钮组合和主题的代码/UI 对照。
// 仓库运行：根目录 pnpm install、pnpm demo，打开打印地址下的 /icon。
// 离线运行：pnpm examples:build 后双击 examples/html/icon.html。
// 独立运行：安装本库打包文件、React/ReactDOM，提供 #root 并以本 TSX 为入口。
// 预期：图形不抢按钮名称；文字旁的图形为装饰，独立图形可命名；全部资源来自本文件。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Icon } from 'block-ui/icon';
import { Button } from 'block-ui/button';
import { IconButton } from 'block-ui/icon-button';
import 'block-ui/icon/style.css';
import 'block-ui/button/style.css';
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
  .example-row { display: flex; align-items: center; flex-wrap: wrap; gap: 16px; }
  .example-result { margin: 0 0 16px; padding: 12px 16px; color: #334155; background: #f1f5f9; border-radius: 8px; font-size: 14px; }
  .example-toggle { display: flex; align-items: center; min-height: 44px; gap: 8px; font-size: 14px; }
  .example-size { display: grid; justify-items: center; gap: 8px; font-size: 12px; color: #475569; }
  .example-theme { padding: 16px; border-radius: 8px; background: var(--bu-surface); color: var(--bu-text); }
  @media (max-width: 760px) {
    .example-page { padding: 24px 16px 40px; }
    .example-comparison { grid-template-columns: minmax(0, 1fr); }
  }
`;

const graphic = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
  <path d="M4 2h6l2 2v10H4zM6 7h4M6 10h4" />
</svg>;
const graphicSource = `const graphic = <svg viewBox="0 0 16 16" fill="none"
  stroke="currentColor" strokeWidth="1.5">
  <path d="M4 2h6l2 2v10H4zM6 7h4M6 10h4" />
</svg>;`;

function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison">
    <pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre>
    <div className="example-preview">{children}</div>
  </div>;
}

function Example() {
  const [archived, setArchived] = useState(false);
  const [message, setMessage] = useState('报告待归档');
  const [thick, setThick] = useState(false);
  const [saved, setSaved] = useState(false);
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style>
    <a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header">
      <p className="example-kicker">Icon · 图形</p>
      <h1>图形与可访问名称</h1>
      <p className="example-description">左侧关键 JSX，右侧实际图形。SVG 在本文件定义，不需要下载图标库。</p>
    </header>
    <div className="example-grid">
      <section className="example-panel" aria-labelledby="icon-basic">
        <h2 id="icon-basic">图文报告状态</h2>
        <p className="example-description">文字已说明含义时，图形默认作为装饰，不重复播报。</p>
        <Preview code={`${graphicSource}
const [archived, setArchived] = useState(false);
const [message, setMessage] = useState('报告待归档');
<p role="status">
  <Icon>{graphic}</Icon> {message}
</p>
<Button onClick={() => {
  setArchived(value => !value);
  setMessage(archived ? '报告待归档' : '报告已归档');
}}>切换报告状态</Button>`}>
          <p className="example-result" role="status"><Icon>{graphic}</Icon> {message}</p>
          <Button onClick={() => {
            setArchived(value => !value); setMessage(archived ? '报告待归档' : '报告已归档');
          }}>切换报告状态</Button>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="icon-label">
        <h2 id="icon-label">独立图形的名称</h2>
        <p className="example-description">独立传达含义的图形提供 label；也可以放入字形或已有图片。</p>
        <Preview code={`${graphicSource}
<Icon label="报告文件" size={24}>{graphic}</Icon>
<Icon label="重要标记" size={24} color="#92400e">★</Icon>`}>
          <div className="example-row">
            <Icon label="报告文件" size={24}>{graphic}</Icon>
            <Icon label="重要标记" size={24} color="#92400e">★</Icon>
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="icon-sizing">
        <h2 id="icon-sizing">尺寸和描边</h2>
        <p className="example-description">同一份 SVG 可用于不同尺寸；按需要调整根描边。</p>
        <Preview code={`${graphicSource}
{[12, 16, 20, 24].map(size =>
  <Icon key={size} size={size}>{graphic}</Icon>)}
const [thick, setThick] = useState(false);
<label><input type="checkbox" checked={thick}
  onChange={event => setThick(event.currentTarget.checked)} />加粗描边</label>
<Icon size={32} strokeWidth={thick ? 3 : 1.5}>{graphic}</Icon>`}>
          <div className="example-stack">
            <div className="example-row">{[12, 16, 20, 24].map(size => <div className="example-size" key={size}>
              <Icon size={size}>{graphic}</Icon><span>{size}px</span>
            </div>)}</div>
            <label className="example-toggle"><input type="checkbox" checked={thick} onChange={event => setThick(event.currentTarget.checked)} />加粗描边</label>
            <Icon label="描边预览" size={32} strokeWidth={thick ? 3 : 1.5}>{graphic}</Icon>
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="icon-actions">
        <h2 id="icon-actions">与按钮组合</h2>
        <p className="example-description">点击、焦点和可访问名称由按钮负责；操作反馈显示在第一组。</p>
        <Preview code={`${graphicSource}
const [saved, setSaved] = useState(false);
<Button icon={<Icon>{graphic}</Icon>}
  onClick={() => setMessage('已保存报告')}>保存报告</Button>
<IconButton aria-label="收藏报告" aria-pressed={saved}
  icon={<Icon>★</Icon>}
  onClick={() => {
    setSaved(value => !value);
    setMessage(saved ? '已取消收藏' : '报告已收藏');
  }} />`}>
          <div className="example-row">
            <Button icon={<Icon>{graphic}</Icon>} onClick={() => setMessage('已保存报告')}>保存报告</Button>
            <IconButton aria-label="收藏报告" aria-pressed={saved} icon={<Icon>★</Icon>} onClick={() => {
              setSaved(value => !value); setMessage(saved ? '已取消收藏' : '报告已收藏');
            }} />
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="icon-style">
        <h2 id="icon-style">主题与局部外观</h2>
        <p className="example-description">默认随文字颜色；普通 style 可覆盖本实例的颜色和尺寸。</p>
        <Preview code={`${graphicSource}
<div data-bu-theme="dark">
  <Icon label="深色报告图形" size={24}>{graphic}</Icon>
</div>
<Icon label="品牌报告图形" color="#6d28d9" size={24}>{graphic}</Icon>
<Icon label="局部报告图形" size={16}
  style={{ '--bu-icon-size': '28px', color: '#be123c' }}>{graphic}</Icon>`}>
          <div className="example-stack">
            <div className="example-theme" data-bu-theme="dark"><Icon label="深色报告图形" size={24}>{graphic}</Icon></div>
            <Icon label="品牌报告图形" color="#6d28d9" size={24}>{graphic}</Icon>
            <Icon label="局部报告图形" size={16} style={{ '--bu-icon-size': '28px', color: '#be123c' }}>{graphic}</Icon>
          </div>
        </Preview>
      </section>
    </div>
  </main>;
}

const root = document.getElementById('root');
if (!root) throw new Error('Icon 示例需要 HTML 中存在 #root 容器。');
createRoot(root).render(<Example />);
