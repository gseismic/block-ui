import { renderToString } from 'react-dom/server';
import { DataTable } from 'block-ui/data-table';
const rows = [{ key: 'a', count: 0 }], columns = [{ key: 'count', title: '条数', field: 'count', sortable: true }] as const;
const markup = renderToString(<DataTable rows={rows} columns={columns} defaultSort={[{ columnKey: 'count', direction: 'asc' }]} selectionMode="multiple" defaultSelectedKeys={['off-page']} />);
if (!markup.includes('aria-sort="ascending"') || !markup.includes('选择本页可选行') || markup.includes('role="grid"')) throw new Error('DataTable 表头或选择语义错误。');
for (const render of [
  () => <DataTable rows={rows} columns={columns} defaultSort={[{ columnKey: 'missing', direction: 'asc' }]} />,
  () => <DataTable rows={rows} columns={columns} selectionMode="single" defaultSelectedKeys={['a', 'b']} />,
]) { let threw = false; try { renderToString(render()); } catch { threw = true; } if (!threw) throw new Error('DataTable 未拒绝非法状态。'); }
console.log('DataTable SSR：排序/原生语义和两项非法状态通过。');
