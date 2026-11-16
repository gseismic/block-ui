/**
 * 用途：List的独立分组用法，界面待用户确认。
 * 运行：仓库根 pnpm examples:build，打开 examples/html/list.html；或 pnpm demo 访问 /list。
 * 前置：项目已声明的Node/pnpm/React，无额外后端或账号。
 * 预期：三组真实任务，自适应PC/移动/PAD，使用公开入口且不依赖其他示例。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { List } from 'block-ui/list';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';
import 'block-ui/button/style.css';
import 'block-ui/input/style.css';
import 'block-ui/list/style.css';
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
  const [opened,setOpened]=useState('尚未选择'),[drafts,setDrafts]=useState([{id:'annual',title:'年度报告'},{id:'quarter',title:'季度报告'}]);
  const reports=[{key:'month',label:'月度报告'},{key:'quarter',label:'季度报告'}];
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">List · 内容列表</p><h1>阅读内容与编辑列表草稿</h1><p className="example-description">业务身份跟随每项内容，操作由实际按钮承担。</p></header><div className="example-panels">
<section className="example-panel"><h2>打开报告</h2><p className="example-description">列表不自动响应点击，按钮说明具体动作。</p><Preview code={['<List label="报告操作" items={reports} variant="divided"','  renderItem={item => <div>','    <span>{item.label}</span>','    <Button onClick={() => setOpened(item.label)}>打开{item.label}</Button>','  </div>} />'].join('\n')}><List label="报告操作" items={reports} variant="divided" renderItem={item=><div style={{display:'flex',alignItems:'center',gap:12,flexWrap:'wrap'}}><span>{item.label}</span><Button variant="outline" onClick={()=>setOpened(item.label)}>打开{item.label}</Button></div>} /><p className="example-result" role="status">当前阅读：{opened}</p></Preview></section>
<section className="example-panel"><h2>重排时继续编辑</h2><p className="example-description">已有业务id可通过getKey映射；调整顺序后草稿留在原报告中。</p><Preview code={['<List label="草稿顺序" items={drafts} getKey={item => item.id}','  renderItem={item => <Input aria-label={"草稿-" + item.id}','    defaultValue={item.title} />} />','<Button onClick={() => setDrafts(items => [...items].reverse())}>','  反转草稿顺序','</Button>'].join('\n')}><List label="草稿顺序" items={drafts} getKey={item=>item.id} renderItem={item=><label className="example-field">{item.title}<Input aria-label={'草稿-'+item.id} defaultValue={item.title} /></label>} /><div className="example-actions"><Button onClick={()=>setDrafts(items=>[...items].reverse())}>反转草稿顺序</Button></div></Preview></section>
<section className="example-panel"><h2>从当前步骤继续</h2><p className="example-description">有序列表保留原生序号，长内容可以换行。</p><Preview code={['<List as="ol" start={3} label="报告步骤"','  items={[{key:"review",label:"复核报告正文"},','    {key:"confirm",label:"确认收件范围后发送"}]} />'].join('\n')}><List as="ol" start={3} label="报告步骤" items={[{key:'review',label:'复核报告正文'},{key:'confirm',label:'确认收件范围后发送'}]} /></Preview></section>
</div></main>;
}

const root=document.getElementById('root');
if(!root)throw new Error('List示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
