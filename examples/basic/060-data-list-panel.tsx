/**
 * 用途：DataListPanel 的独立任务例子；界面待用户确认。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/data-list-panel.html；或 pnpm demo 访问 /data-list-panel。
 * 前置：项目已声明的 Node/pnpm/React，无后端或额外服务。
 * 预期：完成真实任务，自适应 PC/移动/PAD；宽屏左代码右 UI，窄屏上下排列。
 */
import { useState, useRef, useEffect, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { DataListPanel } from 'block-ui/data-list-panel';
import { Button } from 'block-ui/button';
import type { DataTableColumn, DataTableSort } from 'block-ui/data-table';
import 'block-ui/data-list-panel/style.css';
import 'block-ui/theme.css';
const pageStyles = `
body { margin: 0; background: #f8fafc; }
.example-field select { box-sizing: border-box; min-width: 44px; max-width: 100%; min-height: 44px; font: inherit; }
.example-toggle { display: flex; align-items: center; gap: 8px; min-height: 44px; }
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

function Page({ children }: { children: ReactNode }) {
 return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">DataListPanel</p><h1>组织报告列表与恢复结果状态</h1><p className="example-description">先完成常用任务，再查看状态与可选配置。</p></header><div className="example-panels">{children}</div></main>;
}

type Report = { key: string; title: string; count: number };
const all: Report[] = [{ key: 'month', title: '月度报告', count: 12 }, { key: 'quarter', title: '季度报告', count: 0 }, { key: 'year', title: '年度报告', count: 8 }, { key: 'archive', title: '归档报告', count: 20 }];
const columns: DataTableColumn<Report>[] = [{ key: 'title', title: '报告', field: 'title', rowHeader: true }, { key: 'count', title: '条数', field: 'count', sortable: true }];
function Example() {
  const [page, setPage] = useState(1), [sort, setSort] = useState<DataTableSort[]>([]), [selected, setSelected] = useState<string[]>([]);
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle'), [refreshing, setRefreshing] = useState(false), [recoveryPage, setRecoveryPage] = useState(2), [records, setRecords] = useState(all);
  const ordered = [...all].sort((a, b) => sort[0] ? (a.count - b.count) * (sort[0].direction === 'asc' ? 1 : -1) : 0);
  return <Page><section className="example-panel" aria-labelledby="list-basic"><h2 id="list-basic">排序和跨页选择</h2><p className="example-description">宿主只传当前页；选择按稳定 key 保留。</p>
    <Preview code={'<DataListPanel title="报告列表" rows={pageRows} columns={columns}\n  page={page} pageSize={2} total={all.length} onPageChange={setPage}\n  sort={sort} onSortChange={setSort} selectionMode="multiple"\n  selectedKeys={selected} onSelectionChange={setSelected} />'}>
      <DataListPanel title="报告列表" rows={ordered.slice((page - 1) * 2, page * 2)} columns={columns} page={page} pageSize={2} total={all.length} onPageChange={setPage}
        sort={sort} onSortChange={setSort} selectionMode="multiple" selectedKeys={selected} onSelectionChange={setSelected} getRowLabel={row => row.title} />
      <p className="example-result" data-testid="panel-selection">已选：{selected.join('、') || '无'}</p>
    </Preview></section>
    <section className="example-panel" aria-labelledby="list-states"><h2 id="list-states">处理载入、失败和空页</h2><p className="example-description">刷新保留旧结果；首次载入和失败替换内容；缩小结果后仍可返回有效页。</p>
      <Preview code={'<DataListPanel title="结果恢复" rows={pageRows} columns={columns}\n  page={page} pageSize={2} total={records.length} onPageChange={setPage}\n  loadState={state} isRefreshing={refreshing} onRetry={() => setState("idle")} />'}>
        <DataListPanel title="结果恢复" rows={records.slice((recoveryPage - 1) * 2, recoveryPage * 2)} columns={columns.map(column => ({ ...column, sortable: false }))}
          page={recoveryPage} pageSize={2} total={records.length} onPageChange={setRecoveryPage} loadState={state} isRefreshing={refreshing} onRetry={() => setState('idle')}
          selectionMode="multiple" defaultSelectedKeys={['year']} getRowLabel={row => row.title} paginationPosition="top" toolbarPosition="bottom"
          filters={<div className="example-actions"><Button onClick={() => setRecords(all.slice(0, 1))}>仅保留第一条</Button><Button onClick={() => setRecords([])}>清空结果</Button><Button onClick={() => { setRecords(all); setState('idle'); setRefreshing(false); }}>恢复结果</Button></div>} />
        <div className="example-actions"><Button onClick={() => setState('loading')}>首次载入</Button><Button onClick={() => setState('error')}>载入失败</Button><Button onClick={() => setState('idle')}>完成载入</Button><Button onClick={() => setRefreshing(value => !value)}>{refreshing ? '完成刷新' : '刷新当前结果'}</Button></div>
      </Preview></section></Page>;
}
const root = document.getElementById('root');
if (!root) throw new Error('DataListPanel 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
