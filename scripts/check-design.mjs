import { readFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { filesIn } from './files.mjs';
import { inspectSource, validateGraph } from './architecture.mjs';

const root=fileURLToPath(new URL('../',import.meta.url)), errors=[];
const main=await readFile(path.join(root,'docs/design/component-system-20261115-detailed-design.md'),'utf8');
const rows=[];
for(const line of main.split('\n')){
  const match=line.match(/^\| (C\d+) (\w+) \/ L(\d)·[GDM]·W\d \|/);
  if(!match)continue;
  const cells=line.split(/(?<!\\)\|/).slice(1,-1);
  const text=cells.at(-1)?.match(/依赖：([^；。]+)/)?.[1];
  if(!text)errors.push(`缺少依赖声明 ${match[2]}`);
  rows.push({id:match[2],catalogId:match[1],owner:match[2],component:true,layer:Number(match[3]),dependencies:text?.startsWith('无')?[]:text?.split('、').map(value=>value.trim())??[]});
}
const mappings=[...main.matchAll(/^\| (C\d+) (\w+) \|/gm)];
if(rows.length!==92||new Set(rows.map(row=>row.catalogId)).size!==92||mappings.length!==92)errors.push('92 项目录或 API 映射数量异常');
for(const row of rows)if(mappings.filter(match=>match[1]===row.catalogId&&match[2]===row.id).length!==1)errors.push(`API 映射不唯一 ${row.id}`);
const edges=rows.flatMap(row=>row.dependencies.map(dependency=>[row.id,dependency]));
errors.push(...validateGraph(rows,edges));
const implemented=await inspectSource(path.join(root,'packages/core/src'));
for(const component of implemented.components){
  const dataTableView=component.id.match(/^C059-([a-z0-9]+(?:-[a-z0-9]+)*)$/);
  if(dataTableView){
    const entry=`block-ui/data-table/${dataTableView[1]}`;
    const siblingNames=implemented.components.filter(item=>/^C059(?:-|$)/.test(item.id)).map(item=>item.name);
    if(component.layer!==rows.find(row=>row.catalogId==='C059')?.layer||component.domain!=='data'||
      component.entry!==entry||component.css!==`${entry}/style.css`||component.dependencies.some(name=>siblingNames.includes(name))){
      errors.push(`DataTable 视图入口或依赖无效 ${component.name}`);
    }
    continue;
  }
  const declared=rows.find(row=>row.catalogId===component.id);
  if(!declared||declared.id!==component.name||declared.layer!==component.layer||JSON.stringify([...declared.dependencies].sort())!==JSON.stringify([...component.dependencies].sort()))errors.push(`实现元数据与设计不一致 ${component.name}`);
}
let jsonExamples=0;
for(const file of [...(await filesIn(path.join(root,'docs'))).filter(file=>file.endsWith('.md')),path.join(root,'README.md')]){
  const source=await readFile(file,'utf8'); let fence=0, columns=null;
  for(const line of source.split('\n')){
    const mark=line.match(/^(`{3,})/);
    if(mark){if(!fence)fence=mark[1].length;else if(mark[1].length>=fence)fence=0;continue;}
    if(fence)continue;
    if(line.startsWith('|')){const n=line.split(/(?<!\\)\|/).length;if(columns!==null&&columns!==n)errors.push(`表格列异常 ${file}`);columns=n;}else columns=null;
  }
  if(fence)errors.push(`围栏未闭合 ${file}`);
  if(/[\t ]+$/m.test(source))errors.push(`行尾空白 ${file}`);
  for(const match of source.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)){
    if(/^(https?:|#)/.test(match[1]))continue;
    try{await access(path.resolve(path.dirname(file),match[1].split('#')[0]));}catch{errors.push(`无效文档链接 ${file}: ${match[1]}`);}
  }
  for(const match of source.matchAll(/^```plugin-[\w-]+\n([\s\S]*?)^```\s*$/gm)){
    try{JSON.parse(match[1]);jsonExamples++;}catch{errors.push(`非法作者 JSON ${file}`);}
  }
}
if(errors.length)throw new Error(errors.join('\n'));
console.log(`设计检查通过：${rows.length} 项目录、${mappings.length} 项 API 映射、${edges.length} 条边、${jsonExamples} 个 JSON，${implemented.components.length} 个实现元数据一致。`);
