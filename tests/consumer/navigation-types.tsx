import { createRef } from 'react';
import { Breadcrumb, type BreadcrumbItem, type BreadcrumbProps } from 'block-ui/breadcrumb';
import { Tabs, type TabsItem, type TabsProps } from 'block-ui/tabs';
import { Pagination, type PaginationProps } from 'block-ui/pagination';

const items: readonly TabsItem[] = [{key:'',label:'首页'},{key:'b',label:'明细'}];
const path: readonly BreadcrumbItem[] = [{key:'home',label:'首页',href:'/'}];
const renderPanel = (key: string) => <p>{key}</p>;
<Breadcrumb items={path} ref={createRef<HTMLElement>()} onNavigate={(key,event)=>{const text: string=key;event.preventDefault();void text;}} />;
<Tabs label="导航" items={items} renderPanel={renderPanel} ref={createRef<HTMLDivElement>()} defaultValue={null} />;
<Tabs label="导航" items={items} renderPanel={renderPanel} value="b" readOnly />;
<Tabs label="导航" items={items} renderPanel={renderPanel} value="b" disabled />;
<Pagination page={1} pageSize={10} total={100} onPageChange={page=>{const result:number=page;void result;}} pageSizeOptions={[10,20]} onPageSizeChange={()=>{}} ref={createRef<HTMLElement>()} />;
<Pagination page={1} pageSize={10} total={0} disabled />;
const a: BreadcrumbProps={items:path,style:{'--bu-breadcrumb-gap':'12px'}};
const b: TabsProps={label:'导航',items,renderPanel,value:null,onValueChange:()=>{},style:{'--bu-tabs-accent':'purple'}};
const c: PaginationProps={page:1,pageSize:10,total:100,disabled:true,pageSizeOptions:[10],style:{'--bu-pagination-gap':'4px'}};
void [a,b,c];
// @ts-expect-error 路径 key 使用字符串
<Breadcrumb items={[{key:1,label:'首页'}]} />;
// @ts-expect-error Tabs 必须有分组名称
<Tabs items={items} renderPanel={renderPanel} />;
// @ts-expect-error 受控交互需要回调或只读/禁用
<Tabs label="导航" items={items} renderPanel={renderPanel} value="b" />;
// @ts-expect-error 不允许双来源
<Tabs label="导航" items={items} renderPanel={renderPanel} value="b" defaultValue="a" onValueChange={()=>{}} />;
// @ts-expect-error 渲染回调使用业务字符串 key
<Tabs label="导航" items={items} renderPanel={(key:number)=><p>{key}</p>} />;
// @ts-expect-error 根不是 SVG
<Tabs label="导航" items={items} renderPanel={renderPanel} ref={createRef<SVGSVGElement>()} />;
// @ts-expect-error 不允许不明激活方式
<Tabs label="导航" items={items} renderPanel={renderPanel} activationMode="hover" />;
// @ts-expect-error 分页必须有回调或禁用
<Pagination page={1} pageSize={10} total={100} />;
// @ts-expect-error 页大小选择需要自己的意图回调
<Pagination page={1} pageSize={10} total={100} onPageChange={()=>{}} pageSizeOptions={[10,20]} />;
// @ts-expect-error 没有选择能力时不接受大小回调
<Pagination page={1} pageSize={10} total={100} onPageChange={()=>{}} onPageSizeChange={()=>{}} />;
// @ts-expect-error 页码不是字符串
<Pagination page="1" pageSize={10} total={100} disabled />;
// @ts-expect-error 原生根不是输入框
<Breadcrumb items={path} value="home" />;
