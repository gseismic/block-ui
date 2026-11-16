/**
 * 用途：ConfirmDialog 的独立任务例子；界面待用户确认。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/confirm-dialog.html；或 pnpm demo 访问 /confirm-dialog。
 * 前置：项目已声明的 Node/pnpm/React 与支持原生 top layer 的现代浏览器，无额外服务。
 * 预期：可操作的任务例子，自适应 PC/移动/PAD，宽屏左代码右 UI，窄屏上下排列。
 */
import { useState, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ConfirmDialog } from 'block-ui/confirm-dialog';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';
import 'block-ui/button/style.css';
import 'block-ui/input/style.css';
import 'block-ui/confirm-dialog/style.css';
import 'block-ui/theme.css';
import { useEffect } from 'react';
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


function Example(){
const [open,setOpen]=useState(false),[pending,setPending]=useState(false),[error,setError]=useState<string|undefined>(),[result,setResult]=useState('尚未操作'),[normal,setNormal]=useState(false);const attempt=useRef(0),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);useEffect(()=>()=>clearTimeout(timer.current),[]);const confirm=()=>{attempt.current++;const current=attempt.current;setPending(true);setError(undefined);timer.current=setTimeout(()=>{setPending(false);if(current===1)setError('归档未完成，请重试。');else{setOpen(false);setResult('报告已归档');}},600);};
return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">ConfirmDialog</p><h1>核对破坏性操作，并等待宿主明确结果。</h1><p className="example-description">先完成常用任务，再查看状态和可选配置。</p></header><div className="example-panels">
<section className="example-panel"><h2>归档前核对与失败重试</h2><p className="example-description">初始焦点在取消，等待期间不可重复提交；宿主确认成功后才关闭。</p><Preview code={"<ConfirmDialog title=\"归档月度报告\" message=\"归档后仍可按编号查找。\"\n  intent=\"destructive\" confirmLabel=\"确认归档\" open={open}\n  onOpenChange={setOpen} onConfirm={confirm} pending={pending} error={error} />"}><Button onClick={()=>{attempt.current=0;setError(undefined);setOpen(true);}}>归档月度报告</Button><ConfirmDialog title="归档月度报告" message="归档后仍可按编号查找。" intent="destructive" confirmLabel="确认归档" open={open} onOpenChange={setOpen} onConfirm={confirm} onCancel={()=>setResult('已取消归档')} pending={pending} error={error} /><p role="status" className="example-result">操作结果：{result}</p></Preview></section>
<section className="example-panel"><h2>普通确认保持打开</h2><p className="example-description">确认回调可以仅记录意图，窗口等待宿主的下一步。</p><Preview code={"<ConfirmDialog title=\"提交报告核对\" message=\"仅记录核对意图。\"\n  confirmLabel=\"确认核对\" open={normal} onOpenChange={setNormal}\n  onConfirm={() => setResult(\"已记录核对意图\")} />"}><Button variant="outline" onClick={()=>setNormal(true)}>打开普通核对</Button><ConfirmDialog title="提交报告核对" message="仅记录核对意图。" confirmLabel="确认核对" open={normal} onOpenChange={setNormal} onConfirm={()=>setResult('已记录核对意图')} /></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('ConfirmDialog 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
