import { createRef } from 'react';
import { DataTable, type DataTableColumn } from 'block-ui/data-table';
type Row = { id: string; count: number };
const columns: DataTableColumn<Row>[] = [{ key: 'count', title: '条数', field: 'count', sortable: true }];
<DataTable rows={[{ id: 'a', count: 0 }]} getKey={row => row.id} columns={columns} selectionMode="multiple" selectedKeys={[]} onSelectionChange={() => {}} ref={createRef<HTMLTableElement>()} />;
// @ts-expect-error 业务对象没有 key 时必须提供稳定身份
<DataTable rows={[{ id: 'a', count: 0 }]} columns={columns} />;
// @ts-expect-error 字段必须属于业务行
<DataTable rows={[{ key: 'a', count: 0 }]} columns={[{ key: 'x', title: '值', field: 'missing' }]} />;
// @ts-expect-error 受控选择需要宿主回调
<DataTable rows={[{ key: 'a' }]} columns={[{ key: 'key', title: '键', field: 'key' }]} selectedKeys={[]} />;
