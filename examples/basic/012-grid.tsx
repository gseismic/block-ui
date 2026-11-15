// 用途：报告分栏、响应式列数、自动项宽与嵌套覆盖的独立代码/UI 对照。
// 仓库运行：pnpm install、pnpm demo 后打开 /grid；离线：pnpm examples:build 后打开 examples/html/grid.html。
// 独立运行：安装本库打包文件及 React/ReactDOM，以本 TSX 为入口，HTML 提供 #root。
// 预期：两种布局模式互斥；窗口或容器变窄时内容保留，操作反馈由示例管理，无后端依赖。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Grid } from 'block-ui/grid';
import { Heading } from 'block-ui/heading';
import { Text } from 'block-ui/text';
import { Button } from 'block-ui/button';
import 'block-ui/grid/style.css';
import 'block-ui/heading/style.css';
import 'block-ui/text/style.css';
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
  const [message, setMessage] = useState('尚未打开报告');
  const [narrow, setNarrow] = useState(false);
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header"><p className="example-kicker">Grid · 布局</p><h1>网格列数与自动布局</h1><p className="example-description">左侧关键 JSX，右侧实际布局。列数可按窗口断点配置，自动模式按容器可用空间排列。</p></header>
    <div className="example-panels">
      <section className="example-panel" aria-labelledby="grid-report"><h2 id="grid-report">报告分栏</h2><p className="example-description">两个等宽区域，默认16px间距；报告操作由调用方管理。</p>
        <Preview code={`<Grid columns={2}>
  <div><Heading level={3}>季度报告</Heading><Text as="p">收入稳步增长。</Text></div>
  <div><Text as="p">复核完成</Text>
    <Button onClick={() => setMessage('已打开网格报告')}>查看报告</Button></div>
</Grid>
<p role="status">{message}</p>`}>
          <Grid columns={2}><div className="example-tile"><Heading level={3}>季度报告</Heading><Text as="p">收入稳步增长。</Text></div><div className="example-tile"><Text as="p">复核完成</Text><Button onClick={() => setMessage('已打开网格报告')}>查看报告</Button></div></Grid>
          <p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="grid-breakpoints"><h2 id="grid-breakpoints">响应式列数</h2><p className="example-description">768px起两列，1024px起三列。所有内容保持原始顺序。</p>
        <Preview code={`<Grid columns={{ base: 1, md: 2, lg: 3 }} gap={{ base: 8, lg: 16 }}>
  {['收入', '支出', '结余'].map(label => <div key={label}>{label}</div>)}
</Grid>`}>
          <Grid data-testid="grid-example-responsive" columns={{ base: 1, md: 2, lg: 3 }} gap={{ base: 8, lg: 16 }}>{['收入', '支出', '结余'].map(label => <div className="example-tile" key={label}>{label}</div>)}</Grid>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="grid-auto"><h2 id="grid-auto">最小项宽自动布局</h2><p className="example-description">使用minItemWidth替代columns。勾选后将容器收窄到220px，仍可阅读全部内容。</p>
        <Preview code={`const [narrow, setNarrow] = useState(false);
<label><input type="checkbox" checked={narrow}
  onChange={event => setNarrow(event.currentTarget.checked)} />收窄目录</label>
<Grid minItemWidth={180} gap={12}
  style={{ width: narrow ? 220 : '100%', maxWidth: '100%' }}>
  {['月度', '季度', '年度'].map(label => <div key={label}>{label}报告</div>)}
</Grid>`}>
          <label className="example-options"><input type="checkbox" checked={narrow} onChange={event => setNarrow(event.currentTarget.checked)} />收窄目录</label>
          <Grid data-testid="grid-example-auto" minItemWidth={180} gap={12} style={{ width: narrow ? 220 : '100%', maxWidth: '100%' }}>{['月度', '季度', '年度'].map(label => <div className="example-tile" key={label}>{label}报告</div>)}</Grid>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="grid-custom"><h2 id="grid-custom">嵌套与局部覆盖</h2><p className="example-description">子网格默认单列；标准style可覆盖当前实例的列宽与间距。</p>
        <Preview code={`<Grid columns={2} gap={24}>
  <Grid><Text>默认甲</Text><Text>默认乙</Text></Grid>
  <Grid gap={0}><Text>零间距甲</Text><Text>零间距乙</Text></Grid>
</Grid>
<Grid columns={3} gap={32} style={{ gridTemplateColumns: '1fr 2fr', gap: 4 }}>
  <Text>一份</Text><Text>两份</Text>
</Grid>`}>
          <Grid data-testid="grid-example-nested" columns={2} gap={24}><Grid className="example-tile"><Text>默认甲</Text><Text>默认乙</Text></Grid><Grid className="example-tile" gap={0}><Text>零间距甲</Text><Text>零间距乙</Text></Grid></Grid>
          <Grid className="example-tile" data-testid="grid-example-style" columns={3} gap={32} style={{ gridTemplateColumns: '1fr 2fr', gap: 4, marginTop: 16 }}><Text>一份</Text><Text>两份</Text></Grid>
        </Preview>
      </section>
    </div>
  </main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Grid 示例需要 HTML 中存在 #root 容器。');
createRoot(root).render(<Example />);
