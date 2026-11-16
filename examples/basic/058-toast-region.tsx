/**
 * 用途：ToastRegion 的独立任务例子；界面待用户确认。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/toast-region.html；或 pnpm demo 访问 /toast-region。
 * 前置：项目已声明的 Node/pnpm/React 与支持原生 top layer 的现代浏览器，无额外服务。
 * 预期：可操作的任务例子，自适应 PC/移动/PAD，宽屏左代码右 UI，窄屏上下排列。
 */
import { useState, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ToastRegion } from 'block-ui/toast-region';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';
import 'block-ui/button/style.css';
import 'block-ui/input/style.css';
import 'block-ui/toast-region/style.css';
import 'block-ui/theme.css';
import type {ToastItem} from 'block-ui/toast-region';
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
const [items,setItems]=useState<ToastItem[]>([]),[timed,setTimed]=useState<ToastItem[]>([]),[result,setResult]=useState('尚未关闭'),[calls,setCalls]=useState(0),[hold,setHold]=useState(false);const serial=useRef(0);
return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">ToastRegion</p><h1>查看操作结果、关闭通知，并在阅读时暂停倒计时。</h1><p className="example-description">先完成常用任务，再查看状态和可选配置。</p></header><div className="example-panels">
<section className="example-panel"><h2>管理排队通知</h2><p className="example-description">按队列顺序显示两条，其余等待；警告与错误持续保留。</p><Preview code={"<ToastRegion label=\"任务通知\" position=\"inline\" maxVisible={2}\n  items={items} onDismiss={(key,reason) => remove(key)} />"}><div className="example-actions"><Button onClick={()=>{const batch=++serial.current;setItems(current=>[...current,...['第一条通知','第二条通知','第三条通知','第四条通知'].map((message,index)=>({key:'queue-'+batch+'-'+index,message,severity:(['info','success','warning','error'] as const)[index]!,durationMs:0}))]);}}>生成四条通知</Button><Button variant="outline" onClick={()=>setItems([])}>清空任务通知</Button></div><ToastRegion label="任务通知" position="inline" maxVisible={2} items={items} onDismiss={(key,reason)=>{setItems(current=>current.filter(item=>item.key!==key));setResult(key+':'+reason);}} /><p className="example-result" data-testid="queue-result">当前队列：{items.length} 条</p></Preview></section>
<section className="example-panel"><h2>阅读期间暂停计时</h2><p className="example-description">短通知两秒后请求关闭；悬停、焦点或窗口失焦会暂停。</p><Preview code={"<ToastRegion label=\"计时通知\" position=\"inline\" items={timed}\n  onDismiss={(key,reason) => handleDismiss(key,reason)} />\n// durationMs=0 可持续保留，宿主也可以拒绝 timeout 移除。"}><div className="example-actions"><Button onClick={()=>{const key='short-'+(++serial.current);setTimed(current=>[...current,{key,message:'短通知 '+key,severity:'info',durationMs:2000}]);}}>添加短通知</Button><Button variant="outline" onClick={()=>setHold(value=>!value)}>{hold?'接受超时移除':'保留超时消息'}</Button></div><ToastRegion label="计时通知" position="inline" items={timed} onDismiss={(key,reason)=>{setCalls(value=>value+1);setResult(key+':'+reason);if(!(hold&&reason==='timeout'))setTimed(current=>current.filter(item=>item.key!==key));}} /><p className="example-result" data-testid="toast-dismiss">{result}；关闭意图 {calls} 次</p></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('ToastRegion 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
