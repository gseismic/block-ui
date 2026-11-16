/**
 * 用途：空结果与下一步行动，界面待用户确认。
 * 运行：仓库根 pnpm examples:build，打开 examples/html/empty-state.html；或 pnpm demo 访问 /empty-state。
 * 前置：项目已声明的 Node/pnpm/React，无额外后端、账号或网络。
 * 预期：独立公开入口，自适应PC/移动/PAD；业务状态由本例宿主明确控制。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { EmptyState } from 'block-ui/empty-state';
import { Button } from 'block-ui/button';
import 'block-ui/empty-state/style.css';
import 'block-ui/button/style.css';
import 'block-ui/theme.css';
const pageStyles = `
body { margin: 0; background: #f8fafc; }
.example-page { box-sizing: border-box; max-width: 1120px; margin: auto; padding: 40px 24px 64px; font: 16px/1.5 system-ui, sans-serif; }
.example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; text-underline-offset: 4px; }
.example-header { margin: 24px 0 32px; } .example-header h1 { margin: 8px 0; font-size: 32px; line-height: 1.25; }
.example-kicker { color: #475569; font-size: 12px; } .example-description { margin: 8px 0 24px; color: #475569; font-size: 14px; }
.example-panels { display: grid; gap: 24px; } .example-panel { min-width: 0; padding: 24px; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; }
.example-panel h2 { margin: 0; font-size: 24px; }
.example-comparison { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: start; }
.example-source { box-sizing: border-box; min-width: 0; max-width: 100%; margin: 0; padding: 16px; overflow: auto; border: 1px solid #e2e8f0; border-radius: 8px; color: #e2e8f0; background: #0f172a; font: 14px/1.6 ui-monospace, monospace; tab-size: 2; }
.example-source:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; } .example-preview { min-width: 0; overflow-wrap: anywhere; }
.example-result { margin: 16px 0 0; padding: 12px 16px; color: #334155; background: #f1f5f9; border-radius: 8px; font-size: 14px; }
.example-field { display: grid; gap: 8px; margin-bottom: 16px; } .example-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 16px; }
@media (max-width: 760px) { .example-page { padding: 24px 16px 40px; } .example-comparison { grid-template-columns: minmax(0, 1fr); } }
`;

function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre><div className="example-preview">{children}</div></div>;
}

function Example() {
  const [created,setCreated]=useState(false),[filtered,setFiltered]=useState(true);
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">EmptyState · 空结果</p><h1>空结果与下一步行动</h1><p className="example-description">首次无数据和筛选无结果使用不同说明与行动。</p></header><div className="example-panels">
<section className="example-panel"><h2>创建第一份报告</h2><p className="example-description">操作只发业务键，宿主决定创建后显示什么。</p><Preview code={['<EmptyState title="尚无报告" description="创建第一份报告后会显示在这里"','  action={{ key: "create", label: "创建报告" }}','  onAction={key => { if (key === "create") setCreated(true); }} />'].join('\n')}>{created?<p>第一份报告已创建。</p>:<EmptyState title="尚无报告" description="创建第一份报告后会显示在这里" illustration={<svg width="48" height="40" viewBox="0 0 48 40"><path d="M3 8h16l5 5h21v23H3z" fill="none" stroke="currentColor" strokeWidth="2" /></svg>} action={{key:'create',label:'创建报告'}} onAction={key=>{if(key==='create')setCreated(true);}} />}</Preview></section>
<section className="example-panel"><h2>清除没有匹配结果的筛选</h2><p className="example-description">清除筛选是明确的宿主操作，组件不擅自改变查询条件。</p><Preview code={['<EmptyState title="没有匹配的报告" description="尝试清除筛选条件"','  action={{ key: "clear", label: "清除筛选" }} align="start"','  onAction={key => { if (key === "clear") setFiltered(false); }} />'].join('\n')}><div data-bu-theme="dark" dir="rtl" style={{borderRadius:8}}>{filtered?<EmptyState title="没有匹配的报告" description="尝试清除筛选条件" action={{key:'clear',label:'清除筛选'}} align="start" onAction={key=>{if(key==='clear')setFiltered(false);}} />:<ul><li>月度报告</li><li>季度报告</li></ul>}</div></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('EmptyState 示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
