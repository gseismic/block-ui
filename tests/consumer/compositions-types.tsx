import { createRef } from 'react';
import { FilterBar } from 'block-ui/filter-bar';
import { DataListPanel } from 'block-ui/data-list-panel';
import { DetailPanel } from 'block-ui/detail-panel';
import { EditFormPanel } from 'block-ui/edit-form-panel';
import type { DataTableColumn } from 'block-ui/data-table';

type Row = { id: number; count: number };
const rows: Row[] = [{ id: 1, count: 0 }];
const columns: DataTableColumn<Row>[] = [{ key: 'count', title: '条数', field: 'count', sortable: true }];
const paging = { page: 1, pageSize: 10, total: 1, onPageChange: (_page: number) => {} };
<DataListPanel title="报告" rows={rows} columns={columns} getKey={row => String(row.id)} {...paging}
  selectedKeys={[]} onSelectionChange={keys => keys.map(key => key.toUpperCase())} sort={[]} onSortChange={sort => sort.map(item => item.direction)}
  tableProps={{ ref: createRef<HTMLTableElement>(), getRowProps: row => ({ 'aria-label': String(row.count) }) }} ref={createRef<HTMLElement>()} />;
<DataListPanel title="只读" rows={rows} columns={columns} getKey={row => String(row.id)} page={1} pageSize={10} total={1} selectedKeys={[]} sort={[]} disabled />;
// @ts-expect-error 业务行没有字符串 key 时必须提供 getKey
<DataListPanel title="报告" rows={rows} columns={columns} {...paging} />;
// @ts-expect-error 列字段必须属于业务行
<DataListPanel title="报告" rows={rows} getKey={row => String(row.id)} columns={[{ key: 'x', title: '错误', field: 'missing' }]} {...paging} />;
// @ts-expect-error 受控选择需要回调或 disabled
<DataListPanel title="报告" rows={[{ key: 'a' }]} columns={[]} {...paging} selectedKeys={[]} />;
// @ts-expect-error 受控排序需要回调或 disabled
<DataListPanel title="报告" rows={[{ key: 'a' }]} columns={[]} {...paging} sort={[]} />;
// @ts-expect-error 分页需要宿主意图回调或 disabled
<DataListPanel title="报告" rows={[]} columns={[]} page={1} pageSize={10} total={0} />;
// @ts-expect-error 空结果动作不能只提供标签而没有处理函数
<DataListPanel title="报告" rows={[]} columns={[]} {...paging} emptyAction={{ key: 'clear', label: '清空' }} />;
// @ts-expect-error 不混合受控与默认排序
<DataListPanel title="报告" rows={[]} columns={[]} {...paging} sort={[]} defaultSort={[]} onSortChange={() => {}} />;
<FilterBar query="" onQueryChange={() => {}} onSearch={() => {}} ref={createRef<HTMLElement>()} />;
// @ts-expect-error 查询值需要显式变更回调
<FilterBar query="" onSearch={() => {}} />;
// @ts-expect-error 搜索配置不能覆盖受控业务值
<FilterBar query="" onQueryChange={() => {}} onSearch={() => {}} searchProps={{ value: 'other' }} />;
<DetailPanel title="详情" sections={[{ key: 'a', title: '基本', items: [{ key: 'zero', label: '数量', value: 0 }] }]} renderSection={section => section.items[0]?.value} />;
<EditFormPanel title="编辑" formRef={createRef<HTMLFormElement>()} summaryRef={createRef<HTMLDivElement>()}
  formProps={{ onSubmit: event => event.preventDefault(), method: 'post' }} submitButtonProps={{ name: 'intent', value: 'save' }}
  onValuesSubmit={(values, event) => { values.get('name'); event.currentTarget.checkValidity(); }}><input name="name" /></EditFormPanel>;
// @ts-expect-error 提交按钮不能被替换成 reset
<EditFormPanel title="编辑" submitButtonProps={{ type: 'reset' }}><input /></EditFormPanel>;
