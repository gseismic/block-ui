/**
 * 用途：PageHeader 的独立分组用法，界面待用户确认。
 * 运行：仓库根 pnpm examples:build，打开 examples/html/page-header.html；或 pnpm demo 访问 /page-header。
 * 前置：项目已声明的 Node/pnpm/React，无额外后端或账号。
 * 预期：只用公开入口，浏览器内完成各组真实操作；自适应PC/移动/PAD。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { PageHeader } from 'block-ui/page-header';
import { Button } from 'block-ui/button';
import 'block-ui/page-header/style.css';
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
  const [refresh,setRefresh]=useState(0),[route,setRoute]=useState('报告正文'),[pending,setPending]=useState(false),[saved,setSaved]=useState('草稿');
  const path=[{key:'home',label:'工作台',href:'#header-home'},{key:'reports',label:'报告列表',href:'#header-reports'},{key:'current',label:'季度报告'}];
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">PageHeader · 页面上下文</p><h1>页面标题与上下文操作</h1><p className="example-description">标题、路径、状态和业务操作各自清楚，组件只负责组织内容。</p></header><div className="example-panels">
<section className="example-panel"><h2>标题与主要操作</h2><p className="example-description">按钮由宿主提供，页首不会自行发请求或创建业务动作。</p><Preview code={['<PageHeader title="季度经营报告" headingLevel={3}','  subtitle="截至2026年第四季度"','  actions={<Button onClick={() => setRefresh(value => value + 1)}>刷新报告</Button>} />'].join('\n')}><PageHeader title="季度经营报告" headingLevel={3} subtitle="截至2026年第四季度" actions={<Button onClick={()=>setRefresh(value=>value+1)}>刷新报告</Button>} /><p className="example-result" role="status">刷新意图：{refresh}</p></Preview></section>
<section className="example-panel"><h2>保留页面路径</h2><p className="example-description">路径使用同一Breadcrumb接口，宿主可在原始事件中接管导航。</p><Preview code={['<PageHeader title="季度报告" headingLevel={3} breadcrumbs={path}','  onNavigate={(key,event) => { event.preventDefault(); setRoute(key); }} />'].join('\n')}><PageHeader title="季度报告" headingLevel={3} breadcrumbs={path} onNavigate={(key,event)=>{event.preventDefault();setRoute(key);}} /><p className="example-result" data-testid="header-route">当前视图：{route}</p></Preview></section>
<section className="example-panel"><h2>由宿主确认保存</h2><p className="example-description">状态和等待由宿主控制，页首只展示现有业务结果。</p><Preview code={['<PageHeader title="研究草稿" headingLevel={3} status={<span>{saved}</span>}', '  actions={<Button loading={pending} onClick={() => {','    setPending(true); setSaved("等待确认");','  }}>保存草稿</Button>} />','<Button onClick={() => { setPending(false); setSaved("已保存"); }}>确认保存</Button>'].join('\n')}><PageHeader title="研究草稿" headingLevel={3} status={<span>{saved}</span>} actions={<Button loading={pending} onClick={()=>{setPending(true);setSaved('等待确认');}}>保存草稿</Button>} /><div className="example-actions"><Button variant="outline" onClick={()=>{setPending(false);setSaved('已保存');}}>确认保存</Button></div></Preview></section>
<section className="example-panel"><h2>长标题与区域主题</h2><p className="example-description">窄区保留完整标题和操作，吸顶只在显式需要时开启。</p><Preview code={['<div data-bu-theme="dark" dir="rtl">','  <PageHeader title={longTitle} headingLevel={3} subtitle="区域主题中的页首"','    align="end" separator={false} actions={<Button variant="outline">查看备注</Button>} />','</div>'].join('\n')}><div data-bu-theme="dark" dir="rtl" style={{borderRadius:8}}><PageHeader title={'跨区域经营与长期现金流分析'.repeat(2)} headingLevel={3} subtitle="区域主题中的页首" align="end" separator={false} actions={<Button variant="outline" onClick={()=>setRoute('研究备注')}>查看备注</Button>} /></div></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('PageHeader 示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
