/**
 * 用途：明确进度与未知总量，界面待用户确认。
 * 运行：仓库根 pnpm examples:build，打开 examples/html/progress.html；或 pnpm demo 访问 /progress。
 * 前置：项目已声明的 Node/pnpm/React，无额外后端、账号或网络。
 * 预期：独立公开入口，自适应PC/移动/PAD；业务状态由本例宿主明确控制。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Progress } from 'block-ui/progress';
import { Button } from 'block-ui/button';
import 'block-ui/progress/style.css';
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
  const [completed,setCompleted]=useState(0),[known,setKnown]=useState(false),[archive,setArchive]=useState(99.5);
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Progress · 进度</p><h1>明确进度与未知总量</h1><p className="example-description">零值、未知和完成分别表达，不自动推进或推断成功。</p></header><div className="example-panels">
<section className="example-panel"><h2>按已完成数量推进</h2><p className="example-description">原始单位保留为0至10，百分比只用于可见显示。</p><Preview code={['<Progress label="报告导出进度" value={completed} max={10} showValue />','<Button onClick={() => setCompleted(value => Math.min(10,value + 3))}>','  完成下一批','</Button>'].join('\n')}><Progress label="报告导出进度" value={completed} max={10} showValue /><div className="example-actions"><Button onClick={()=>setCompleted(value=>Math.min(10,value+3))} disabled={completed===10}>完成下一批</Button><Button variant="outline" onClick={()=>setCompleted(0)}>重新导出</Button></div><p className="example-result">已确认：{completed}/10</p></Preview></section>
<section className="example-panel"><h2>尚未获知总量</h2><p className="example-description">null不提供当前数值；确认总量之后才显示真实范围。</p><Preview code={['<Progress label="文件分析进度" value={known ? 4 : null} max={8} showValue />','<Button onClick={() => setKnown(true)}>确认文件总量</Button>'].join('\n')}><Progress label="文件分析进度" value={known?4:null} max={8} showValue /><div className="example-actions"><Button onClick={()=>setKnown(true)} disabled={known}>确认文件总量</Button></div></Preview></section>
<section className="example-panel"><h2>归档完成须明确确认</h2><p className="example-description">环形保留99.5的原始值，不在确认前把可见文字取整为100%。</p><Preview code={['<Progress label="归档进度" variant="circular" value={archive}','  showValue tone="success" />','<Button onClick={() => setArchive(100)}>确认归档完成</Button>'].join('\n')}><div data-bu-theme="dark" style={{padding:16,borderRadius:8}}><Progress label="归档进度" variant="circular" value={archive} showValue tone="success" /><div className="example-actions"><Button variant="outline" onClick={()=>setArchive(100)} disabled={archive===100}>确认归档完成</Button></div></div></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('Progress 示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
