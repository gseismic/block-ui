import { renderToString } from 'react-dom/server';
import { Breadcrumb, type BreadcrumbProps } from 'block-ui/breadcrumb';
import { Tabs, type TabsProps } from 'block-ui/tabs';
import { Pagination, type PaginationProps } from 'block-ui/pagination';

const items=[{key:'a',label:'概览'},{key:'b',label:'明细'}];
const tabs={label:'报告',items,renderPanel:(key:string)=><input defaultValue={key} />};
const page={page:1,pageSize:10,total:100,onPageChange:()=>{}};
let rejected=0;
for(const invalid of [
  {items:[{key:'a',label:''}]},{items:[items[0],items[0]]},{items:[],collapseAfter:2},{items:[],collapseAfter:Infinity},{items:[],label:''},{items:[],size:'huge'},
]){
  let threw=false;try{renderToString(<Breadcrumb {...invalid as unknown as BreadcrumbProps} />);}catch{threw=true;}
  if(!threw)throw new Error('Breadcrumb 未拒绝非法输入：'+JSON.stringify(invalid));rejected++;
}
for(const invalid of [
  {label:''},{items:[items[0],items[0]]},{items:[{key:2,label:'数字'}]},
  {value:'a'},{value:'a',defaultValue:'b',onValueChange:()=>{}},{defaultValue:2},{renderPanel:null},
  {activationMode:'hover'},{mountPolicy:'unknown'},{orientation:'diagonal'},{variant:'other'},
]){
  let threw=false;try{renderToString(<Tabs {...{...tabs,...invalid} as unknown as TabsProps} />);}catch{threw=true;}
  if(!threw)throw new Error('Tabs 未拒绝非法输入：'+JSON.stringify(invalid));rejected++;
}
for(const invalid of [
  {page:0},{page:NaN},{page:Number.MAX_SAFE_INTEGER+1},{pageSize:0},{pageSize:1.5},{total:-1},{total:Infinity},
  {onPageChange:null},{siblingCount:6},{siblingCount:-1},{pageSizeOptions:[10,10],onPageSizeChange:()=>{}},
  {pageSizeOptions:[]},{pageSizeOptions:[10]},{variant:'other'},{labels:{page:'页码'}},
]){
  let threw=false;try{renderToString(<Pagination {...{...page,...invalid} as unknown as PaginationProps} />);}catch{threw=true;}
  if(!threw)throw new Error('Pagination 未拒绝非法输入：'+JSON.stringify(invalid));rejected++;
}
const breadcrumb=renderToString(<Breadcrumb items={[{key:'a',label:'上级',href:'#parent'},{key:'b',label:'当前',href:'#ignored'}]} />);
if(!breadcrumb.includes('<nav')||!breadcrumb.includes('<ol')||!breadcrumb.includes('aria-current="page"')||breadcrumb.includes('href="#ignored"'))throw new Error('Breadcrumb SSR当前页语义错误');
const tabMarkup=renderToString(<><Tabs {...tabs} /><Tabs {...tabs} /><Tabs {...tabs} items={[{key:'',label:'空键'},{key:'a b',label:'空格'},{key:'a-b',label:'短横线'},{key:'\ud800',label:'代理字符'}]} /></>);
const ids=[...tabMarkup.matchAll(/ id="([^"]+)"/g)].map(match=>match[1]);
if(new Set(ids).size!==ids.length)throw new Error('Tabs SSR ID重复');
for(const match of tabMarkup.matchAll(/ aria-(?:controls|labelledby)="([^"]+)"/g))if(!ids.includes(match[1]!))throw new Error('Tabs SSR关联缺失');
const emptySelection=renderToString(<Tabs {...tabs} defaultValue={null} />);
if(emptySelection.includes('aria-selected="true"'))throw new Error('Tabs空值被隐式选中');
const unmount=renderToString(<Tabs {...tabs} mountPolicy="unmount" />);
if((unmount.match(/<input/g)||[]).length!==1||(unmount.match(/role="tabpanel"/g)||[]).length!==2)throw new Error('Tabs按需内容或面板外壳错误');
const huge=renderToString(<Pagination page={Number.MAX_SAFE_INTEGER} pageSize={1} total={Number.MAX_SAFE_INTEGER} onPageChange={()=>{}} />);
if(huge.length>12000||!huge.includes('9007199254740991'))throw new Error('Pagination未保持有限窗口');
const ranged=renderToString(<Pagination {...page} page={Number.MAX_SAFE_INTEGER} pageSize={Number.MAX_SAFE_INTEGER} total={Number.MAX_SAFE_INTEGER} />);
if(!ranged.includes('超出范围')||ranged.includes('aria-current'))throw new Error('Pagination越界冒充合法当前页');
const emptyPage=renderToString(<Pagination {...page} total={0} />);
if(!emptyPage.includes('暂无结果')||emptyPage.includes('aria-current'))throw new Error('Pagination空结果语义错误');
console.log('导航SSR：'+rejected+'项非法接口拒绝及7项语义检查通过。');
