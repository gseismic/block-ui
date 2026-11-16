/**
 * 用途：持续提示与明确播报，界面待用户确认。
 * 运行：仓库根 pnpm examples:build，打开 examples/html/alert.html；或 pnpm demo 访问 /alert。
 * 前置：项目已声明的 Node/pnpm/React，无额外后端、账号或网络。
 * 预期：独立公开入口，自适应PC/移动/PAD；业务状态由本例宿主明确控制。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Alert } from 'block-ui/alert';
import { Button } from 'block-ui/button';
import 'block-ui/alert/style.css';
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
  const [scope,setScope]=useState(false),[visible,setVisible]=useState(true),[requested,setRequested]=useState(false),[urgent,setUrgent]=useState(false);
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Alert · 提示</p><h1>持续提示与明确播报</h1><p className="example-description">信息颜色与播报强度分别选择，关闭结果由宿主确认。</p></header><div className="example-panels">
<section className="example-panel"><h2>持续的数据说明</h2><p className="example-description">普通提示默认静态区域，操作由宿主提供。</p><Preview code={['<Alert severity="info" title="数据更新说明"','  actions={<Button onClick={() => setScope(true)}>查看更新范围</Button>}>','  报告数据每小时更新。','</Alert>'].join('\n')}><Alert severity="info" title="数据更新说明" actions={<Button onClick={()=>setScope(true)}>查看更新范围</Button>}>报告数据每小时更新。</Alert>{scope&&<p className="example-result">更新范围：经营摘要和地区明细。</p>}</Preview></section>
<section className="example-panel"><h2>宿主处理关闭意图</h2><p className="example-description">点击关闭只提出意图，确认之后才移除提示。</p><Preview code={['{visible && <Alert severity="success" title="保存提示" closable','  onClose={() => setRequested(true)}>研究备注已保存。</Alert>}','<Button onClick={() => setVisible(false)}>确认移除提示</Button>'].join('\n')}>{visible&&<Alert severity="success" title="保存提示" closable onClose={()=>setRequested(true)}>研究备注已保存。</Alert>}<div className="example-actions"><Button onClick={()=>setVisible(false)} disabled={!requested||!visible}>确认移除提示</Button></div><p className="example-result" data-testid="alert-close">{visible?(requested?'已收到关闭意图，等待确认':'尚未收到关闭意图'):'提示已移除'}</p></Preview></section>
<section className="example-panel"><h2>明确决定紧急播报</h2><p className="example-description">错误颜色保持不变，只有明确选择assertive才成为紧急提示。</p><Preview code={['<Alert severity="error" title="无法继续导出"','  announcement={urgent ? "assertive" : "off"} variant="outlined">','  当前任务需要重新核对数据。','</Alert>','<Button onClick={() => setUrgent(true)}>启用紧急播报</Button>'].join('\n')}><Alert severity="error" title="无法继续导出" announcement={urgent?'assertive':'off'} variant="outlined">当前任务需要重新核对数据。</Alert><div className="example-actions"><Button variant="outline" onClick={()=>setUrgent(true)} disabled={urgent}>启用紧急播报</Button></div></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('Alert 示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
