/**
 * 用途：Drawer 的独立任务例子；界面待用户确认。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/drawer.html；或 pnpm demo 访问 /drawer。
 * 前置：项目已声明的 Node/pnpm/React 与支持原生 top layer 的现代浏览器，无额外服务。
 * 预期：可操作的任务例子，自适应 PC/移动/PAD，宽屏左代码右 UI，窄屏上下排列。
 */
import { useState, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Drawer } from 'block-ui/drawer';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';
import 'block-ui/button/style.css';
import 'block-ui/input/style.css';
import 'block-ui/drawer/style.css';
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
const [open,setOpen]=useState(false),[bottom,setBottom]=useState(false),[placement,setPlacement]=useState<'start'|'end'>('end'),[saved,setSaved]=useState('尚未保存'); const input=useRef<HTMLInputElement>(null);
return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Drawer</p><h1>保持原页面上下文，编辑侧栏草稿或阅读底部面板。</h1><p className="example-description">先完成常用任务，再查看状态和可选配置。</p></header><div className="example-panels">
<section className="example-panel"><h2>在侧栏编辑草稿</h2><p className="example-description">详情正文局部滚动，主要保存动作保留在页脚。</p><Preview code={"<Drawer title=\"编辑报告侧栏\" open={open} onOpenChange={setOpen}\n  placement={placement} initialFocusRef={input}\n  footer={<Button onClick={save}>保存侧栏草稿</Button>}>\n  <Input ref={input} aria-label=\"侧栏报告名称\" />\n</Drawer>"}><Button onClick={()=>setOpen(true)}>编辑侧栏报告</Button><Button variant="outline" onClick={()=>setPlacement(value=>value==='end'?'start':'end')}>切换侧栏方向</Button><Drawer title="编辑报告侧栏" open={open} onOpenChange={setOpen} placement={placement} initialFocusRef={input} footer={<Button onClick={()=>{setSaved(input.current?.value??'');setOpen(false);}}>保存侧栏草稿</Button>}><Input ref={input} aria-label="侧栏报告名称" defaultValue="月度报告" />{Array.from({length:12},(_,index)=><p key={index}>报告说明第 {index+1} 段，保存前可继续核对。</p>)}</Drawer><p role="status" className="example-result">草稿：{saved}</p></Preview></section>
<section className="example-panel"><h2>底部阅读面板</h2><p className="example-description">面板限制在视口内，保留安全区与明确关闭按钮。</p><Preview code={"<Drawer title=\"归档说明\" placement=\"bottom\" bottomHeight={280}\n  open={bottom} onOpenChange={setBottom}>说明</Drawer>"}><Button variant="outline" onClick={()=>setBottom(true)}>阅读归档说明</Button><Drawer title="归档说明" placement="bottom" bottomHeight={280} open={bottom} onOpenChange={setBottom}><p>归档后仍能通过报告编号找到记录。</p></Drawer></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('Drawer 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
