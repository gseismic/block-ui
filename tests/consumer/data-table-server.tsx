import { DataTableList } from 'block-ui/data-table/list';
import { renderToString } from 'react-dom/server';
import { DataTable } from 'block-ui/data-table';
import { DataTableCards } from 'block-ui/data-table/cards';
import { parseDataTableData } from 'block-ui/data-table/protocol';
const rows = [{ key: 'a', count: 0 }], columns = [{ key: 'count', title: '条数', field: 'count', sortable: true }] as const;
const markup = renderToString(<DataTable rows={rows} columns={columns} defaultSort={[{ columnKey: 'count', direction: 'asc' }]} selectionMode="multiple" defaultSelectedKeys={['off-page']} />);
if (!markup.includes('aria-sort="ascending"') || !markup.includes('选择本页可选行') || markup.includes('role="grid"')) throw new Error('DataTable 表头或选择语义错误。');
for (const render of [
  () => <DataTable rows={rows} columns={columns} defaultSort={[{ columnKey: 'missing', direction: 'asc' }]} />,
  () => <DataTable rows={rows} columns={columns} selectionMode="single" defaultSelectedKeys={['a', 'b']} />,
]) { let threw = false; try { renderToString(render()); } catch { threw = true; } if (!threw) throw new Error('DataTable 未拒绝非法状态。'); }
console.log('DataTable SSR：排序/原生语义和两项非法状态通过。');

const raw = {
  caption: '报告记录',
  columns: [
    { key: 'records', title: '记录数', field: 'count', width: '10rem' },
    { key: 'owner', title: '负责人', field: 'toString' },
    { key: 'status', title: '已归档', field: 'archived' },
    { key: 'remark', title: '备注', field: 'remark' },
  ],
  rows: [{ key: 'a', count: 0, archived: false, remark: '' }],
};
const before = JSON.stringify(raw);
const data = parseDataTableData(raw);
if (JSON.stringify(raw) !== before || 'width' in data.columns[0]! || 'toString' in data.rows[0]!) {
  throw new Error('DataTable 协议改变原数据或保留非协议字段。');
}
const views = [renderToString(<DataTableList {...data} />), renderToString(<DataTable {...data} />), renderToString(<DataTableCards {...data} />)];
for (const view of views) {
  for (const value of ['报告记录', '记录数', '负责人', '已归档', '备注', '0', 'false', '—']) {
    if (!view.includes(`>${value}<`)) throw new Error(`DataTable 视图缺少协议内容：${value}`);
  }
  const actual = ['记录数', '负责人', '已归档', '备注'].map(title => view.indexOf(`>${title}<`));
  if (actual.some((position, index) => index > 0 && position <= actual[index - 1]!)) throw new Error('DataTable 视图改变了列顺序。');
  if (!/>备注<.*<(td|dd)[^>]*><\/\1>/.test(view)) throw new Error('DataTable 视图缺少显式空字符串。');
}
const invalid: [unknown, string][] = [
  [null, 'DataTableData'],
  [{ ...raw, caption: true }, 'DataTableData.caption'],
  [{ ...raw, columns: [] }, 'DataTableData.columns'],
  [{ ...raw, columns: [{ ...raw.columns[0], title: ' ' }] }, 'DataTableData.columns[0].title'],
  [{ ...raw, columns: [{ ...raw.columns[0], key: '__bu_selection__' }] }, 'DataTableData.columns[0].key'],
  [{ ...raw, columns: [raw.columns[0], raw.columns[0]] }, 'DataTableData.columns'],
  [{ ...raw, rows: [...raw.rows, ...raw.rows] }, 'DataTableData.rows'],
  [{ ...raw, rows: [{ count: 0 }] }, 'DataTableData.rows[0].key'],
  [{ ...raw, rows: [{ key: 'b', count: Infinity }] }, 'DataTableData.rows[0].count'],
  [{ ...raw, rows: [{ key: 'b', count: { total: 1 } }] }, 'DataTableData.rows[0].count'],
];
for (const [input, path] of invalid) {
  let rejected = false;
  try { parseDataTableData(input); } catch (error) {
    if (!(error instanceof TypeError) || !error.message.includes(path)) throw error;
    rejected = true;
  }
  if (!rejected) throw new Error(`DataTable 协议接受了无效字段：${path}`);
}
console.log(`DataTable 协议 SSR：三种视图使用同一份数据，${invalid.length} 项无效输入被拒绝。`);
