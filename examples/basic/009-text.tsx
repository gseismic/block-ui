// 用途：正文富文本、文字层次、换行、可展开摘要与主题的代码/UI 对照。
// 仓库运行：根目录 pnpm install、pnpm demo，打开打印地址下的 /text。
// 离线运行：pnpm examples:build 后双击 examples/html/text.html。
// 独立运行：安装本库打包文件、React/ReactDOM，提供 #root 并以本 TSX 为入口。
// 预期：正文语义由 as 决定；截行只影响显示，展开后仍是完整原文；无需网络资源。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Text } from 'block-ui/text';
import { Link } from 'block-ui/link';
import { Button } from 'block-ui/button';
import 'block-ui/text/style.css';
import 'block-ui/link/style.css';
import 'block-ui/button/style.css';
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
  .example-nowrap { max-width: 100%; overflow-x: auto; padding-bottom: 8px; }
  .example-theme { padding: 16px; border-radius: 8px; background: var(--bu-surface); color: var(--bu-text); }
  .example-summary { scroll-margin-top: 24px; }
  @media (max-width: 760px) {
    .example-page { padding: 24px 16px 40px; }
    .example-comparison { grid-template-columns: minmax(0, 1fr); }
  }
`;

const identifier = 'report_2026_quarterly_financial_summary_without_any_spaces_for_export';
const summary = '本期报告综合了收入、成本与客户留存的变化，保留完整原始内容，便于查看具体原因和后续行动。'.repeat(5);

function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison">
    <pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre>
    <div className="example-preview">{children}</div>
  </div>;
}

function Example() {
  const [expanded, setExpanded] = useState(false);
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style>
    <a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header">
      <p className="example-kicker">Text · 文字</p>
      <h1>正文与文本显示</h1>
      <p className="example-description">左侧关键 JSX，右侧实际文本。语义、视觉层次与完整内容分别由明确的参数控制。</p>
    </header>
    <div className="example-grid">
      <section className="example-panel" aria-labelledby="text-basic">
        <h2 id="text-basic">报告正文与富文本</h2>
        <p className="example-description">正文内保留强调和链接；段落使用 p，行内片段沿用默认 span。</p>
        <Preview code={`<Text as="p">
  本季度营收<strong>增长 12%</strong>。
  <Link href="#text-example-summary">阅读本期摘要</Link>
</Text>
<p>数据来源：<Text tone="muted">已审阅的季度报告</Text></p>`}>
          <Text as="p">本季度营收<strong>增长 12%</strong>。<Link href="#text-example-summary">阅读本期摘要</Link></Text>
          <p>数据来源：<Text tone="muted">已审阅的季度报告</Text></p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="text-hierarchy">
        <h2 id="text-hierarchy">文字层次</h2>
        <p className="example-description">字号和字重表达层次，正文强调仍然使用文本语义。</p>
        <Preview code={`<Text as="p" size="lead" weight="semibold">季度经营摘要</Text>
<Text as="p">收入稳步增长，持续关注成本变化。</Text>
<Text as="p" size="caption" tone="muted">更新时间：2026-11-16</Text>
<Text as="p" tone="danger">部分数据尚未更新，请稍后重试。</Text>`}>
          <div className="example-stack">
            <Text as="p" size="lead" weight="semibold">季度经营摘要</Text>
            <Text as="p">收入稳步增长，持续关注成本变化。</Text>
            <Text as="p" size="caption" tone="muted">更新时间：2026-11-16</Text>
            <Text as="p" tone="danger">部分数据尚未更新，请稍后重试。</Text>
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="text-wrap">
        <h2 id="text-wrap">长标识与换行</h2>
        <p className="example-description">默认允许长词换行；保留换行可用标准 style，不换行的标识放在局部滚动区域。</p>
        <Preview code={`const identifier = '${identifier}';
<Text as="p">{identifier}</Text>
<Text as="p" style={{ whiteSpace: 'pre-wrap' }}>
  {'第一行：报告概览\\n第二行：收入与成本'}
</Text>
<div style={{ overflowX: 'auto' }}>
  <Text wrap={false}>{identifier}</Text>
</div>`}>
          <div className="example-stack">
            <Text as="p" data-testid="text-example-wrapped">{identifier}</Text>
            <Text as="p" style={{ whiteSpace: 'pre-wrap' }}>{'第一行：报告概览\n第二行：收入与成本'}</Text>
            <div className="example-nowrap"><Text wrap={false}>{identifier}</Text></div>
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="text-clamping">
        <h2 id="text-clamping">可展开的报告摘要</h2>
        <p className="example-description">默认显示两行，由外部按钮切换；完整原文始终保留。</p>
        <Preview code={`const summary = '本期报告综合了收入、成本与客户留存的变化，保留完整原始内容，便于查看具体原因和后续行动。'.repeat(5);
const [expanded, setExpanded] = useState(false);
<Text as="p" id="text-example-summary"
  lineClamp={expanded ? undefined : 2}>{summary}</Text>
<Button aria-expanded={expanded} aria-controls="text-example-summary"
  onClick={() => setExpanded(value => !value)}>
  {expanded ? '收起摘要' : '展开摘要'}
</Button>`}>
          <div className="example-stack">
            <Text as="p" className="example-summary" id="text-example-summary" tabIndex={-1} data-testid="text-example-clamp" lineClamp={expanded ? undefined : 2}>{summary}</Text>
            <div><Button aria-expanded={expanded} aria-controls="text-example-summary" onClick={() => setExpanded(value => !value)}>{expanded ? '收起摘要' : '展开摘要'}</Button></div>
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="text-style">
        <h2 id="text-style">主题与局部外观</h2>
        <p className="example-description">区域主题协调正文和说明，实例 style 保留局部选择。</p>
        <Preview code={`<div data-bu-theme="dark">
  <Text as="p">深色区域正文</Text>
  <Text as="p" tone="muted">深色区域说明</Text>
</div>
<div data-bu-density="compact"><Text as="p">紧凑区域正文</Text></div>
<Text as="p" style={{ '--bu-text-fg': '#6d28d9', fontWeight: 600 }}>
  品牌说明文字
</Text>`}>
          <div className="example-stack">
            <div className="example-theme" data-bu-theme="dark"><Text as="p">深色区域正文</Text><Text as="p" tone="muted">深色区域说明</Text></div>
            <div data-bu-density="compact"><Text as="p">紧凑区域正文</Text></div>
            <Text as="p" style={{ '--bu-text-fg': '#6d28d9', fontWeight: 600 }}>品牌说明文字</Text>
          </div>
        </Preview>
      </section>
    </div>
  </main>;
}

const root = document.getElementById('root');
if (!root) throw new Error('Text 示例需要 HTML 中存在 #root 容器。');
createRoot(root).render(<Example />);
