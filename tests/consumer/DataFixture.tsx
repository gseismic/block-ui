import { useEffect, useRef, useState } from 'react';
import { List } from 'block-ui/list';
import { DescriptionList } from 'block-ui/description-list';
import { Table } from 'block-ui/table';

export function DataFixture(){
  const list=useRef<HTMLUListElement>(null),details=useRef<HTMLDListElement>(null),table=useRef<HTMLTableElement>(null),scroll=useRef<HTMLDivElement>(null),[refs,setRefs]=useState(false);
  useEffect(()=>{setRefs(list.current?.tagName==='UL'&&details.current?.tagName==='DL'&&table.current?.tagName==='TABLE'&&scroll.current?.tagName==='DIV');},[]);
  return <section aria-label="数据展示消费"><List ref={list} items={[{key:'report',label:'报告'}]} /><DescriptionList ref={details} items={[{key:'zero',label:'消费零值',value:0}]} /><Table ref={table} scrollRef={scroll} rows={[{key:'report',count:0}]} columns={[{key:'count',title:'条数',field:'count'}]} caption="消费明细" /><p data-testid="data-ref-status">{refs?'数据引用就绪':'等待引用'}</p></section>;
}
