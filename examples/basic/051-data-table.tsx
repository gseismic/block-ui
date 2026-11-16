/**
 * 用途：DataTable 的独立任务例子；界面待用户确认。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/data-table.html；或 pnpm demo 访问 /data-table。
 * 前置：项目已声明的 Node/pnpm/React 与支持原生 top layer 的现代浏览器，无额外服务。
 * 预期：可操作的任务例子，自适应 PC/移动/PAD，宽屏左代码右 UI，窄屏上下排列。
 */
import { useState, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { DataTable } from 'block-ui/data-table';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';
import 'block-ui/button/style.css';
import 'block-ui/input/style.css';
import 'block-ui/data-table/style.css';
import 'block-ui/theme.css';
import type {DataTableColumn,DataTableSort} from 'block-ui/data-table';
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

type Report={key:string;title:string;count:number};const all:Report[]=[{key:'month',title:'月度报告',count:12},{key:'quarter',title:'季度报告',count:0},{key:'archive',title:'归档报告',count:6},{key:'locked',title:'锁定报告',count:20}];const columns:DataTableColumn<Report>[]=[{key:'title',title:'报告',field:'title',rowHeader:true},{key:'count',title:'条数',field:'count',sortable:true}];
function Example(){
const [sort,setSort]=useState<DataTableSort[]>([]),[selected,setSelected]=useState<string[]>([]),[page,setPage]=useState(1),[load,setLoad]=useState(false);const ordered=[...all].sort((a,b)=>sort[0]?(a.count-b.count)*(sort[0].direction==='asc'?1:-1):0);
return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">DataTable</p><h1>按业务顺序阅读报告，并保留跨页选择。</h1><p className="example-description">先完成常用任务，再查看状态和可选配置。</p></header><div className="example-panels">
<section className="example-panel"><h2>按条数排序</h2><p className="example-description">组件报告排序意图，例子宿主明确按条数重排。</p><Preview code={"<DataTable rows={ordered} columns={columns} sort={sort} onSortChange={setSort} caption=\"报告排序\" />"}><DataTable rows={ordered} columns={columns} sort={sort} onSortChange={setSort} caption="报告排序" /><p className="example-result" data-testid="sort-intent">{sort[0]?sort[0].columnKey+':'+sort[0].direction:'原始顺序'}</p></Preview></section>
<section className="example-panel"><h2>保留跨页选择</h2><p className="example-description">本页全选跳过锁定报告，翻页后仍保留已选业务 key。</p><Preview code={"<DataTable rows={pageRows} columns={columns} caption=\"批量报告\"\n  selectionMode=\"multiple\" selectionScope=\"preserve\"\n  selectedKeys={selected} onSelectionChange={setSelected}\n  getRowLabel={row => row.title} isRowSelectable={row => row.key !== \"locked\"} />"}><DataTable rows={load?[]:all.slice((page-1)*2,page*2)} columns={columns.map(column=>({...column,sortable:false}))} caption="批量报告" selectionMode="multiple" selectionScope="preserve" selectedKeys={selected} onSelectionChange={setSelected} getRowLabel={row=>row.title} isRowSelectable={row=>row.key!=='locked'} loadState={load?'loading':'idle'} /><div className="example-actions"><Button onClick={()=>setPage(value=>value===1?2:1)}>切换报告页</Button><Button variant="outline" onClick={()=>setLoad(value=>!value)}>{load?'完成载入':'模拟载入'}</Button></div><p className="example-result" data-testid="selection-result">第{page}页；已选：{selected.join('、')||'无'}</p></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('DataTable 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
