/**
 * 用途：底部链接与当前页面。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/bottom-nav.html；或 pnpm demo 访问 /bottom-nav。
 * 前置：项目声明的 Node/pnpm/React；无需后端；操作面板需要现代浏览器原生 dialog。
 * 预期：两组独立场景均可操作，窄屏自动上下排列，PC/移动/PAD 保持状态。
 */
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BottomNav } from 'block-ui/bottom-nav';
import 'block-ui/bottom-nav/style.css';
import 'block-ui/theme.css';
const pageStyles = "\nbody { margin: 0; background: #f8fafc; }\n.example-field select { box-sizing: border-box; min-width: 44px; max-width: 100%; min-height: 44px; font: inherit; }\n.example-toggle { display: flex; align-items: center; gap: 8px; min-height: 44px; }\n.example-page { box-sizing: border-box; max-width: 1280px; margin: auto; padding: 32px 24px 64px; font: 16px/1.5 system-ui, sans-serif; }\n.example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; }\n.example-header h1 { margin: 16px 0 8px; font-size: 32px; } .example-description { color: #475569; }\n.example-panel { padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: white; min-width: 0; }\n.example-comparison { display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); gap: 24px; align-items: start; }\n.example-source { box-sizing: border-box; max-width: 100%; margin: 0; padding: 16px; overflow: auto; color: #e2e8f0; background: #0f172a; border-radius: 8px; font: 14px/1.6 ui-monospace, monospace; }\n.example-preview { min-width: 0; } .example-field { display: grid; gap: 8px; min-width: 0; } .example-result { overflow-wrap: anywhere; }\n@media (max-width: 760px) { .example-page { padding: 24px 16px; } .example-panel { padding: 16px; } .example-comparison { grid-template-columns: minmax(0, 1fr); } }\n";
function Example() {
const [current,setCurrent]=useState('reports'),[fixed,setFixed]=useState(false);
const items=[{key:'reports',label:'报告',href:'#reports',badge:'2 份待阅'},{key:'saved',label:'收藏',href:'#saved'},{key:'settings',label:'设置',href:'#settings'}];
return <div className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><h1>底部链接与当前页面</h1><p className="example-description">先操作常见任务，再查看宿主控制方式。</p></header><section className="example-panel" aria-label="应用页面切换"><h2>应用页面切换</h2><div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{"<BottomNav position=\"sticky\" items={items} currentKey={current}\n  onNavigate={(key,event)=>{ event.preventDefault(); setCurrent(key); }} />"}</code></pre><div className="example-preview"><p data-testid="bottom-page">当前页面：{items.find(item=>item.key===current)?.label}</p><BottomNav label="示例底部导航" position="sticky" items={items} currentKey={current} onNavigate={(key,event)=>{event.preventDefault();setCurrent(key);}} /></div></div></section><section className="example-panel" aria-label="固定导航与内容留白"><h2>固定导航与内容留白</h2><div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{"<main style={{paddingBottom:\"calc(160px + env(safe-area-inset-bottom))\"}}>内容</main>\n<BottomNav items={items} currentKey={current} />"}</code></pre><div className="example-preview"><button onClick={()=>setFixed(value=>!value)}>{fixed?'隐藏':'显示'}固定底部导航</button><div style={{paddingBottom:fixed?'calc(160px + env(safe-area-inset-bottom))':0}}>宿主为本例的固定导航保留底部空间。</div>{fixed&&<BottomNav label="固定底部导航" items={items} currentKey={current} onNavigate={(key,event)=>{event.preventDefault();setCurrent(key);}} />}</div></div></section></div>;
}
const root=document.getElementById('root');
if(!root) throw new Error('示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
