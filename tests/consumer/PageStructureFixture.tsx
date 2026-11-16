import { useState } from 'react';
import { NavList } from 'block-ui/nav-list';
import { Accordion } from 'block-ui/accordion';
import { PageHeader } from 'block-ui/page-header';
import { Button } from 'block-ui/button';

export function PageStructureFixture() {
  const [navKeys,setNavKeys]=useState<string[]>(['reports']), [accordionKeys,setAccordionKeys]=useState<string[]>(['a']);
  const [accept,setAccept]=useState(true), [refresh,setRefresh]=useState(0), [route,setRoute]=useState('');
  return <section aria-label="页面结构消费" style={{maxWidth:650}}>
    <NavList label="结构导航" items={[{key:'reports',label:'报告',href:'#structure-reports',children:[{key:'month',label:'结构月报',href:'#structure-month'}]},{key:'settings',label:'设置',href:'#settings'}]}
      currentKey="month" expandedKeys={navKeys} onExpandedChange={setNavKeys} onNavigate={(key,event)=>{if(key==='settings')event.preventDefault();setRoute(key);}}
      onKeyDown={event=>{if(event.key==='F2')setNavKeys([]);}} />
    <Accordion aria-label="结构折叠" items={[{key:'a',title:'结构摘要'},{key:'b',title:'结构明细'}]} expandedKeys={accordionKeys}
      onExpandedChange={keys=>{if(accept)setAccordionKeys(keys);}} mountPolicy="unmount"
      onKeyDown={event=>{if(event.key==='F2')setAccordionKeys([]);}}
      renderContent={key=><><input aria-label={'结构草稿-'+key} defaultValue="" />{key==='a'&&<Accordion aria-label="内层折叠" items={[{key:'inner',title:'内层摘要'}]} defaultExpandedKeys={['inner']} renderContent={()=><input aria-label="内层草稿" defaultValue="" />} />}</>} />
    <Button onClick={()=>setAccept(value=>!value)}>切换折叠接受</Button>
    <PageHeader title="结构页面" headingLevel={2} subtitle="当前页说明" breadcrumbs={[{key:'home',label:'结构首页',href:'#structure-home'},{key:'current',label:'结构页面'}]}
      onNavigate={(key,event)=>{event.preventDefault();setRoute(key);}} status={refresh}
      actions={<Button onClick={()=>setRefresh(value=>value+1)}>结构刷新</Button>} />
    <output data-testid="structure-route">{route}</output><output data-testid="structure-refresh">{refresh}</output>
  </section>;
}
