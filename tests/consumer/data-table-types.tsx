import { createRef } from 'react';
import { DataTable, type DataTableColumn } from 'block-ui/data-table';
import { DataTableCards } from 'block-ui/data-table/cards';
import type { DataTableData } from 'block-ui/data-table/protocol';
type Row = { id: string; count: number };
const columns: DataTableColumn<Row>[] = [{ key: 'count', title: '条数', field: 'count', sortable: true }];
<DataTable rows={[{ id: 'a', count: 0 }]} getKey={row => row.id} columns={columns} selectionMode="multiple" selectedKeys={[]} onSelectionChange={() => {}} ref={createRef<HTMLTableElement>()} />;
// @ts-expect-error 业务对象没有 key 时必须提供稳定身份
<DataTable rows={[{ id: 'a', count: 0 }]} columns={columns} />;
// @ts-expect-error 字段必须属于业务行
<DataTable rows={[{ key: 'a', count: 0 }]} columns={[{ key: 'x', title: '值', field: 'missing' }]} />;
// @ts-expect-error 受控选择需要宿主回调
<DataTable rows={[{ key: 'a' }]} columns={[{ key: 'key', title: '键', field: 'key' }]} selectedKeys={[]} />;

interface Report { key: string; count: number; owner?: string | null }
const reportData: DataTableData<Report> = {
  caption: '报告',
  rows: [{ key: 'a', count: 0 }],
  columns: [{ key: 'records', title: '记录数', field: 'count' }, { key: 'owner', title: '负责人', field: 'owner' }],
};
<DataTable {...reportData} />;
<DataTableCards {...reportData} ref={createRef<HTMLElement>()} />;

// @ts-expect-error 协议列只能指向业务行字段。
const unknownField: DataTableData<Report> = { rows: reportData.rows, columns: [{ key: 'x', title: '记录数', field: 'missing' }] };
// @ts-expect-error 协议列标题是文本。
const complexTitle: DataTableData<Report> = { rows: reportData.rows, columns: [{ key: 'x', title: <strong>记录数</strong>, field: 'count' }] };
// @ts-expect-error 协议只接受标量值。
const nestedValue: DataTableData<{ key: string; count: { total: number } }> = { rows: [{ key: 'a', count: { total: 1 } }], columns: [] };
