/**
 * 用途：Menu 的独立任务例子；界面待用户确认。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/menu.html；或 pnpm demo 访问 /menu。
 * 前置：项目已声明的 Node/pnpm/React 与支持原生 top layer 的现代浏览器，无额外服务。
 * 预期：可操作的任务例子，自适应 PC/移动/PAD，宽屏左代码右 UI，窄屏上下排列。
 */
import { useState, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Menu } from 'block-ui/menu';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';
import 'block-ui/button/style.css';
import 'block-ui/input/style.css';
import 'block-ui/menu/style.css';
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
const [action,setAction]=useState('尚未操作'),[open,setOpen]=useState(false);
return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Menu</p><h1>从更多操作中选择动作或导航。</h1><p className="example-description">先完成常用任务，再查看状态和可选配置。</p></header><div className="example-panels">
<section className="example-panel"><h2>报告更多操作</h2><p className="example-description">键盘跳过受限操作，链接导航可由宿主接管。</p><Preview code={"<Menu label=\"报告操作\" items={[{key:\"open\",label:\"打开报告\"},\n  {key:\"share\",label:\"分享报告\",disabled:true},\n  {key:\"help\",label:\"阅读帮助\",href:\"#help\"}]}\n  onAction={(key,event) => {event.preventDefault();setAction(key);}} />"}><Menu label="报告操作" showShortcuts items={[{key:'open',label:'打开报告',shortcut:'Enter'},{key:'share',label:'分享报告',disabled:true},{key:'help',label:'阅读帮助',href:'#report-help',group:'help'}]} onAction={(key,event)=>{event.preventDefault();setAction(key);}} /><p role="status" className="example-result">已选操作：{action}</p></Preview></section>
<section className="example-panel"><h2>受控菜单与空操作</h2><p className="example-description">宿主持有展开状态，空集合仍给出明确说明。</p><Preview code={"<Menu label=\"归档操作\" items={[]} open={open} onOpenChange={setOpen} />"}><Menu label="归档操作" items={[]} open={open} onOpenChange={setOpen} /><p id="report-help">归档后仍可通过编号查找原记录。</p></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('Menu 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
