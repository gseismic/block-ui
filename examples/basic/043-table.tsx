/**
 * 用途：Table的独立分组用法，界面待用户确认。
 * 运行：仓库根 pnpm examples:build，打开 examples/html/table.html；或 pnpm demo 访问 /table。
 * 前置：项目已声明的Node/pnpm/React，无额外后端或账号。
 * 预期：三组真实任务，自适应PC/移动/PAD，使用公开入口且不依赖其他示例。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Table, type TableColumn } from 'block-ui/table';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';
import 'block-ui/button/style.css';
import 'block-ui/input/style.css';
import 'block-ui/table/style.css';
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

type Report={key:string;title:string;count:number;owner:string|null};
const reports:Report[]=[{key:'month',title:'月度报告',count:0,owner:null},{key:'quarter',title:'季度报告',count:12,owner:'研究团队'}];
const readingColumns:TableColumn<Report>[]=[{key:'title',title:'报告',field:'title',rowHeader:true},{key:'count',title:'条数',field:'count',align:'end'},{key:'owner',title:'负责人',field:'owner'}];
function Example(){
  const [opened,setOpened]=useState('尚未选择'),[drafts,setDrafts]=useState(reports),[scrollable,setScrollable]=useState(true),[loaded,setLoaded]=useState(false);
  const editColumns:TableColumn<Report>[]=[{key:'title',title:'报告',field:'title',rowHeader:true},{key:'draft',title:'草稿标题',renderCell:row=><Input aria-label={'表格草稿-'+row.key} defaultValue={row.title} />}];
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Table · 数据明细</p><h1>阅读明细与编辑行内草稿</h1><p className="example-description">原生表头和行头保留上下文，数据变化由调用方决定。</p></header><div className="example-panels">
<section className="example-panel"><h2>阅读报告明细</h2><p className="example-description">零值保留，缺失值使用占位，操作有明确按钮。</p><Preview code={['<Table caption="报告明细" rows={reports} columns={[...readingColumns,','  {key:"open",title:"操作",renderCell:row =>','    <Button onClick={() => setOpened(row.title)}>打开{row.title}</Button>}]} />'].join('\n')}><Table caption="报告明细" scrollLabel="报告明细滚动区域" rows={reports} columns={[...readingColumns,{key:'open',title:'操作',renderCell:row=><Button variant="outline" onClick={()=>setOpened(row.title)}>打开{row.title}</Button>}]} /><p className="example-result" role="status">当前阅读：{opened}</p></Preview></section>
<section className="example-panel"><h2>保留行内草稿</h2><p className="example-description">稳定key保留重排中的编辑状态；布局开关只改变滚动方式。</p><Preview code={['<Table caption="待编辑报告" rows={drafts} columns={editColumns}','  scrollable={scrollable} />','<Button onClick={() => setDrafts(rows => [...rows].reverse())}>反转报告顺序</Button>','<Button onClick={() => setScrollable(value => !value)}>切换滚动方式</Button>'].join('\n')}><Table caption="待编辑报告" scrollLabel="草稿滚动区域" rows={drafts} columns={editColumns} scrollable={scrollable} striped getRowProps={row=>({'aria-label':row.title})} /><div className="example-actions"><Button onClick={()=>setDrafts(rows=>[...rows].reverse())}>反转报告顺序</Button><Button variant="outline" onClick={()=>setScrollable(value=>!value)}>切换滚动方式</Button></div></Preview></section>
<section className="example-panel"><h2>空结果与宽内容</h2><p className="example-description">没有结果时明确说明，长列通过局部区域横向阅读。</p><Preview code={['<Table caption="宽内容与空结果" rows={loaded ? wideRows : []}','  columns={wideColumns} emptyContent="尚未载入归档记录"','  scrollLabel="归档横向滚动" stickyHeader />','<Button onClick={() => setLoaded(value => !value)}>载入宽内容</Button>'].join('\n')}><Table caption="宽内容与空结果" scrollLabel="归档横向滚动" rows={loaded?[{key:'archive',title:'已确认的长期归档报告',identifier:'archive-2026-'.repeat(8)}]:[]} columns={[{key:'title',title:'报告',field:'title',rowHeader:true},{key:'identifier',title:'完整归档标识',field:'identifier',wrap:false}]} emptyContent="尚未载入归档记录" stickyHeader scrollStyle={{maxHeight:260}} /><div className="example-actions"><Button onClick={()=>setLoaded(value=>!value)}>{loaded?'清空归档记录':'载入宽内容'}</Button></div></Preview></section>
</div></main>;
}

const root=document.getElementById('root');
if(!root)throw new Error('Table示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
