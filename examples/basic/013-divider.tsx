// 用途：报告分段、带字位置、垂直/装饰和主题覆盖的四组独立代码/UI。
// 仓库：pnpm install、pnpm demo 后打开 /divider；离线：pnpm examples:build 后打开 examples/html/divider.html。
// 独立：安装本库打包文件和 React/ReactDOM，以本 TSX 为入口，HTML 提供 #root。
// 预期：分隔线不会进入Tab，垂直线随父行拉伸，操作反馈由调用方管理，无网络依赖。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Divider } from 'block-ui/divider';
import { Text } from 'block-ui/text';
import { Button } from 'block-ui/button';
import 'block-ui/divider/style.css';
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
  const [message, setMessage] = useState('尚未阅读下一段');
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header"><p className="example-kicker">Divider · 布局</p><h1>分隔线与内容分组</h1><p className="example-description">每组左侧关键 JSX、右侧实际 UI。分隔线提供阅读边界，操作由宿主按钮完成。</p></header>
    <div className="example-panels">
      <section className="example-panel" aria-labelledby="divider-report"><h2 id="divider-report">报告分段</h2><p className="example-description">默认水平hr，段落和按钮保留原有语义与Tab顺序。</p>
        <Preview code={['<Text as="p">收入稳步增长。</Text>', '<Divider />', '<Text as="p">下一段：持续复核支出结构。</Text>', "<Button onClick={() => setMessage('已阅读下一段')}>阅读下一段</Button>", '<p role="status">{message}</p>'].join('\n')}>
          <Text as="p">收入稳步增长。</Text><Divider /><Text as="p">下一段：持续复核支出结构。</Text>
          <Button onClick={() => setMessage('已阅读下一段')}>阅读下一段</Button><p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="divider-labels"><h2 id="divider-labels">带字与逻辑位置</h2><p className="example-description">文字可为ReactNode，start/end随文字方向变化；零也属于有效内容。</p>
        <Preview code={['<Divider label={<>本期<strong>重点</strong></>} />', '<Divider label="开始分组" labelPosition="start" />', '<Divider label="结束分组" labelPosition="end" />', '<Divider label={0} />'].join('\n')}>
          <div style={{ display: 'grid', gap: 20 }}><Divider label={<>本期<strong>重点</strong></>} /><Divider label="开始分组" labelPosition="start" /><Divider label="结束分组" labelPosition="end" /><Divider label={0} /></div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="divider-directions"><h2 id="divider-directions">垂直与装饰分隔</h2><p className="example-description">行容器提供48px高度，竖线两端各内缩8px；装饰线不暴露给辅助技术。</p>
        <Preview code={['<div style={{ display: \'flex\', gap: 12, height: 48, alignItems: \'center\' }}>', '  <Button>预览报告</Button>', '  <Divider orientation="vertical" inset={8} aria-label="操作分隔" />', '  <Button>导出报告</Button>', '</div>', '<Divider aria-hidden="true" style={{ marginBlock: 20 }} />'].join('\n')}>
          <div style={{ display: 'flex', gap: 12, height: 48, alignItems: 'center' }}>
            <Button onClick={() => setMessage('已预览报告')}>预览报告</Button><Divider orientation="vertical" inset={8} aria-label="操作分隔" data-testid="divider-example-vertical" /><Button variant="outline" onClick={() => setMessage('已导出报告')}>导出报告</Button>
          </div><Divider aria-hidden="true" style={{ marginBlock: 20 }} /><Text tone="muted">装饰线与语义分隔使用相同的外观。</Text>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="divider-custom"><h2 id="divider-custom">主题与局部覆盖</h2><p className="example-description">默认线与文字使用语义颜色，局部变量只影响当前实例。</p>
        <Preview code={['<Divider label="普通分隔" />', '<div data-bu-theme="dark">', '  <Divider tone="default" label="深色强调" />', '</div>', '<Divider label="本地例外" inset={12} style={{', "  '--bu-divider-color': '#6d28d9',", "  '--bu-divider-label-color': '#6d28d9',", "  '--bu-divider-thickness': '2px',", '}} />'].join('\n')}>
          <div style={{ display: 'grid', gap: 20 }}><Divider label="普通分隔" /><div data-bu-theme="dark" style={{ padding: 16, borderRadius: 8 }}><Divider tone="default" label="深色强调" /></div><Divider data-testid="divider-example-custom" label="本地例外" inset={12} style={{ '--bu-divider-color': '#6d28d9', '--bu-divider-label-color': '#6d28d9', '--bu-divider-thickness': '2px' }} /></div>
        </Preview>
      </section>
    </div>
  </main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Divider 示例需要 HTML 中存在 #root 容器。');
createRoot(root).render(<Example />);
