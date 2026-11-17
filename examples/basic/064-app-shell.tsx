/**
 * 用途：应用布局与导航折叠。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/app-shell.html；或 pnpm demo 访问 /app-shell。
 * 前置：项目声明的 Node/pnpm/React；无需后端；操作面板需要现代浏览器原生 dialog。
 * 预期：两组独立场景均可操作，窄屏自动上下排列，PC/移动/PAD 保持状态。
 */
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AppShell } from 'block-ui/app-shell';
import 'block-ui/app-shell/style.css';
import 'block-ui/theme.css';
const pageStyles = "\nbody { margin: 0; background: #f8fafc; }\n.example-field select { box-sizing: border-box; min-width: 44px; max-width: 100%; min-height: 44px; font: inherit; }\n.example-toggle { display: flex; align-items: center; gap: 8px; min-height: 44px; }\n.example-page { box-sizing: border-box; max-width: 1280px; margin: auto; padding: 32px 24px 64px; font: 16px/1.5 system-ui, sans-serif; }\n.example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; }\n.example-header h1 { margin: 16px 0 8px; font-size: 32px; } .example-description { color: #475569; }\n.example-panel { padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: white; min-width: 0; }\n.example-comparison { display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); gap: 24px; align-items: start; }\n.example-source { box-sizing: border-box; max-width: 100%; margin: 0; padding: 16px; overflow: auto; color: #e2e8f0; background: #0f172a; border-radius: 8px; font: 14px/1.6 ui-monospace, monospace; }\n.example-preview { min-width: 0; } .example-field { display: grid; gap: 8px; min-width: 0; } .example-result { overflow-wrap: anywhere; }\n@media (max-width: 760px) { .example-page { padding: 24px 16px; } .example-panel { padding: 16px; } .example-comparison { grid-template-columns: minmax(0, 1fr); } }\n";
function Example() {
const [open,setOpen]=useState(true), [allow,setAllow]=useState(false);
return <div className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><h1>应用布局与导航折叠</h1><p className="example-description">先操作常见任务，再查看宿主控制方式。</p></header><section className="example-panel" aria-label="常用工作台"><h2>常用工作台</h2><div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{"<AppShell title=\"报告中心\" navigation={<a href=\"#summary\">报告</a>}>\n  <h2 id=\"summary\">报告摘要</h2>\n</AppShell>"}</code></pre><div className="example-preview"><AppShell title="报告中心" navigation={<a href="#shell-summary">报告摘要</a>}><h2 id="shell-summary">报告摘要</h2><label className="example-field">报告草稿<input aria-label="报告草稿" defaultValue="月度报告" /></label></AppShell></div></div></section><section className="example-panel" aria-label="宿主控制折叠"><h2>宿主控制折叠</h2><div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{"<AppShell navigationOpen={open}\n  onNavigationChange={next => allow && setOpen(next)}\n  navigation={links}>内容</AppShell>"}</code></pre><div className="example-preview"><label className="example-toggle"><input type="checkbox" checked={allow} onChange={event=>setAllow(event.currentTarget.checked)} />允许收起导航</label><button onClick={()=>setOpen(false)}>宿主关闭导航</button><AppShell title="受控工作台" navigationOpen={open} onNavigationChange={next=>{if(allow)setOpen(next);}} navigation={<a href="#controlled-summary">受控导航链接</a>}><h2 id="controlled-summary">宿主控制内容</h2></AppShell></div></div></section></div>;
}
const root=document.getElementById('root');
if(!root) throw new Error('示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
