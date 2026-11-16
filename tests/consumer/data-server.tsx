import { renderToString } from 'react-dom/server';
import { List, type ListProps } from 'block-ui/list';
import { DescriptionList } from 'block-ui/description-list';
import { Table } from 'block-ui/table';

const invalid=[
  ()=><List items={[{key:'same'},{key:'same'}]} />,
  ()=><List {...{items:[{id:'missing'}]} as unknown as ListProps<{id:string}>} />,
  ()=><DescriptionList items={[{key:'a',label:' ',value:0}]} />,
  ()=><Table rows={[{key:'a'}]} columns={[]} />,
  ()=><Table rows={[{key:'a'}]} columns={[{key:'same',title:'甲'},{key:'same',title:'乙'}]} />,
  ()=><Table rows={[{key:'a',value:{amount:0}}]} columns={[{key:'value',title:'值',field:'value'}]} />,
];
for(const [index,render] of invalid.entries()){let threw=false;try{renderToString(render());}catch{threw=true;}if(!threw)throw new Error('数据组件未拒绝非法模型：'+index);}
const details=renderToString(<DescriptionList items={[{key:'zero',label:'零值',value:0},{key:'none',label:'缺失',value:null}]} />);
if(!details.includes('>0</dd>')||!details.includes('>—</dd>'))throw new Error('定义列表丢失零值/缺失边界');
const markup=renderToString(<Table rows={[{key:'a',count:0,missing:null}]} caption="明细" columns={[{key:'row',title:'条数',field:'count',rowHeader:true},{key:'missing',title:'缺失',field:'missing'},{key:'blank',title:'操作'},{key:'override',title:'明确留空',field:'missing',renderCell:()=>null}]} />);
if(!markup.includes('<caption')||!markup.includes('scope="col"')||!markup.includes('scope="row"')||!markup.includes('>0</th>')||(markup.match(/>—<\/td>/g)||[]).length!==1||markup.includes('role="grid"'))throw new Error('表格原生语义、零值或renderer优先级错误');
console.log('数据展示SSR：六项非法模型及语义、零/空值、renderer边界通过。');
