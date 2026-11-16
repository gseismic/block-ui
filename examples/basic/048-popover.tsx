/**
 * 用途：Popover 的独立任务例子；界面待用户确认。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/popover.html；或 pnpm demo 访问 /popover。
 * 前置：项目已声明的 Node/pnpm/React 与支持原生 top layer 的现代浏览器，无额外服务。
 * 预期：可操作的任务例子，自适应 PC/移动/PAD，宽屏左代码右 UI，窄屏上下排列。
 */
import { useState, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Popover } from 'block-ui/popover';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';
import 'block-ui/button/style.css';
import 'block-ui/input/style.css';
import 'block-ui/popover/style.css';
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


function Example(){
const [placement,setPlacement]=useState<'bottom'|'bottom-end'>('bottom'); const [closeCount,setCloseCount]=useState(0); const [value,setValue]=useState('全部报告'); const [locked,setLocked]=useState(false); const [open,setOpen]=useState(false); const [reason,setReason]=useState('尚未操作');
return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Popover</p><h1>定位筛选面板，保留主题并明确关闭。</h1><p className="example-description">先完成常用任务，再查看状态和可选配置。</p></header><div className="example-panels">
<section className="example-panel"><h2>就地筛选报告</h2><p className="example-description">浮层不锁住页面，保存后回到触发按钮。</p><Preview code={"<Popover label=\"报告筛选\" trigger={props => <Button {...props}>筛选报告</Button>}>\n  {({close}) => <Button onClick={close}>应用筛选</Button>}\n</Popover>"}><Popover label="报告筛选" arrow placement={placement} trigger={props=><Button {...props}>筛选报告</Button>}>{({close})=><><label className="example-field">筛选名称<Input aria-label="筛选名称" value={value} onChange={event=>setValue(event.currentTarget.value)} /></label><Button onClick={close}>应用筛选</Button></>}</Popover><Button variant="outline" onClick={()=>setPlacement(value=>value==='bottom'?'bottom-end':'bottom')}>切换浮层对齐</Button><p role="status" className="example-result">当前条件：{value}</p></Preview></section>
<section className="example-panel"><h2>宿主决定是否关闭</h2><p className="example-description">锁定时关闭意图有反馈，面板保留；解除后再关闭。</p><Preview code={"<Popover open={open} onOpenChange={(next,reason) => {\n  setReason(reason); if(next || !locked) setOpen(next);\n}} trigger={props => <Button {...props}>受控面板</Button>}>内容</Popover>"}><Button variant="outline" onClick={()=>setLocked(value=>!value)}>{locked?'解除关闭锁定':'锁定关闭'}</Button><div data-bu-theme="dark" style={{padding:16,marginTop:16}}><Popover open={open} label="受控说明" onOpenChange={(next,reason)=>{setReason(reason);if(!next)setCloseCount(value=>value+1);if(next||!locked)setOpen(next);}} trigger={props=><Button {...props}>受控面板</Button>}>{({close})=><><p>深色区域中的主题继续继承。</p><Button onClick={close}>关闭受控说明</Button></>}</Popover></div><p className="example-result" data-testid="popover-reason">关闭意图：{reason}</p><p data-testid="popover-close-count">关闭请求：{closeCount}</p></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('Popover 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
