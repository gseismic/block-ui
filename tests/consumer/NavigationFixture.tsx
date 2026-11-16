import { useRef, useState, type CSSProperties } from 'react';
import { Breadcrumb } from 'block-ui/breadcrumb';
import { Tabs, type TabsItem } from 'block-ui/tabs';
import { Pagination } from 'block-ui/pagination';
import { Button } from 'block-ui/button';

const initialItems: TabsItem[] = [{key:'a',label:'概览'},{key:'disabled',label:'禁用分区',disabled:true},{key:'b',label:'明细'},{key:'c',label:'备注'}];
export function NavigationFixture() {
  const breadcrumb = useRef<HTMLElement>(null), tabs = useRef<HTMLDivElement>(null), pagination = useRef<HTMLElement>(null);
  const [result,setResult] = useState(''), [value,setValue] = useState<string | null>('a'), [accept,setAccept] = useState(false);
  const [items,setItems] = useState(initialItems), [tabEvents,setTabEvents] = useState<string[]>([]);
  const [page,setPage] = useState(4), [size,setSize] = useState(10), [total,setTotal] = useState(123), [pageEvents,setPageEvents] = useState<number[]>([]);
  const [sizeEvents,setSizeEvents] = useState<number[]>([]), [submits,setSubmits] = useState(0);
  const path = ['首页','团队空间','研究中心','年度报告','季度报告'].map((label,index)=>({key:String(index),label,href:'#navigation-destination',target:index===2?'_blank':undefined}));
  return <>
    <section aria-label="Breadcrumb消费" style={{maxWidth:600}}>
      <Breadcrumb ref={breadcrumb} label="完整路径" items={path} onNavigate={(key,event)=>{if(key==='1')event.preventDefault();setResult(key);}} />
      <Breadcrumb label="折叠路径" items={path} collapseAfter={3} />
      <Breadcrumb label="文本路径" items={[{key:'',label:'无链接上级'},{key:'end',label:'终点',href:'#ignored'}]} />
      <Breadcrumb label="单项路径" items={[{key:'only',label:'只有当前页',href:'#ignored'}]} />
      <div style={{width:150}}><Breadcrumb label="窄路径" items={[{key:'start',label:'很长的上级路径'.repeat(5),href:'#navigation-destination'},{key:'end',label:'特别长的当前标题'.repeat(8)}]} /></div>
      <div data-bu-theme="dark" dir="rtl"><Breadcrumb label="深色反向路径" items={path} /></div>
      <Button onClick={()=>setResult(breadcrumb.current?.tagName??'')}>读取路径引用</Button>
      <output data-testid="breadcrumb-result">{result}</output><p id="navigation-destination">导航目标</p>
    </section>
    <section aria-label="Tabs消费" style={{maxWidth:650}}>
      <Tabs ref={tabs} label="手动分区" items={initialItems} renderPanel={key=><p>{key}的内容</p>} />
      <Tabs label="自动分区" activationMode="automatic" items={initialItems} onValueChange={key=>setTabEvents(events=>[...events,key])} renderPanel={key=><p>{key}自动内容</p>} />
      <Tabs label="受控分区" value={value} items={items} onValueChange={key=>{setTabEvents(events=>[...events,key]);if(accept)setValue(key);}}
        onKeyDown={event=>{
          if(event.key==='F2')setValue(value==='a'?'b':'a');
          if(event.key==='Delete'){const key=(event.target as HTMLElement).dataset.buTabKey;setItems(current=>current.filter(item=>item.key!==key));}
        }} renderPanel={key=><input aria-label={'受控草稿-'+key} defaultValue="原稿" />} />
      <Button onClick={()=>setAccept(current=>!current)}>切换受控接受</Button>
      <Button onClick={()=>setValue(null)}>清空分区</Button>
      <Button onClick={()=>setItems(current=>[...current].reverse())}>反转分区顺序</Button>
      <Button onClick={()=>setItems(current=>current.map(item=>({...item,disabled:true})))}>禁用全部动态项</Button>
      <Button onClick={()=>{setItems(initialItems);setValue('a');setTabEvents([]);}}>恢复动态分区</Button>
      <Tabs label="只读分区" items={initialItems} value="a" readOnly renderPanel={key=><p>{key}只读</p>} />
      <Tabs label="全禁用分区" items={initialItems} value="a" disabled renderPanel={key=><p>{key}禁用</p>} />
      <Tabs label="空分区" items={[]} renderPanel={key=><p>{key}</p>} />
      <Tabs label="保留分区" items={initialItems.slice(0,3)} renderPanel={key=><input aria-label={'保留输入-'+key} defaultValue="" />} />
      <Tabs label="卸载分区" items={initialItems.slice(0,3)} mountPolicy="unmount" renderPanel={key=><input aria-label={'卸载输入-'+key} defaultValue="" />} />
      <div dir="rtl"><Tabs label="反向分区" items={initialItems} renderPanel={key=><p>{key}反向</p>} /></div>
      <Tabs label="纵向分区" orientation="vertical" items={initialItems} renderPanel={key=><p>{key}纵向</p>} />
      <div data-bu-theme="dark"><Tabs label="主题分区" items={initialItems} variant="pill" renderPanel={key=><p>{key}深色</p>} /></div>
      <div style={{'--bu-tabs-accent':'red'} as CSSProperties}><Tabs label="隔离分区" items={initialItems} renderPanel={key=><p>{key}</p>} /></div>
      <Tabs label="局部分区" items={initialItems} style={{'--bu-tabs-accent':'purple'}} partStyles={{panel:{padding:24}}} renderPanel={key=><p>{key}</p>} />
      <Tabs label="外层嵌套" items={[{key:'outer',label:'外层'}]} renderPanel={()=><Tabs label="内层嵌套" items={initialItems} renderPanel={key=><p>{key}内层</p>} />} />
      <input aria-label="外部焦点" /><Button onClick={()=>setResult(tabs.current?.tagName??'')}>读取分区引用</Button>
      <output data-testid="tabs-events">{JSON.stringify(tabEvents)}</output><output data-testid="tabs-ref">{result}</output>
    </section>
    <section aria-label="Pagination消费" style={{maxWidth:650}}>
      <form onSubmit={event=>{event.preventDefault();setSubmits(current=>current+1);}}>
        <Pagination ref={pagination} label="结果分页" page={page} pageSize={size} total={total} pageSizeOptions={[10,20,50]}
          onPageChange={next=>{setPageEvents(events=>[...events,next]);setPage(next);}}
          onPageSizeChange={next=>{setSizeEvents(events=>[...events,next]);setSize(next);}} />
      </form>
      <Button onClick={()=>setTotal(3)}>减少结果</Button><Button onClick={()=>{setTotal(123);setPage(4);setSize(10);setPageEvents([]);setSizeEvents([]);}}>恢复分页</Button>
      <Pagination label="拒绝翻页" page={2} pageSize={10} total={50} onPageChange={next=>setPageEvents(events=>[...events,next])} />
      <Pagination label="空分页" page={1} pageSize={10} total={0} onPageChange={next=>setPageEvents(events=>[...events,next])} />
      <Pagination label="静态分页" page={1} pageSize={10} total={50} disabled pageSizeOptions={[10,20]} />
      <Pagination label="超大分页" page={Number.MAX_SAFE_INTEGER} pageSize={1} total={Number.MAX_SAFE_INTEGER} onPageChange={next=>setPageEvents(events=>[...events,next])} />
      <Pagination label="不匹配大小" page={1} pageSize={15} total={31} pageSizeOptions={[10,20]} onPageChange={()=>{}} onPageSizeChange={next=>setSizeEvents(events=>[...events,next])} />
      <div style={{width:140}}><Pagination label="窄分页" page={5} pageSize={10} total={500} onPageChange={()=>{}} /></div>
      <div data-bu-theme="dark" dir="rtl"><Pagination label="深色分页" page={1} pageSize={10} total={20} onPageChange={()=>{}} labels={{previous:'Previous',next:'Next',page:number=>'Page '+number}} /></div>
      <Button onClick={()=>setResult(pagination.current?.tagName??'')}>读取分页引用</Button>
      <output data-testid="pagination-events">{JSON.stringify(pageEvents)}</output><output data-testid="size-events">{JSON.stringify(sizeEvents)}</output>
      <output data-testid="pagination-submits">{submits}</output><output data-testid="pagination-ref">{result}</output>
    </section>
  </>;
}
