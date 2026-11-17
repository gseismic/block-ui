/**
 * 用途：移动操作与取消回焦。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/action-sheet.html；或 pnpm demo 访问 /action-sheet。
 * 前置：项目声明的 Node/pnpm/React；无需后端；操作面板需要现代浏览器原生 dialog。
 * 预期：两组独立场景均可操作，窄屏自动上下排列，PC/移动/PAD 保持状态。
 */
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ActionSheet } from 'block-ui/action-sheet';
import { Button } from 'block-ui/button';
import 'block-ui/action-sheet/style.css';
import 'block-ui/theme.css';
const pageStyles = "\nbody { margin: 0; background: #f8fafc; }\n.example-field select { box-sizing: border-box; min-width: 44px; max-width: 100%; min-height: 44px; font: inherit; }\n.example-toggle { display: flex; align-items: center; gap: 8px; min-height: 44px; }\n.example-page { box-sizing: border-box; max-width: 1280px; margin: auto; padding: 32px 24px 64px; font: 16px/1.5 system-ui, sans-serif; }\n.example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; }\n.example-header h1 { margin: 16px 0 8px; font-size: 32px; } .example-description { color: #475569; }\n.example-panel { padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: white; min-width: 0; }\n.example-comparison { display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); gap: 24px; align-items: start; }\n.example-source { box-sizing: border-box; max-width: 100%; margin: 0; padding: 16px; overflow: auto; color: #e2e8f0; background: #0f172a; border-radius: 8px; font: 14px/1.6 ui-monospace, monospace; }\n.example-preview { min-width: 0; } .example-field { display: grid; gap: 8px; min-width: 0; } .example-result { overflow-wrap: anywhere; }\n@media (max-width: 760px) { .example-page { padding: 24px 16px; } .example-panel { padding: 16px; } .example-comparison { grid-template-columns: minmax(0, 1fr); } }\n";
function Example() {
const [open,setOpen]=useState(false),[held,setHeld]=useState(false),[result,setResult]=useState('尚未操作');
const actions=[{key:'save',label:'收藏报告',description:'稍后继续阅读'},{key:'export',label:'导出报告',disabled:true}];
return <div className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><h1>移动操作与取消回焦</h1><p className="example-description">先操作常见任务，再查看宿主控制方式。</p></header><section className="example-panel" aria-label="选择报告操作"><h2>选择报告操作</h2><div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{"<ActionSheet open={open} onOpenChange={setOpen} actions={actions}\n  onAction={key=>setResult(key)} />"}</code></pre><div className="example-preview"><Button onClick={()=>setOpen(true)}>打开报告操作</Button><p role="status" data-testid="sheet-result">{result}</p><ActionSheet title="报告操作" open={open} onOpenChange={setOpen} actions={actions} onAction={key=>setResult(key==='save'?'已收藏报告':key)} /></div></div></section><section className="example-panel" aria-label="等待宿主确认"><h2>等待宿主确认</h2><div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{"<ActionSheet open={held} onOpenChange={()=>{}} actions={actions}\n  onAction={(key,event)=>event.preventDefault()} />"}</code></pre><div className="example-preview"><Button variant="outline" onClick={()=>setHeld(true)}>打开等待确认面板</Button><ActionSheet title="等待宿主确认" description="操作后等待明确结果；本例拒绝自动关闭。" open={held} onOpenChange={()=>{}} actions={[...actions,{key:"finish",label:"确认操作完成"}]} onAction={(key,event)=>{if(key==="finish")setHeld(false);else{event.preventDefault();setResult("等待确认："+key);}}} /></div></div></section></div>;
}
const root=document.getElementById('root');
if(!root) throw new Error('示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
