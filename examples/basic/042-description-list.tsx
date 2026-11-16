/**
 * 用途：DescriptionList的独立分组用法，界面待用户确认。
 * 运行：仓库根 pnpm examples:build，打开 examples/html/description-list.html；或 pnpm demo 访问 /description-list。
 * 前置：项目已声明的Node/pnpm/React，无额外后端或账号。
 * 预期：三组真实任务，自适应PC/移动/PAD，使用公开入口且不依赖其他示例。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { DescriptionList } from 'block-ui/description-list';
import { Button } from 'block-ui/button';
import 'block-ui/button/style.css';
import 'block-ui/description-list/style.css';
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
  const [source,setSource]=useState<string|null>(null),[confirmed,setConfirmed]=useState(false);
  const details=[{key:'name',label:'报告名称',value:'现金流日报'},{key:'count',label:'待处理条数',value:0},{key:'source',label:'核对来源',value:source}];
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">DescriptionList · 对象详情</p><h1>阅读详情与解释业务值</h1><p className="example-description">标签和值成组，零值与缺失分别表达。</p></header><div className="example-panels">
<section className="example-panel"><h2>补齐报告来源</h2><p className="example-description">默认保留0，只有缺失值显示占位。</p><Preview code={['<DescriptionList items={details} columns={{base:1,md:2}} />','<Button onClick={() => setSource("财务确认")}>补齐来源</Button>'].join('\n')}><DescriptionList data-testid="report-details" items={details} columns={{base:1,md:2}} /><div className="example-actions"><Button onClick={()=>setSource('财务确认')}>补齐来源</Button></div></Preview></section>
<section className="example-panel"><h2>明确业务含义</h2><p className="example-description">比例和复核结果由调用方格式化，不让内部存储值替代业务描述。</p><Preview code={['<DescriptionList items={[{key:"ratio",label:"完成比例",value:confirmed?1:0},','  {key:"confirmed",label:"复核结果",value:confirmed}]}','  renderValue={item => item.key === "ratio"','    ? Number(item.value)*100 + "%"','    : item.value === true ? "已经复核" : "尚未复核"} />'].join('\n')}><DescriptionList data-testid="business-details" items={[{key:'ratio',label:'完成比例',value:confirmed?1:0},{key:'confirmed',label:'复核结果',value:confirmed}]} renderValue={item=>item.key==='ratio'?Number(item.value)*100+'%':item.value===true?'已经复核':'尚未复核'} /><div className="example-actions"><Button variant="outline" onClick={()=>setConfirmed(value=>!value)}>{confirmed?'撤回复核':'确认复核'}</Button></div></Preview></section>
<section className="example-panel"><h2>长标识与区域主题</h2><p className="example-description">窄列保留完整值，标签可以放在上方。</p><Preview code={['<div data-bu-theme="dark" dir="rtl">','  <DescriptionList items={longDetails} bordered labelPlacement="top"','    columns={{base:1,lg:2}} />','</div>'].join('\n')}><div data-bu-theme="dark" dir="rtl" style={{padding:12,borderRadius:8}}><DescriptionList items={[{key:'id',label:'归档标识',value:'archive-2026-long-report-identifier-'.repeat(5)},{key:'owner',label:'负责人',value:'研究团队'}]} bordered labelPlacement="top" columns={{base:1,lg:2}} /></div></Preview></section>
</div></main>;
}

const root=document.getElementById('root');
if(!root)throw new Error('DescriptionList示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
