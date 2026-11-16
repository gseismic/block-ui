/**
 * 用途：返回上级页面，按需展开完整路径。
 * 运行：仓库根 pnpm examples:build，打开 examples/html/breadcrumb.html；或 pnpm demo 访问 /breadcrumb。
 * 前置：项目已声明的 Node/pnpm/React，无额外账号、服务或网络。
 * 预期：四组独立代码/UI，用公开入口在本机完成交互。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Breadcrumb } from 'block-ui/breadcrumb';
import { Button } from 'block-ui/button';
import 'block-ui/breadcrumb/style.css';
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
  const [route,setRoute]=useState('尚未切换视图');
  const path=[{key:'home',label:'工作台',href:'#breadcrumb-home'},{key:'reports',label:'报告列表',href:'#breadcrumb-reports'},{key:'current',label:'季度报告'}];
  const longPath=['工作台','团队空间','研究中心','2026年度','第四季度','季度报告'].map((label,index)=>({key:String(index),label,href:'#breadcrumb-reports'}));
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Breadcrumb · 路径导航</p><h1>路径导航与层级展开</h1><p className="example-description">保留链接和当前位置，长路径可以展开阅读。</p></header><div className="example-panels">
<section className="example-panel"><h2>返回报告上级</h2><p className="example-description">上级是原生链接，末项只是当前页；键盘和浏览器处理导航。</p><Preview code={['<Breadcrumb items={[','  { key: "home", label: "工作台", href: "#breadcrumb-home" },','  { key: "reports", label: "报告列表", href: "#breadcrumb-reports" },','  { key: "current", label: "季度报告" }',' ]} />'].join('\n')}><Breadcrumb label="报告路径" items={path} /><p id="breadcrumb-home">工作台 · 汇总全部报告</p><p id="breadcrumb-reports">报告列表 · 季度报告的上级目录</p></Preview></section>
<section className="example-panel"><h2>由宿主切换视图</h2><p className="example-description">回调保留原始事件；本例取消导航，在当前页面显示所选业务键。</p><Preview code={['<Breadcrumb items={path} label="当前视图路径"','  onNavigate={(key,event) => {','    event.preventDefault(); setRoute("当前视图：" + key);','  }} />'].join('\n')}><Breadcrumb label="当前视图路径" items={path} onNavigate={(key,event)=>{event.preventDefault();setRoute('当前视图：'+key);}} /><p className="example-result" role="status">{route}</p></Preview></section>
<section className="example-panel"><h2>展开完整长路径</h2><p className="example-description">默认只收起中间层级，展开后可以访问每一个上级。</p><Preview code={['const longPath = ["工作台","团队空间","研究中心",','  "2026年度","第四季度","季度报告"].map((label,index) =>','    ({ key: String(index), label, href: "#breadcrumb-reports" }));','<Breadcrumb label="研究路径" items={longPath} collapseAfter={3} />'].join('\n')}><Breadcrumb label="研究路径" items={longPath} collapseAfter={3} /></Preview></section>
<section className="example-panel"><h2>长标题与不同主题</h2><p className="example-description">长文本换行，RTL保留业务顺序，局部主题沿用区域配色。</p><Preview code={['<Breadcrumb label="长标题路径" separator="›" items={longItems} />','<div data-bu-theme="dark" dir="rtl">','  <Breadcrumb label="深色路径" items={path} size="md" />','</div>'].join('\n')}><Breadcrumb label="长标题路径" separator="›" items={[{key:'root',label:'报告与研究文档',href:'#breadcrumb-reports'},{key:'long',label:'跨区域经营分析与长期现金流评估报告'.repeat(3)}]} /><div data-bu-theme="dark" dir="rtl" style={{padding:16,marginTop:16,borderRadius:8}}><Breadcrumb label="深色路径" items={path} size="md" /></div></Preview></section>
</div></main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Breadcrumb 示例需要 HTML 中存在 #root 容器。');
createRoot(root).render(<Example />);
