/**
 * 用途：NavList 的独立分组用法，界面待用户确认。
 * 运行：仓库根 pnpm examples:build，打开 examples/html/nav-list.html；或 pnpm demo 访问 /nav-list。
 * 前置：项目已声明的 Node/pnpm/React，无额外后端或账号。
 * 预期：只用公开入口，浏览器内完成各组真实操作；自适应PC/移动/PAD。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { NavList } from 'block-ui/nav-list';
import { Button } from 'block-ui/button';
import 'block-ui/nav-list/style.css';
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
  const [route,setRoute]=useState('尚未切换'),[expanded,setExpanded]=useState<string[]>([]),[accept,setAccept]=useState(false);
  const items=[{key:'reports',label:'报告中心',href:'#nav-reports',children:[{key:'monthly',label:'月度报告',href:'#nav-monthly'},{key:'quarterly',label:'季度报告',href:'#nav-quarterly'}]},{key:'settings',label:'报告设置',href:'#nav-settings'}];
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">NavList · 页面导航</p><h1>普通导航与分组展开</h1><p className="example-description">普通链接保留浏览器导航，分组展开使用独立按钮。</p></header><div className="example-panels">
<section className="example-panel"><h2>沿报告路径导航</h2><p className="example-description">默认展开全部已有分组，当前页由业务键标记。</p><Preview code={['<NavList label="报告导航" items={items} currentKey="monthly" />','// items: key、label、href 和可选 children'].join('\n')}><NavList label="报告导航" items={items} currentKey="monthly" /><p id="nav-monthly">月度报告 · 当前阅读入口</p><p id="nav-quarterly">季度报告 · 汇总分析</p><p id="nav-reports">报告中心</p><p id="nav-settings">报告设置</p></Preview></section>
<section className="example-panel"><h2>明确控制展开状态</h2><p className="example-description">宿主可以暂不接受展开意图；链接仍可独立交给宿主路由处理。</p><Preview code={['<NavList label="受控导航" items={items} expandedKeys={expanded}','  onExpandedChange={keys => { if (accept) setExpanded(keys); }}','  onNavigate={(key,event) => { event.preventDefault(); setRoute(key); }} />','<Button onClick={() => setAccept(value => !value)}>切换是否接受展开</Button>'].join('\n')}><NavList label="受控导航" items={items} expandedKeys={expanded} onExpandedChange={keys=>{if(accept)setExpanded(keys);}} onNavigate={(key,event)=>{event.preventDefault();setRoute(key);}} /><div className="example-actions"><Button variant="outline" onClick={()=>setAccept(value=>!value)}>切换是否接受展开</Button></div><p className="example-result" role="status">{accept?'接受':'拒绝'}展开，当前视图：{route}</p></Preview></section>
<section className="example-panel"><h2>横向页面入口</h2><p className="example-description">顶层可以换行；子分组仍内联展示，所有链接按普通Tab顺序访问。</p><Preview code={['<NavList label="横向导航" orientation="horizontal"','  items={items} showGroupHeadings={false} />'].join('\n')}><NavList label="横向导航" orientation="horizontal" items={items} showGroupHeadings={false} /></Preview></section>
<section className="example-panel"><h2>窄区域与反向主题</h2><p className="example-description">缩进可调，长文本换行，深色主题与RTL来自所在区域。</p><Preview code={['<div data-bu-theme="dark" dir="rtl">','  <NavList label="主题导航" indent={12} items={longItems} />','</div>'].join('\n')}><div data-bu-theme="dark" dir="rtl" style={{padding:16,borderRadius:8}}><NavList label="主题导航" indent={12} items={[{key:'research',label:'研究与跨区域经营分析文档'.repeat(2),href:'#nav-reports',children:[{key:'long',label:'长期现金流预测与年度研究备注'.repeat(2),href:'#nav-monthly'}]}]} /></div></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('NavList 示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
