/**
 * 用途：Dialog 的独立任务例子；界面待用户确认。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/dialog.html；或 pnpm demo 访问 /dialog。
 * 前置：项目已声明的 Node/pnpm/React 与支持原生 top layer 的现代浏览器，无额外服务。
 * 预期：可操作的任务例子，自适应 PC/移动/PAD，宽屏左代码右 UI，窄屏上下排列。
 */
import { useState, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Dialog } from 'block-ui/dialog';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';
import 'block-ui/button/style.css';
import 'block-ui/input/style.css';
import 'block-ui/dialog/style.css';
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

function NestedExample(){const [outer,setOuter]=useState(false),[inner,setInner]=useState(false);return <><Button variant="outline" onClick={()=>setOuter(true)}>打开报告详情</Button><Dialog title="报告详情" open={outer} onOpenChange={setOuter} closeOnOutside><p>详情中的操作先核对。</p><Button onClick={()=>setInner(true)}>打开核对窗口</Button><Dialog title="核对窗口" open={inner} onOpenChange={setInner}><Button onClick={()=>setInner(false)}>核对完成</Button></Dialog></Dialog></>;}
function Example(){
const [open,setOpen]=useState(false),[locked,setLocked]=useState(false),[reason,setReason]=useState('尚未操作'),[mounted,setMounted]=useState(true);const input=useRef<HTMLInputElement>(null);
return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Dialog</p><h1>编辑报告，体验模态焦点及受控关闭。</h1><p className="example-description">先完成常用任务，再查看状态和可选配置。</p></header><div className="example-panels">
<section className="example-panel"><h2>编辑报告草稿</h2><p className="example-description">打开后进入名称字段，关闭后回到编辑按钮。</p><Preview code={"<Dialog open={open} onOpenChange={setOpen} title=\"编辑报告\"\n  initialFocusRef={input} footer={<Button onClick={() => setOpen(false)}>保存草稿</Button>}>\n  <Input ref={input} aria-label=\"报告名称\" />\n</Dialog>"}><Button onClick={()=>setOpen(true)}>编辑报告</Button>{mounted&&<Dialog open={open} onOpenChange={(next,reason)=>{setReason(reason);if(!locked)setOpen(next);}} title="编辑报告" description="先核对名称，再保存草稿。" initialFocusRef={input} footer={<Button onClick={()=>setOpen(false)}>保存草稿</Button>}><label className="example-field">报告名称<Input ref={input} aria-label="报告名称" defaultValue="月度报告" /></label><form method="dialog" onSubmit={event=>event.preventDefault()}><Button type="submit" variant="outline">保留草稿窗口</Button></form><Button variant="outline" onClick={()=>setLocked(value=>!value)}>{locked?'允许关闭':'暂不允许关闭'}</Button><Button variant="ghost" onClick={()=>{setMounted(false);setOpen(false);}}>卸载编辑窗口</Button><p data-testid="dialog-intent">关闭意图：{reason}</p></Dialog>}<p className="example-result" data-testid="dialog-lock">{locked?'宿主暂不接受关闭':'宿主接受关闭'}</p></Preview></section>
<section className="example-panel"><h2>嵌套确认与遮罩关闭</h2><p className="example-description">Esc 先关闭最上层；外层仍保持模态和滚动锁。</p><Preview code={"<Dialog title=\"报告详情\" defaultOpen closeOnOutside>\n  <NestedDialog />\n</Dialog>"}><NestedExample /></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('Dialog 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
