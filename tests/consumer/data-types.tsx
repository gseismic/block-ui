import { createRef } from 'react';
import { List } from 'block-ui/list';
import { DescriptionList } from 'block-ui/description-list';
import { Table, type TableColumn } from 'block-ui/table';

const rows=[{key:'report',count:0,title:'报告'}];
<List items={rows} renderItem={row=>row.count.toFixed()} ref={createRef<HTMLUListElement>()} />;
<List items={[{id:'report'}]} getKey={row=>row.id} as="ol" start={3} ref={createRef<HTMLOListElement>()} />;
<DescriptionList items={[{key:'count',label:'条数',value:0}]} columns={{base:1,md:2}} ref={createRef<HTMLDListElement>()} />;
const columns:TableColumn<typeof rows[number]>[]=[{key:'count',title:'条数',field:'count',renderCell:row=>row.count.toFixed()}];
<Table rows={rows} columns={columns} border="all" ref={createRef<HTMLTableElement>()} scrollRef={createRef<HTMLDivElement>()} />;
<Table rows={[{id:'report',count:0}]} getKey={row=>row.id} columns={[{key:'count',title:'条数',field:'count'}]} />;
// @ts-expect-error 没有业务key时必须明确getKey
<List items={[{id:'report'}]} />;
// @ts-expect-error ul不接受序号属性
<List items={rows} start={3} />;
// @ts-expect-error renderer保留实际业务字段推断
<List items={rows} renderItem={row=>row.missing} />;
// @ts-expect-error 表格也不能回退到索引key
<Table rows={[{id:'report',count:0}]} columns={[{key:'count',title:'条数',field:'count'}]} />;
// @ts-expect-error field必须是当前记录的字段
<Table rows={rows} columns={[{key:'unknown',title:'未知',field:'missing'}]} />;
// @ts-expect-error 复杂值不属于DescriptionList的默认React内容
<DescriptionList items={[{key:'object',label:'对象',value:{amount:0}}]} />;
