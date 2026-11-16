import { createRef } from 'react';
import { NavList, type NavListItem } from 'block-ui/nav-list';
import { Accordion } from 'block-ui/accordion';
import { PageHeader } from 'block-ui/page-header';

const items: readonly NavListItem[]=[{key:'home',label:'首页',href:'/'}];
<NavList items={items} ref={createRef<HTMLElement>()} currentKey={null} expandedKeys={[]} readOnly onNavigate={(key,event)=>{const value:string=key;event.preventDefault();void value;}} />;
<Accordion items={[{key:'a',title:'摘要'}]} renderContent={key=><p>{key}</p>} ref={createRef<HTMLDivElement>()} expandedKeys={['a']} readOnly />;
<PageHeader title="标题" ref={createRef<HTMLElement>()} headingLevel={2} status={0} actions={<button>操作</button>} style={{'--bu-page-header-gap':'8px'}} />;
// @ts-expect-error 受控展开需要回调或只读
<NavList items={items} expandedKeys={[]} />;
// @ts-expect-error 不能双状态来源
<Accordion items={[]} renderContent={()=>null} expandedKeys={[]} defaultExpandedKeys={[]} onExpandedChange={()=>{}} />;
// @ts-expect-error 数字key不是公开模型
<Accordion items={[{key:1,title:'摘要'}]} renderContent={()=>null} />;
// @ts-expect-error 标题层级必须有效
<PageHeader title="标题" headingLevel={7} />;
// @ts-expect-error 组件必须有标题
<PageHeader actions={<button>操作</button>} />;
// @ts-expect-error 路径链接必须有href
<NavList items={[{key:'a',label:'摘要'}]} />;
