// 用途：文档标题、语义/视觉分离、长标题展开和主题的代码/UI 对照。
// 仓库运行：根目录 pnpm install、pnpm demo，打开打印地址下的 /heading。
// 离线运行：pnpm examples:build 后双击 examples/html/heading.html。
// 独立运行：安装本库打包文件、React/ReactDOM，提供 #root 并以本 TSX 为入口。
// 预期：改变 scale 不改变原生标题层级；截断和展开保留完整原文，无外部资源。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Heading } from 'block-ui/heading';
import { Text } from 'block-ui/text';
import { Link } from 'block-ui/link';
import { Button } from 'block-ui/button';
import 'block-ui/heading/style.css';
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
  .example-panel h2:not(.bu-heading) { margin: 0; font-size: 24px; }
  .example-comparison { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: start; }
  .example-source { box-sizing: border-box; min-width: 0; max-width: 100%; margin: 0; padding: 16px; overflow: auto; border: 1px solid #e2e8f0; border-radius: 8px; color: #e2e8f0; background: #0f172a; font: 14px/1.6 ui-monospace, monospace; tab-size: 2; }
  .example-source:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
  .example-preview { min-width: 0; overflow-wrap: anywhere; }
  .example-toggle { display: flex; align-items: center; min-height: 44px; gap: 8px; font-size: 14px; }
  .example-theme { padding: 16px; border-radius: 8px; background: var(--bu-surface); color: var(--bu-text); }
  .example-long { scroll-margin-top: 24px; }
  @media (max-width: 760px) {
    .example-page { padding: 24px 16px 40px; }
    .example-comparison { grid-template-columns: minmax(0, 1fr); }
  }
`;

const title = '2026 年度经营报告与客户增长、收入结构、成本分析和后续行动的详细说明'.repeat(3);
function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison">
    <pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre>
    <div className="example-preview">{children}</div>
  </div>;
}

function Example() {
  const [large, setLarge] = useState(true);
  const [expanded, setExpanded] = useState(false);
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style>
    <a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header">
      <p className="example-kicker">Heading · 标题</p>
      <h1>标题语义与视觉层次</h1>
      <p className="example-description">左侧关键 JSX，右侧实际标题。level 决定文档层级，scale 单独控制视觉大小。</p>
    </header>
    <div className="example-grid">
      <section className="example-panel" aria-labelledby="heading-basic">
        <h2 id="heading-basic">报告标题和章节</h2>
        <p className="example-description">文档结构使用原生标题，正文和跳转链接独立组合。</p>
        <Preview code={`<Heading level={1} scale="page">季度经营报告</Heading>
<Text as="p">收入、客户与成本的季度回顾。</Text>
<Heading level={2}>收入<strong>概览</strong></Heading>
<Link href="#heading-example-title">跳到长标题</Link>`}>
          <div className="example-stack">
            <Heading level={1} scale="page">季度经营报告</Heading>
            <Text as="p">收入、客户与成本的季度回顾。</Text>
            <Heading level={2}>收入<strong>概览</strong></Heading>
            <Link href="#heading-example-title">跳到长标题</Link>
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="heading-semantic">
        <h2 id="heading-semantic">字号不改变语义</h2>
        <p className="example-description">切换视觉字号，右侧仍然是同一个三级标题。</p>
        <Preview code={`const [large, setLarge] = useState(true);
<label><input type="checkbox" checked={large}
  onChange={event => setLarge(event.currentTarget.checked)} />使用页面字号</label>
<Heading level={3} scale={large ? 'page' : 'section'}>复核结论</Heading>`}>
          <div className="example-stack">
            <label className="example-toggle"><input type="checkbox" checked={large} onChange={event => setLarge(event.currentTarget.checked)} />使用页面字号</label>
            <Heading level={3} scale={large ? 'page' : 'section'}>复核结论</Heading>
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="heading-overflow">
        <h2 id="heading-overflow">完整长标题</h2>
        <p className="example-description">单行省略保留原文，由外部按钮展开；不自动生成 Tooltip。</p>
        <Preview code={`const title = '2026 年度经营报告与客户增长、收入结构、成本分析和后续行动的详细说明'.repeat(3);
const [expanded, setExpanded] = useState(false);
<Heading level={2} id="heading-example-title" truncate={!expanded}>{title}</Heading>
<Button aria-expanded={expanded} aria-controls="heading-example-title"
  onClick={() => setExpanded(value => !value)}>
  {expanded ? '收起标题' : '展开标题'}
</Button>`}>
          <div className="example-stack">
            <Heading level={2} id="heading-example-title" className="example-long" tabIndex={-1} data-testid="heading-example-long" truncate={!expanded}>{title}</Heading>
            <div><Button aria-expanded={expanded} aria-controls="heading-example-title" onClick={() => setExpanded(value => !value)}>{expanded ? '收起标题' : '展开标题'}</Button></div>
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="heading-style">
        <h2 id="heading-style">主题、对齐和局部外观</h2>
        <p className="example-description">主题提供区域前景；逻辑对齐与实例样式可以分别选择。</p>
        <Preview code={`<div data-bu-theme="dark"><Heading level={4}>深色章节标题</Heading></div>
<Heading level={4} style={{ '--bu-heading-fg': '#6d28d9' }}>品牌章节标题</Heading>
<Heading level={4} weight="regular" align="end">末端对齐标题</Heading>`}>
          <div className="example-stack">
            <div className="example-theme" data-bu-theme="dark"><Heading level={4}>深色章节标题</Heading></div>
            <Heading level={4} style={{ '--bu-heading-fg': '#6d28d9' }}>品牌章节标题</Heading>
            <Heading level={4} weight="regular" align="end">末端对齐标题</Heading>
          </div>
        </Preview>
      </section>
    </div>
  </main>;
}

const root = document.getElementById('root');
if (!root) throw new Error('Heading 示例需要 HTML 中存在 #root 容器。');
createRoot(root).render(<Example />);
