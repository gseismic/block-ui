/**
 * 用途：确定性占位与内容载入，界面待用户确认。
 * 运行：仓库根 pnpm examples:build，打开 examples/html/skeleton.html；或 pnpm demo 访问 /skeleton。
 * 前置：项目已声明的 Node/pnpm/React，无额外后端、账号或网络。
 * 预期：独立公开入口，自适应PC/移动/PAD；业务状态由本例宿主明确控制。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Skeleton } from 'block-ui/skeleton';
import { Button } from 'block-ui/button';
import 'block-ui/skeleton/style.css';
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
  const [ready,setReady]=useState(false),[members,setMembers]=useState(false);
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Skeleton · 布局占位</p><h1>确定性占位与内容载入</h1><p className="example-description">占位隐藏于辅助技术，父级明确说明加载状态。</p></header><div className="example-panels">
<section className="example-panel"><h2>保留报告正文布局</h2><p className="example-description">占位行宽固定，载入后替换为真实正文。</p><Preview code={['<article aria-label="报告正文" aria-busy={!ready}>','  {ready ? <p>本期收入增长12%，经营现金流保持稳定。</p>','    : <Skeleton lines={3} />}','</article>','<Button onClick={() => setReady(true)}>载入正文</Button>'].join('\n')}><article aria-label="报告正文" aria-busy={!ready}>{ready?<p>本期收入增长12%，经营现金流保持稳定。</p>:<Skeleton lines={3} />}</article><div className="example-actions"><Button onClick={()=>setReady(true)} disabled={ready}>载入正文</Button><Button variant="outline" onClick={()=>setReady(false)}>恢复占位</Button></div><p className="example-result" role="status">{ready?'正文已载入':'正在载入正文'}</p></Preview></section>
<section className="example-panel"><h2>保留成员和封面区域</h2><p className="example-description">圆形只有一个直径来源，结构占位由同一父区管理busy。</p><Preview code={['<section aria-label="成员卡片" aria-busy={!members}>','  {members ? <p>陈晓 · 研究负责人</p> : <>','    <Skeleton shape="circle" width={48} />','    <Skeleton shape="rect" height={72} />','  </>}','</section>'].join('\n')}><section aria-label="成员卡片" aria-busy={!members}>{members?<p>陈晓 · 研究负责人</p>:<div style={{display:'grid',gap:12}}><Skeleton shape="circle" width={48} /><Skeleton shape="rect" height={72} /></div>}</section><div className="example-actions"><Button onClick={()=>setMembers(true)} disabled={members}>载入成员</Button></div></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('Skeleton 示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
