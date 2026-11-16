import { renderToString } from 'react-dom/server';
import { NavList, type NavListProps } from 'block-ui/nav-list';
import { Accordion, type AccordionProps } from 'block-ui/accordion';
import { PageHeader, type PageHeaderProps } from 'block-ui/page-header';

const tree={key:'root',label:'上级',href:'#root',children:[] as unknown[]};tree.children.push(tree);
const item={key:'a',label:'上级',href:'#root'}, section={key:'a',title:'摘要'};
const invalid=[
  ()=><NavList {...{items:[tree]} as unknown as NavListProps} />,
  ()=><NavList items={[item,item]} />,
  ()=><NavList {...{items:[],expandedKeys:[],defaultExpandedKeys:[],readOnly:true} as unknown as NavListProps} />,
  ()=><Accordion items={[section]} renderContent={()=>null} defaultExpandedKeys={['a','b']} />,
  ()=><Accordion {...{items:[section],renderContent:()=>null,headingLevel:7} as unknown as AccordionProps} />,
  ()=><Accordion items={[section,section]} renderContent={()=>null} />,
  ()=><PageHeader title=" " />,
  ()=><PageHeader {...{title:'页面',headingLevel:7} as unknown as PageHeaderProps} />,
];
for(const [index,render] of invalid.entries()){
  let threw=false;try{renderToString(render());}catch{threw=true;}if(!threw)throw new Error('页面结构未拒绝非法接口：'+index);
}
const markup=renderToString(<><NavList label="导航" items={[{...item,children:[{key:'b',label:'明细',href:'#detail'}]}]} currentKey="b" />
  <Accordion items={[section]} defaultExpandedKeys={['a']} renderContent={()=><input defaultValue="草稿" />} />
  <PageHeader title="页面" status={0} actions={0} /></>);
const ids=[...markup.matchAll(/ id="([^"]+)"/g)].map(match=>match[1]);
if(new Set(ids).size!==ids.length)throw new Error('页面结构SSR ID重复');
for(const match of markup.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g))if(!ids.includes(match[1]!))throw new Error('页面结构SSR关联缺失');
if(!markup.includes('aria-current="page"')||!markup.includes('aria-expanded="true"')||!markup.includes('bu-page-header__status">0')||!markup.includes('bu-page-header__actions">0'))throw new Error('页面结构SSR状态或零值丢失');
console.log('页面结构SSR：8项非法接口及稳定ID/关联/状态基本检查通过。');
