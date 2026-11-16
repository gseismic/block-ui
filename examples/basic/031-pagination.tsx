/**
 * 用途：翻阅报告结果，处理条数选择与数据减少。
 * 运行：仓库根 pnpm examples:build，打开 examples/html/pagination.html；或 pnpm demo 访问 /pagination。
 * 前置：项目已声明的 Node/pnpm/React，无额外账号、服务或网络。
 * 预期：四组独立代码/UI，用公开入口在本机完成交互。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Pagination } from 'block-ui/pagination';
import { Button } from 'block-ui/button';
import 'block-ui/pagination/style.css';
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
  const [page,setPage]=useState(1),[compact,setCompact]=useState(3),[sizedPage,setSizedPage]=useState(4),[pageSize,setPageSize]=useState(20),[total,setTotal]=useState(95),[intents,setIntents]=useState(0),[rtlPage,setRtlPage]=useState(1);
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Pagination · 分页</p><h1>分页意图与结果边界</h1><p className="example-description">按钮只发翻页意图，页码和数据由宿主维护。</p></header><div className="example-panels">
<section className="example-panel"><h2>翻阅报告结果</h2><p className="example-description">首末页和邻近页码组成有限窗口，不分配全部页码。</p><Preview code={['<Pagination label="报告分页" page={page} pageSize={10}','  total={123} onPageChange={setPage} />'].join('\n')}><Pagination label="报告分页" page={page} pageSize={10} total={123} onPageChange={setPage} /><p className="example-result" role="status">当前报告页：{page}</p></Preview></section>
<section className="example-panel"><h2>紧凑的前后翻页</h2><p className="example-description">只保留前后操作，范围信息仍然可见。</p><Preview code={['<Pagination label="简洁分页" variant="prev-next"','  page={compact} pageSize={10} total={80}','  onPageChange={setCompact} />'].join('\n')}><Pagination label="简洁分页" variant="prev-next" page={compact} pageSize={10} total={80} onPageChange={setCompact} /></Preview></section>
<section className="example-panel"><h2>调整条数与数据减少</h2><p className="example-description">改条数只改条数；数据减少时显示越界，用户通过按钮恢复有效页。</p><Preview code={['<Pagination label="可调分页" page={sizedPage} pageSize={pageSize}','  total={total} pageSizeOptions={[10,20,50]}','  onPageSizeChange={setPageSize} onPageChange={next => {','    setSizedPage(next); setIntents(value => value + 1);','  }} />','<Button onClick={() => setTotal(5)}>减少到5条</Button>'].join('\n')}><Pagination label="可调分页" page={sizedPage} pageSize={pageSize} total={total} pageSizeOptions={[10,20,50]} onPageSizeChange={setPageSize} onPageChange={next=>{setSizedPage(next);setIntents(value=>value+1);}} /><div className="example-actions"><Button variant="outline" onClick={()=>setTotal(5)}>减少到5条</Button><Button variant="ghost" onClick={()=>{setTotal(95);setSizedPage(4);setPageSize(20);setIntents(0);}}>恢复示例数据</Button></div><p className="example-result" data-testid="pagination-intents">翻页意图：{intents}，当前：{sizedPage}</p></Preview></section>
<section className="example-panel"><h2>空结果与区域主题</h2><p className="example-description">空结果保持稳定区域，主题中的分页仍然可操作。</p><Preview code={['<Pagination label="空结果分页" page={1} pageSize={10} total={0} disabled />','<div data-bu-theme="dark" dir="rtl">','  <Pagination label="主题分页" page={rtlPage} pageSize={10}','    total={30} onPageChange={setRtlPage} />','</div>'].join('\n')}><Pagination label="空结果分页" page={1} pageSize={10} total={0} disabled /><div data-bu-theme="dark" dir="rtl" style={{padding:16,borderRadius:8,marginTop:16}}><Pagination label="主题分页" page={rtlPage} pageSize={10} total={30} onPageChange={setRtlPage} /></div></Preview></section>
</div></main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Pagination 示例需要 HTML 中存在 #root 容器。');
createRoot(root).render(<Example />);
