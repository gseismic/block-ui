// pnpm demo 后打开 /numeric-views。数据来自同一份模拟月报，可独立离线使用。
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DataTable } from 'block-ui/data-table';
import 'block-ui/data-table/style.css';
import { DataTableChart } from 'block-ui/data-table/chart';
import 'block-ui/data-table/chart/style.css';
import { parseDataTableData } from 'block-ui/data-table/protocol';
import './shared/views.css';

const report = parseDataTableData({
  columns: [
    { key: 'month', title: '月份', field: 'month' },
    { key: 'visits', title: '看房量（组）', field: 'visits' },
  ],
  rows: [
    { key: 'jan', month: '1月', visits: 32 }, { key: 'feb', month: '2月', visits: 24 },
    { key: 'mar', month: '3月', visits: 48 }, { key: 'apr', month: '4月', visits: 56 },
    { key: 'may', month: '5月', visits: 40 }, { key: 'jun', month: '6月', visits: 80 },
  ],
});
const views = [['table', '表格'], ['line', '折线图'], ['bar', '柱状图'], ['pie', '饼图']] as const;
type View = typeof views[number][0];

function MonthlyVisits() {
  const [view, setView] = useState<View>('line');
  const [key, setKey] = useState<string | null>('mar');
  const current = report.rows.find(row => row.key === key);
  const total = report.rows.reduce((sum, row) => sum + Number(row.visits), 0);
  return <main className="views-demo">
    <a href="./index.html">← 全部组件</a>
    <h1>上半年看房量</h1>
    <p>松林片区 · 模拟数据</p>
    <header>
      <div role="group" aria-label="分析视图">
        {views.map(([id, label]) => <button key={id} type="button" aria-pressed={id === view}
          onClick={() => setView(id)}>{label}</button>)}
      </div>
      <strong>累计 {total} 组</strong>
    </header>
    <section aria-label="看房记录">
      {view === 'table'
        ? <DataTable {...report} caption="每月看房量" selectionMode="single"
          getRowLabel={row => String(row.month)} selectedKeys={key === null ? [] : [key]}
          onSelectionChange={keys => setKey(keys[0] ?? null)} />
        : <DataTableChart {...report} caption="每月看房量" kind={view} labelField="month" valueField="visits"
          unit="组" selectedKey={key} onSelect={setKey} />}
      <p role="status">{current ? `${current.month} · ${current.visits} 组，占上半年的 ${(Number(current.visits) / total * 100).toFixed(1)}%` : '选择月份查看占比'}</p>
    </section>
  </main>;
}
createRoot(document.getElementById('root')!).render(<MonthlyVisits />);
