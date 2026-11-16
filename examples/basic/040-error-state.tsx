/**
 * 用途：加载失败与宿主重试，界面待用户确认。
 * 运行：仓库根 pnpm examples:build，打开 examples/html/error-state.html；或 pnpm demo 访问 /error-state。
 * 前置：项目已声明的 Node/pnpm/React，无额外后端、账号或网络。
 * 预期：独立公开入口，自适应PC/移动/PAD；业务状态由本例宿主明确控制。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorState } from 'block-ui/error-state';
import { Button } from 'block-ui/button';
import 'block-ui/error-state/style.css';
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
  const [retrying,setRetrying]=useState(false),[loaded,setLoaded]=useState(false);
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">ErrorState · 错误恢复</p><h1>加载失败与宿主重试</h1><p className="example-description">只展示可理解的消息，重试和成功由宿主决定。</p></header><div className="example-panels">
<section className="example-panel"><h2>等待重试结果</h2><p className="example-description">等待期间阻止重复意图，收到宿主确认才显示成功内容。</p><Preview code={['<ErrorState title="读取报告失败" message="连接暂时中断，请稍后重试"','  referenceId="REPORT-20261117-01" retryLabel="重新读取"','  retrying={retrying} onRetry={() => setRetrying(true)} />','<Button onClick={() => { setLoaded(true); setRetrying(false); }}>','  确认读取成功','</Button>'].join('\n')}>{loaded?<p>报告已成功载入。</p>:<ErrorState title="读取报告失败" message="连接暂时中断，请稍后重试" referenceId="REPORT-20261117-01" retryLabel="重新读取" retrying={retrying} onRetry={()=>setRetrying(true)} details={<p>原有筛选条件会继续保留。</p>} />}<div className="example-actions"><Button onClick={()=>{setLoaded(true);setRetrying(false);}} disabled={!retrying||loaded}>确认读取成功</Button></div></Preview></section>
<section className="example-panel"><h2>不可重试的持续错误</h2><p className="example-description">没有onRetry就不出现无效重试入口，补充信息由宿主明确给出。</p><Preview code={['<ErrorState title="当前报告不可访问" message="该报告已归档，请联系负责人"','  variant="inline" align="start" referenceId="ARCHIVE-2026-Q4"','  details={<a href="#report-owner">查看负责人信息</a>} />'].join('\n')}><ErrorState title="当前报告不可访问" message="该报告已归档，请联系负责人" variant="inline" align="start" referenceId="ARCHIVE-2026-Q4" details={<a href="#report-owner">查看负责人信息</a>} /><p id="report-owner">负责人：研究小组</p></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('ErrorState 示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
