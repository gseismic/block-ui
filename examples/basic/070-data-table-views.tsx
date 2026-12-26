// 用途为在报告表格、卡片和列表之间切换，比较同一份行、列和值。
// 在仓库根执行 pnpm demo，打开终端所示地址下的 /data-table-views。
// 执行 pnpm examples:build 后可直接打开 examples/html/data-table-views.html。
// 独立 TSX 入口需要已安装的 block-ui、React、ReactDOM 及页面中的 #root。
// 预期为筛选结果保留在三种视图，零条记录数和缺失负责人都可识别。
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { parseDataTableData } from 'block-ui/data-table/protocol';
import { DataTable } from 'block-ui/data-table';
import 'block-ui/data-table/style.css';
import { DataTableCards } from 'block-ui/data-table/cards';
import 'block-ui/data-table/cards/style.css';
import { DataTableList } from 'block-ui/data-table/list';
import 'block-ui/data-table/list/style.css';

const payload = {
  caption: '报告记录',
  columns: [
    { key: 'report', title: '报告名称', field: 'name' },
    { key: 'records', title: '记录数', field: 'count' },
    { key: 'state', title: '状态', field: 'status' },
    { key: 'owner', title: '负责人', field: 'owner' },
  ],
  rows: [
    { key: 'monthly', name: '月度经营报告', count: 96, status: '已归档', owner: '林嘉' },
    { key: 'inventory', name: '存货周转分析', count: 0, status: '待复核', owner: null },
    { key: 'channels', name: '跨区域渠道联营项目与重点客户报告', count: 14, status: '已提交', owner: '陈悦' },
  ],
};
const reports = parseDataTableData(payload);

const pageStyles = `
  body { margin: 0; background: #f6f8fb; }
  .views-page { box-sizing: border-box; max-width: 72rem; margin: auto; padding: 1.5rem clamp(1rem, 4vw, 2.5rem) 3rem; color: #0f172a; font: 1rem/1.5 system-ui, sans-serif; }
  .views-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; text-underline-offset: 4px; }
  .views-page h1 { margin: 1rem 0 1.25rem; font-size: clamp(1.5rem, 4vw, 2.25rem); line-height: 1.2; }
  .views-panel { min-inline-size: 0; padding: clamp(0.75rem, 2vw, 1.25rem); border: 1px solid #dbe1e8; border-radius: 12px; background: #fff; }
  .views-controls { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 0.75rem 1rem; }
  .views-query { display: grid; gap: 0.25rem; min-inline-size: min(100%, 16rem); color: #334155; font-size: 0.875rem; }
  .views-query input, .views-options button { box-sizing: border-box; min-block-size: 44px; border: 1px solid #94a3b8; border-radius: 8px; background: #fff; color: #0f172a; font: inherit; }
  .views-query input { inline-size: 100%; padding-inline: 0.75rem; font-size: 1rem; }
  .views-options { display: flex; gap: 0.375rem; }
  .views-options button { padding-inline: 0.875rem; cursor: pointer; }
  .views-options button[aria-pressed="true"] { border-color: #1d4ed8; background: #eff6ff; color: #1d4ed8; font-weight: 650; }
  .views-controls :focus-visible, .views-code :focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
  .views-count { margin: 0.75rem 0 1rem; color: #475569; font-size: 0.875rem; }
  .views-code { margin-block-start: 1rem; }
  .views-code summary { box-sizing: border-box; min-height: 44px; width: fit-content; padding-block: 0.5rem; cursor: pointer; }
  .views-code pre { overflow: auto; margin: 0; padding: 1rem; border-radius: 8px; background: #0f172a; color: #f8fafc; font: 0.875rem/1.6 ui-monospace, monospace; }
`;

const source = `import { parseDataTableData } from 'block-ui/data-table/protocol';
import { DataTable } from 'block-ui/data-table';
import 'block-ui/data-table/style.css';
import { DataTableCards } from 'block-ui/data-table/cards';
import 'block-ui/data-table/cards/style.css';
import { DataTableList } from 'block-ui/data-table/list';
import 'block-ui/data-table/list/style.css';

const data = parseDataTableData(${JSON.stringify(payload, null, 2)});

// 三种视图接收同一组属性。
if (view === 'cards') return <DataTableCards {...data} />;
if (view === 'list') return <DataTableList {...data} />;
return <DataTable {...data} />;`;

function Example() {
  const [view, setView] = useState<'table' | 'cards' | 'list'>('table');
  const [query, setQuery] = useState('');
  const keyword = query.trim().toLocaleLowerCase();
  const rows = reports.rows.filter(row => String(row.name).toLocaleLowerCase().includes(keyword));
  const data = { ...reports, rows };

  return <main className="views-page">
    <style>{pageStyles}</style>
    <a className="views-back" href="./index.html">← 全部组件</a>
    <h1>报告的表格、卡片与列表视图</h1>
    <section className="views-panel" aria-label="报告浏览">
      <div className="views-controls">
        <label className="views-query">搜索报告名称
          <input type="search" value={query} onChange={event => setQuery(event.currentTarget.value)} />
        </label>
        <div className="views-options" role="group" aria-label="报告视图">
          <button type="button" aria-pressed={view === 'table'} onClick={() => setView('table')}>表格</button>
          <button type="button" aria-pressed={view === 'cards'} onClick={() => setView('cards')}>卡片</button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>列表</button>
        </div>
      </div>
      <p className="views-count" role="status">{rows.length} 份报告</p>
      {view === 'cards' ? <DataTableCards {...data} /> :
        view === 'list' ? <DataTableList {...data} /> : <DataTable {...data} />}
    </section>
    <details className="views-code">
      <summary>查看数据和接入代码</summary>
      <pre tabIndex={0} aria-label="视图接入代码"><code>{source}</code></pre>
    </details>
  </main>;
}

const root = document.getElementById('root');
if (!root) throw new Error('DataTable 视图示例需要 #root。');
createRoot(root).render(<Example />);
