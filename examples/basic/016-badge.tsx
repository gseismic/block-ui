// 用途：报告状态、未读清零、完整计数与宿主按钮、主题/局部覆盖四组独立代码/UI。
// 仓库：pnpm install、pnpm demo后打开/badge；离线：pnpm examples:build后打开examples/html/badge.html。
// 独立：安装本库打包文件与React/ReactDOM，以本TSX为入口，HTML提供#root。
// 预期：0默认隐藏，99+仍可读出完整计数；操作由宿主管理，不依赖后端或网络。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Badge } from 'block-ui/badge';
import { Button } from 'block-ui/button';
import 'block-ui/badge/style.css';
import 'block-ui/button/style.css';
import 'block-ui/theme.css';

const pageStyles = `
body { margin: 0; background: #f8fafc; }
.example-page { box-sizing: border-box; max-width: 1120px; margin: auto; padding: 40px 24px 64px; font: 16px/1.5 system-ui, sans-serif; }
.example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; text-underline-offset: 4px; }
.example-header { margin: 24px 0 32px; } .example-header h1 { margin: 8px 0; font-size: 32px; line-height: 1.25; }
.example-kicker { color: #475569; font-size: 12px; } .example-description { margin: 8px 0 24px; color: #475569; font-size: 14px; }
.example-panels { display: grid; gap: 24px; } .example-panel { min-width: 0; padding: 24px; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; }
.example-panel h2:not(.bu-heading) { margin: 0; font-size: 24px; }
.example-comparison { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: start; }
.example-source { box-sizing: border-box; min-width: 0; max-width: 100%; margin: 0; padding: 16px; overflow: auto; border: 1px solid #e2e8f0; border-radius: 8px; color: #e2e8f0; background: #0f172a; font: 14px/1.6 ui-monospace, monospace; tab-size: 2; }
.example-source:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; } .example-preview { min-width: 0; overflow-wrap: anywhere; }
.example-result { margin: 16px 0 0; padding: 12px 16px; color: #334155; background: #f1f5f9; border-radius: 8px; font-size: 14px; }
.example-tile { box-sizing: border-box; padding: 12px; border: 1px solid #e2e8f0; border-radius: 8px; background: #f8fafc; }
.example-options { display: block; margin-bottom: 16px; font-size: 14px; } .example-options input { margin-right: 8px; }
@media (max-width: 760px) { .example-page { padding: 24px 16px 40px; } .example-comparison { grid-template-columns: minmax(0, 1fr); } }
`;
function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre><div className="example-preview">{children}</div></div>;
}
function Example() {
  const [reviewed, setReviewed] = useState(false);
  const [count, setCount] = useState(12);
  const [showZero, setShowZero] = useState(false);
  const [message, setMessage] = useState('尚未操作报告');
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header"><p className="example-kicker">Badge · 内容</p><h1>状态徽章与完整计数</h1><p className="example-description">每组左侧关键JSX、右侧实际UI。短文字说明状态，计数可以截断显示并保留完整可访问文本。</p></header>
    <div className="example-panels">
      <section className="example-panel" aria-labelledby="badge-report"><h2 id="badge-report">报告状态</h2><p className="example-description">用文字和颜色共同说明状态，复核动作由宿主按钮触发。</p>
        <Preview code={['<Badge text={reviewed ? "已复核" : "待复核"}', '  tone={reviewed ? "success" : "warning"} />', '<Button onClick={() => { setReviewed(true);', '  setMessage("报告已完成复核"); }}>完成复核</Button>', '<p role="status">{message}</p>'].join('\n')}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}><Badge text={reviewed ? '已复核' : '待复核'} tone={reviewed ? 'success' : 'warning'} data-testid="badge-example-state" /><Button onClick={() => { setReviewed(true); setMessage('报告已完成复核'); }}>完成复核</Button></div>
          <p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="badge-unread"><h2 id="badge-unread">未读清零</h2><p className="example-description">默认0不显示，勾选后可以保留零计数；清零动作和状态由调用方维护。</p>
        <Preview code={['const [count, setCount] = useState(12);', 'const [showZero, setShowZero] = useState(false);', '<span>收件箱 <Badge count={count} showZero={showZero} /></span>', '<label><input type="checkbox" checked={showZero}', '  onChange={event => setShowZero(event.currentTarget.checked)} />显示零计数</label>', '<Button onClick={() => setCount(0)}>标记已读</Button>'].join('\n')}>
          <p>收件箱 <Badge count={count} showZero={showZero} data-testid="badge-example-count" /></p>
          <label style={{ display: 'block', marginBottom: 16 }}><input type="checkbox" checked={showZero} onChange={event => setShowZero(event.currentTarget.checked)} />显示零计数</label>
          <Button variant="outline" onClick={() => { setCount(0); setMessage('未读已清零'); }}>标记已读</Button>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="badge-full"><h2 id="badge-full">完整计数与宿主操作</h2><p className="example-description">视觉显示99+，完整123仍进入按钮名称；徽章不会增加另一个Tab停靠点。</p>
        <Preview code={['<Button onClick={() => setMessage("已打开全部123条消息")}>', '  消息 <Badge count={123} />', '</Button>', '<Badge count={23} maxCount={9} tone="primary" />', '<Badge text={<>测试<strong>版</strong></>} tone="primary" />'].join('\n')}>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}><Button onClick={() => setMessage('已打开全部123条消息')}>消息 <Badge count={123} /></Button><Badge count={23} maxCount={9} tone="primary" /><Badge text={<>测试<strong>版</strong></>} tone="primary" /></div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="badge-custom"><h2 id="badge-custom">外观、尺寸与主题</h2><p className="example-description">语义颜色与文字组合说明用途，局部变量只覆盖当前实例。</p>
        <Preview code={['<Badge text="已通过" tone="success" />', '<Badge text="需复核" tone="warning" variant="outline" />', '<Badge text="已拒绝" tone="danger" variant="solid" />', '{(["sm", "md", "lg"] as const).map(size => <Badge key={size} text="尺寸" size={size} />)}', '<div data-bu-theme="dark"><Badge text="深色通过" tone="success" /></div>', '<Badge text="局部例外" style={{ "--bu-badge-bg": "#6d28d9",', '  "--bu-badge-fg": "#fff", borderRadius: 6 }} />'].join('\n')}>
          <div style={{ display: 'grid', gap: 16 }}><div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><Badge text="草稿" /><Badge text="待处理" tone="primary" /><Badge text="已通过" tone="success" /><Badge text="需复核" tone="warning" variant="outline" /><Badge text="已拒绝" tone="danger" variant="solid" /></div><div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>{(['sm', 'md', 'lg'] as const).map(size => <Badge key={size} text="尺寸" size={size} />)}</div><div data-bu-theme="dark" style={{ padding: 16, borderRadius: 8 }}><Badge text="深色通过" tone="success" /></div><Badge text="局部例外" data-testid="badge-example-custom" style={{ '--bu-badge-bg': '#6d28d9', '--bu-badge-fg': '#fff', borderRadius: 6 }} /></div>
        </Preview>
      </section>
    </div>
  </main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Badge示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
