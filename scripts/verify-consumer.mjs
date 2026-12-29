import { access, copyFile, cp, mkdir, mkdtemp, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { inspectSource } from './architecture.mjs';

const root = fileURLToPath(new URL('../',import.meta.url));
const artifacts = path.join(root,'.artifacts'), site = path.join(artifacts,'site');
const offlineDirectory = path.join(root,'examples/html');
await mkdir(site,{recursive:true});
await mkdir(offlineDirectory,{recursive:true});
function run(command,args,cwd=root) {
  const result=spawnSync(command,args,{cwd,stdio:'inherit'});
  if(result.status!==0) throw new Error(`${command} ${args.join(' ')} 失败，退出码 ${result.status}`);
}
run('pnpm',['--dir','packages/core','pack','--pack-destination',artifacts]);
const pkg=JSON.parse(await readFile(path.join(root,'packages/core/package.json'),'utf8'));
const dev=JSON.parse(await readFile(path.join(root,'package.json'),'utf8')).devDependencies;
const archive=path.join(artifacts,`${pkg.name}-${pkg.version}.tgz`);
const consumer=await mkdtemp(path.join(tmpdir(),'block-ui-consumer-'));
await writeFile(path.join(consumer,'package.json'),JSON.stringify({name:'isolated-block-ui-consumer',private:true,type:'module',
  dependencies:{'block-ui':`file:${archive}`,react:dev.react,'react-dom':dev['react-dom']},
  devDependencies:{'@types/react':dev['@types/react'],'@types/react-dom':dev['@types/react-dom']},
},null,2));
run('pnpm',['install','--offline'],consumer);
for(const file of await readdir(path.join(root,'tests/consumer'))) await copyFile(path.join(root,'tests/consumer',file),path.join(consumer,file));
const examples = (await readdir(path.join(root,'examples/basic'))).filter(file=>file.endsWith('.tsx'));
await cp(path.join(root,'examples/basic/shared'),path.join(consumer,'shared'),{recursive:true});
for(const file of examples) await copyFile(path.join(root,'examples/basic',file),path.join(consumer,file));
await writeFile(path.join(consumer,'assets.d.ts'),'declare module "*.css"; declare module "*.webp" { const src: string; export default src; }\n');
await writeFile(path.join(consumer,'tsconfig.json'),JSON.stringify({compilerOptions:{target:'ES2022',module:'NodeNext',moduleResolution:'NodeNext',jsx:'react-jsx',strict:true,noEmit:true,skipLibCheck:true,exactOptionalPropertyTypes:true},include:['*.ts','*.tsx']},null,2));
run('pnpm',['exec','tsc','-p',path.join(consumer,'tsconfig.json')]);
const installed=path.join(consumer,'node_modules/block-ui');
for(const target of Object.values(pkg.exports).flatMap(value=>typeof value==='string'?[value]:Object.values(value))) await access(path.resolve(installed,target));
const dependencies=JSON.parse(await readFile(path.join(installed,'package.json'),'utf8'));
if(dependencies.version!==pkg.version)throw new Error(`真实消费包版本不一致：${dependencies.version} / ${pkg.version}`);
if(Object.keys(dependencies.dependencies??{}).length)throw new Error('核心引入了第三方运行时依赖');
const common={bundle:true,loader:{'.webp':'dataurl'},format:'esm',target:'es2022',absWorkingDir:consumer,define:{'process.env.NODE_ENV':'"production"'},logLevel:'warning'};
const ssr=path.join(consumer,'server.mjs');
await build({...common,entryPoints:['server.tsx'],outfile:ssr,platform:'node',packages:'external'});
const {markup}=await import(pathToFileURL(ssr).href);
if(!markup.includes('bu-button'))throw new Error('SSR 未生成 Button');
await build({...common,entryPoints:['client.tsx'],outfile:path.join(site,'client.js'),minify:true});
await writeFile(path.join(site,'fixture.html'),`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>组件消费验证</title><link rel="stylesheet" href="/client.css"><body><div id="root">${markup}</div><script type="module" src="/client.js"></script></body></html>`);
for(const example of examples){
 const name=example.replace(/^\d+-/,'').replace(/\.tsx$/,'');
 await build({...common,entryPoints:[example],outfile:path.join(site,`${name}-demo.js`),minify:true});
 await writeFile(path.join(site,`${name}.html`),`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name} 示例</title><link rel="stylesheet" href="/${name}-demo.css"><body><div id="root"></div><script type="module" src="/${name}-demo.js"></script></body></html>`);
 // 独立 HTML 内嵌 IIFE/CSS，file:// 下无需跨文件模块请求或网络资源。
 const standalone=await build({...common,entryPoints:[example],format:'iife',outfile:path.join(consumer,`${name}-standalone.js`),write:false,minify:true});
 const js=standalone.outputFiles.find(file=>file.path.endsWith('.js')).text.replace(/<\/script/gi,'<\\/script');
 const css=standalone.outputFiles.find(file=>file.path.endsWith('.css'))?.text.replace(/<\/style/gi,'<\\/style')??'';
 await writeFile(path.join(offlineDirectory,`${name}.html`),`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name} 独立示例</title><style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`);
}
function exampleIndex(offline=false){
 const featured=['house-comparison','data-table-views','numeric-views','gallery-views'];
 const highlights=[];
 const links=examples.map(example=>{
  const name=example.replace(/^\d+-/,'').replace(/\.tsx$/,'');
  const information={
   'date-picker':['日期草稿与键盘日历','输入或选择日期，确认标准日期并提交原生表单。'],
   'date-range-picker':['未完成范围与明确确认','逐端选择日期，只有完整合法范围才确认。'],
   'app-shell':['应用布局与导航折叠','组织页面区域，切换导航并跳转到主内容。'],
   'bottom-nav':['底部链接与当前页面','在移动导航间切换，并保持当前页面识别。'],
   'action-sheet':['移动操作与取消回焦','选择报告操作，由宿主确认关闭或保留面板。'],
   'workspace-workflow':['三端报告工作台','切换应用导航，阅读、编辑报告并使用移动操作。'],
   'filter-bar':['搜索与生效条件','搜索报告，移除条件，并由宿主确认筛选结果。'],
   'data-list-panel':['列表区域与结果恢复','排序、跨页选择和翻页，并恢复空页或载入失败。'],
   'detail-panel':['分区详情与特殊内容','阅读对象字段，明确处理空节、载入和复杂内容。'],
   'edit-form-panel':['编辑与原生保存','提交原生字段，定位错误，并等待明确保存结果。'],
   'report-workflow':['本地报告管理流程','筛选和选择报告，打开详情，编辑并确认保存。'],
   'toast-region':["宿主通知队列与暂停计时","查看操作结果、关闭通知，并在阅读时暂停倒计时。"],
   'file-upload':["选择附件与宿主上传状态","选择符合约束的附件，并查看宿主提供的上传结果。"],
   'drawer':["侧栏详情与底部面板","保持原页面上下文，编辑侧栏草稿或阅读底部面板。"],
   'confirm-dialog':["明确确认与宿主结果","核对破坏性操作，并等待宿主明确结果。"],
   'combobox':["搜索选择与确认业务值","搜索报告并提交确认后的业务 key。"],
   'multi-select':["搜索多选与移除标签","选择多个报告，并独立移除已选项。"],
   'menu':["更多操作与菜单键盘","从更多操作中选择动作或导航。"],
   'data-table':["三端报告列表与跨页选择","筛选、排序、选择报告并查看完整详情。"],
   'data-table-views':['报告的表格、卡片与列表视图','使用同一份报告数据切换视图，保留当前筛选。'],
   'numeric-views':['看房量的表格与三种图表','切换折线图、柱状图、饼图和表格，保留选中的月份。'],
   'gallery-views':['房源相册、瀑布流与图文列表','浏览同一组图文，可预览大图并保留收藏。'],
   'house-comparison':['在聊天中比较五套房源','勾选房源、调权重，提交给模拟 Agent 分析取舍。'],
   'llm-report-selection':['从 LLM 结果选择报告','切换表格和卡片，选择一份报告并向宿主提交报告 ID。'],
   'popover':["展开筛选与非模态说明","定位筛选面板，保留主题并明确关闭。"],
   'dialog':["模态编辑与关闭确认","编辑报告，体验模态焦点及受控关闭。"],
   'tooltip':["操作说明与键盘阅读","通过焦点或悬停阅读非交互说明。"],
   button:['按钮与局部外观','点击按钮刷新报告，查看操作反馈和局部外观。'],
   'button-keycaps':['机械键帽按钮','比较六种键帽，体验按下回弹并操作示例报告。'],
   input:['输入与原生表单','填写报告名称与邮箱，体验输入、校验和提交。'],
   card:['卡片与内容分区','阅读分组内容，比较卡片外观、部位样式和主题。'],
   'search-field':['搜索与表单组合','输入并搜索报告，体验清空、状态与表单嵌入。'],
   'icon-button':['图标按钮与原生操作','切换收藏，比较图形按钮的形状、尺寸、状态与主题。'],
   'button-group':['按钮组与动作集合','组织报告操作，体验布局、单项忙碌和原生表单。'],
   link:['链接与原生导航','阅读报告、接管导航，体验新窗口、下载和局部样式。'],
   icon:['图形与可访问名称','使用宿主图形，比较尺寸描边、名称、按钮组合和主题。'],
   text:['正文与文本显示','阅读富文本，比较文字层次、换行、摘要截行和主题。'],
   heading:['标题语义与视觉层次','选择原生标题层级，比较独立字号、长标题和主题。'],
   stack:['分组布局与响应式排列','组织内容和筛选行，体验断点、换行、语义及嵌套。'],
   grid:['网格列数与自动布局','按列数或最小项宽组织报告，体验响应式及嵌套。'],
   divider:['分隔线与内容分组','阅读分段报告，比较带字、垂直、装饰和主题。'],
   image:['图片与失败恢复','查看报告插图，比较比例裁切、错误占位及原生加载。'],
   avatar:['头像与姓名缩写','展示成员照片和姓名缩写，体验失败恢复、装饰和主题。'],
   badge:['状态徽章与完整计数','标记报告状态，体验未读清零、完整计数和主题。'],
   tag:['标签选择与移除','管理筛选条件，体验受控选择、独立删除和主题。'],
   textarea:['多行输入与自动高度','编辑报告说明，体验原生表单、受控草稿和自动高度。'],
   checkbox:['复选与原生半选','选择报告订阅，体验原生表单、受控设置和部分选择。'],
   'radio-group':['单选分组与动态选项','选择报告格式，体验原生分组、受控清空和选项变化。'],
   switch:['二态设置与保存确认','切换报告偏好，体验原生表单、保存确认和状态主题。'],
   select:['原生选择与报告筛选','选择报告格式，体验空值筛选、动态选项与原生列表框。'],
   'password-input':['密码输入与显隐核对','输入演示口令，体验原生表单、显隐控制与选区保留。'],
   'date-input':['无时区日期与原生校验','选择报告日期，体验范围约束、闰日与原生表单。'],
   'number-input':['精确数值与编辑草稿','确认数量草稿，体验精确步长、大整数与金额显示。'],
   'time-input':['一天内时间与原生约束','设置发送时刻，体验秒级精度和跨午夜窗口。'],
   'form-field':['字段标签、说明与纠错','填写报告字段，体验说明关联、错误和分组。'],
   spinner:['忙碌状态与加载确认','区分独立状态和父级统一播报。'],
   skeleton:['确定性占位与内容载入','保留正文和成员布局，由父级说明加载状态。'],
   progress:['明确进度与未知总量','展示原始进度，区分零值、未知和完成。'],
   alert:['持续提示与明确播报','按任务显示提示，由宿主处理关闭和紧急通知。'],
   'empty-state':['空结果与下一步行动','区分首次无数据和筛选无结果。'],
   'error-state':['加载失败与宿主重试','展示可理解错误，等待宿主明确确认。'],
   list:['内容列表与稳定草稿','打开报告、重排草稿并保留有序步骤。'],
   'description-list':['对象详情与业务值','阅读零值、补齐来源并解释业务结果。'],
   table:['明细表格与行内草稿','阅读表头、编辑稳定行并横向查看宽内容。'],
   'number-text':['完整数值与阅读摘要','保留精确数值，切换摘要和地区格式。'],
   'price-text':['币种与精确金额','阅读币种精度，确认缺失报价。'],
   'trend-indicator':['方向与市场颜色','阅读涨跌及未知变化，切换市场颜色。'],
   statistic:['指标与明确数据状态','补齐指标，由宿主确认加载。'],
   'nav-list':['普通导航与分组展开','沿业务路径导航，独立控制子列表展开。'],
   accordion:['折叠阅读与分组草稿','按段阅读报告，比较展开模式和草稿挂载。'],
   'page-header':['页面标题与上下文操作','组织页面标题、路径、状态和主要操作。'],
   breadcrumb:['路径导航与层级展开','返回报告上级，体验宿主接管与完整长路径。'],
   tabs:['面板切换与键盘阅读','切换报告分区，体验焦点导航和草稿挂载策略。'],
   pagination:['分页意图与结果边界','翻阅报告结果，体验每页条数和越界恢复。'],
   form:['原生表单与明确提交','提交报告设置，体验错误定位、确认和附件。'],
  }[name];
  if(!information)throw new Error(`示例缺少目录说明：${name}`);
  const [label,description]=information;
  const href=offline?`./${name}.html`:`/${name}`;
  const link=`<li><a href="${href}">${label}</a><p>${description}</p></li>`;
  const index=featured.indexOf(name);
  if(index<0)return link;
  highlights[index]=link;
  return '';
 }).join('');
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>block-ui 使用例子</title>
 <style>
 body{margin:0;background:#f5f7f6;color:#182d29;font:1rem/1.5 system-ui,sans-serif}
 main{max-width:65rem;margin:3rem auto;padding:0 1rem}
 h1{font-size:clamp(1.6rem,5vw,2rem);margin:0}
 h2{font-size:1.125rem;margin:2rem 0 .75rem}
 ul{list-style:none;padding:0;display:grid;gap:.75rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr))}
 li{position:relative;padding:1rem 1.25rem;background:white;border:1px solid #dce4e0;border-radius:12px}
 li:has(a:focus-visible),li:hover{border-color:#21766a;box-shadow:0 3px 12px #0c403d0d}
 a{color:#165d50;font-weight:650;text-decoration:none}
 a:after{content:"";position:absolute;inset:0}
 p{font-size:.875rem;color:#50605c;margin:.5rem 0 0}
 .featured{grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))}
 .featured li:first-child{background:#175f54}
 .featured li:first-child :is(a,p){color:white}
 </style></head>
 <body><main><h1>block-ui 使用例子</h1><nav aria-label="使用例子">
 <h2>聊天应用与多视图</h2><ul class="featured">${highlights.join('')}</ul>
 <h2>组件与交互</h2><ul>${links}</ul></nav>
 ${offline?'<p>每个例子均可离线打开。运行 pnpm examples:build 可以重新生成。</p>':''}
 </main></body></html>`;
}
await writeFile(path.join(site,'index.html'),exampleIndex());
await writeFile(path.join(offlineDirectory,'index.html'),exampleIndex(true));
const graph=await inspectSource(path.join(root,'packages/core/src'));
const results=[];
const dataTableViews=new Set(graph.components.filter(component=>/^C059(?:-|$)/.test(component.id)).map(component=>component.name));
function componentClosure(name, seen=new Set()) {
  if(seen.has(name))return seen;
  seen.add(name);
  for(const dependency of graph.components.find(component=>component.name===name)?.dependencies??[])componentClosure(dependency,seen);
  return seen;
}
for(const component of graph.components){
  const code=`export { ${component.name} } from '${component.entry}';\nimport '${component.css}';`;
  const result=await build({...common,stdin:{contents:code,resolveDir:consumer,loader:'tsx'},outdir:path.join(consumer,'measure'),write:false,minify:true,metafile:true,external:['react','react/*','react-dom','react-dom/*']});
  const entries=result.outputFiles.map(file=>({kind:path.extname(file.path),minifiedBytes:file.contents.length,gzipBytes:gzipSync(file.contents,{level:9}).length}));
  const gzipBytes=entries.reduce((sum,file)=>sum+file.gzipBytes,0);
  if(gzipBytes>component.budgetGzipBytes)throw new Error(`${component.name} 超预算：${gzipBytes}`);
  const inputs=Object.keys(result.metafile.inputs);
  if(inputs.some(input=>/node_modules\/(react|react-dom)\//.test(input)))throw new Error('React 未外置');
  if(inputs.some(input=>input.includes('/src/')||input.includes('markdown')||input.includes('component.meta')))throw new Error('闭包混入源码或声明运行时');
  const closure=componentClosure(component.name);
  for(const other of graph.components.filter(other=>other.name!==component.name&&
    (!closure.has(other.name)||(dataTableViews.has(component.name)&&dataTableViews.has(other.name))))){
    const otherDir=path.relative(path.join(root,'packages/core/src'),other.directory).split(path.sep).join('/');
    if(inputs.some(input=>input.includes(`/dist/${otherDir}/`)))throw new Error(`${component.name} 混入 ${other.name}`);
  }
  results.push({name:component.name,gzipBytes,budget:component.budgetGzipBytes,files:entries,inputs});
}
const protocol=await build({...common,stdin:{contents:"export { parseDataTableData } from 'block-ui/data-table/protocol';",resolveDir:consumer},
  outfile:path.join(consumer,'measure','data-table-protocol.js'),write:false,minify:true,metafile:true,external:['react','react/*','react-dom','react-dom/*']});
const protocolInputs=Object.keys(protocol.metafile.inputs);
if(protocol.outputFiles.length!==1||Object.values(protocol.metafile.outputs).some(output=>output.imports.length)||
  protocolInputs.some(input=>input.includes('/dist/')&&!input.includes('/dist/internal/utils/'))){
  throw new Error('DataTable 协议产物混入组件、CSS 或 React');
}
results.push({scenario:'DataTable protocol',files:sizes(protocol.outputFiles),gzipBytes:gzipSync(protocol.outputFiles[0].contents,{level:9}).length,inputs:protocolInputs});
const combined=await build({...common,stdin:{contents:graph.components.map(component=>`export { ${component.name} } from '${component.entry}'; import '${component.css}';`).join('\n'),resolveDir:consumer,loader:'tsx'},outdir:path.join(consumer,'combined'),write:false,minify:true,metafile:true,external:['react','react/*','react-dom','react-dom/*']});
const combinedInputs=Object.keys(combined.metafile.inputs);
if(combinedInputs.filter(input=>input.endsWith('/internal/utils/class-names.js')).length!==1)throw new Error('组合消费未共享唯一的 classNames 模块');
if(combinedInputs.filter(input=>input.endsWith('/actions/button/Button.js')).length!==1)throw new Error('组合消费未共享唯一的 Button 实现');
for(const component of graph.components){
 const directory=path.relative(path.join(root,'packages/core/src'),component.directory).split(path.sep).join('/');
 if(combinedInputs.filter(input=>input.endsWith(`/dist/${directory}/style.css`)).length!==1)throw new Error(`${component.name} 样式引用不唯一`);
}
results.push({combined:graph.components.map(component=>component.name),gzipBytes:combined.outputFiles.reduce((sum,file)=>sum+gzipSync(file.contents,{level:9}).length,0),inputs:combinedInputs});
// 首个跨层组合与 Input 并用，单独确认共享实现和样式。
const searchPair=await build({...common,stdin:{contents:`export {SearchField} from 'block-ui/search-field'; export {Input} from 'block-ui/input'; import 'block-ui/search-field/style.css'; import 'block-ui/input/style.css';`,loader:'tsx',resolveDir:consumer},outdir:path.join(consumer,'search-pair'),write:false,minify:true,metafile:true,external:['react','react/*','react-dom','react-dom/*']});
const pairInputs=Object.keys(searchPair.metafile.inputs);
for(const suffix of ['/forms/input/Input.js','/forms/input/style.css','/actions/button/Button.js','/actions/button/style.css','/internal/utils/class-names.js']){
 if(pairInputs.filter(input=>input.endsWith(suffix)).length!==1)throw new Error(`SearchField+Input 未唯一复用 ${suffix}`);
}
function sizes(outputFiles){
 return outputFiles.map(file=>({kind:path.extname(file.path),minifiedBytes:file.contents.length,gzipBytes:gzipSync(file.contents,{level:9}).length}));
}
results.push({scenario:'SearchField+Input',files:sizes(searchPair.outputFiles),gzipBytes:searchPair.outputFiles.reduce((sum,file)=>sum+gzipSync(file.contents,{level:9}).length,0),inputs:pairInputs});
const passwordPair=await build({...common,stdin:{contents:`export {PasswordInput} from 'block-ui/password-input'; export {Input} from 'block-ui/input'; export {IconButton} from 'block-ui/icon-button'; import 'block-ui/password-input/style.css'; import 'block-ui/input/style.css'; import 'block-ui/icon-button/style.css';`,loader:'tsx',resolveDir:consumer},outdir:path.join(consumer,'password-pair'),write:false,minify:true,metafile:true,external:['react','react/*','react-dom','react-dom/*']});
const passwordInputs=Object.keys(passwordPair.metafile.inputs);
for(const suffix of ['/forms/input/Input.js','/forms/input/style.css','/actions/icon-button/IconButton.js','/actions/icon-button/style.css','/actions/button/Button.js','/actions/button/style.css','/internal/utils/class-names.js']){
 if(passwordInputs.filter(input=>input.endsWith(suffix)).length!==1)throw new Error(`PasswordInput+Input+IconButton 未唯一复用 ${suffix}`);
}
results.push({scenario:'PasswordInput+Input+IconButton',files:sizes(passwordPair.outputFiles),gzipBytes:passwordPair.outputFiles.reduce((sum,file)=>sum+gzipSync(file.contents,{level:9}).length,0),inputs:passwordInputs});
const numberPair=await build({...common,stdin:{contents:`export {NumberInput} from 'block-ui/number-input'; export {Input} from 'block-ui/input'; export {Button} from 'block-ui/button'; import 'block-ui/number-input/style.css'; import 'block-ui/input/style.css'; import 'block-ui/button/style.css';`,loader:'tsx',resolveDir:consumer},outdir:path.join(consumer,'number-pair'),write:false,minify:true,metafile:true,external:['react','react/*','react-dom','react-dom/*']});
const numberInputs=Object.keys(numberPair.metafile.inputs);
for(const suffix of ['/forms/input/Input.js','/forms/input/style.css','/actions/button/Button.js','/actions/button/style.css','/internal/utils/decimal.js','/internal/utils/class-names.js']){
 if(numberInputs.filter(input=>input.endsWith(suffix)).length!==1)throw new Error(`NumberInput+Input+Button未唯一复用${suffix}`);
}
results.push({scenario:'NumberInput+Input+Button',files:sizes(numberPair.outputFiles),gzipBytes:numberPair.outputFiles.reduce((sum,file)=>sum+gzipSync(file.contents,{level:9}).length,0),inputs:numberInputs});
// 实际组合单独消费，验证基础实现和CSS不会重复，也不依赖全库入口。
for(const [name, dependency, suffix] of [['Breadcrumb','Link','actions/link'],['Pagination','Button','actions/button'],['PriceText','NumberText','data/number-text'],['Statistic','NumberText','data/number-text'],['Statistic','TrendIndicator','data/trend-indicator']]){
 const component=graph.components.find(item=>item.name===name), base=graph.components.find(item=>item.name===dependency);
 const pair=await build({...common,stdin:{contents:`export {${name}} from '${component.entry}'; export {${dependency}} from '${base.entry}'; import '${component.css}'; import '${base.css}';`,loader:'tsx',resolveDir:consumer},outdir:path.join(consumer,`${name}-pair`),write:false,minify:true,metafile:true,external:['react','react/*','react-dom','react-dom/*']});
 const inputs=Object.keys(pair.metafile.inputs);
 for(const ending of [`/${suffix}/${dependency}.js`,`/${suffix}/style.css`])if(inputs.filter(input=>input.endsWith(ending)).length!==1)throw new Error(`${name}+${dependency} 未唯一复用 ${ending}`);
 results.push({scenario:`${name}+${dependency}`,files:sizes(pair.outputFiles),gzipBytes:pair.outputFiles.reduce((sum,file)=>sum+gzipSync(file.contents,{level:9}).length,0),inputs});
}
// 实际应用的 React 基线与库增量另列，不能替代上面的完整闭包门槛。
const samples={
 DatePicker:'<DatePicker label="日期" locale="zh-CN" defaultValue="2026-11-17" referenceDate="2026-11-17" />',
 DateRangePicker:'<DateRangePicker label="报告范围" locale="zh-CN" referenceDate="2026-11-17" />',
 AppShell:'<AppShell title="工作台" navigation={<a href="#reports">报告</a>}>内容</AppShell>',
 BottomNav:'<BottomNav currentKey="reports" items={[{key:"reports",label:"报告",href:"#reports"}]} />',
 ActionSheet:'<ActionSheet title="报告操作" actions={[{key:"archive",label:"归档"}]} />',
 FilterBar:'<FilterBar query="" onQueryChange={()=>{}} onSearch={()=>{}} />',
 DataListPanel:'<DataListPanel title="报告" rows={[{key:"a",title:"月报"}]} columns={[{key:"title",title:"标题",field:"title"}]} page={1} pageSize={10} total={1} onPageChange={()=>{}} />',
 DetailPanel:'<DetailPanel title="详情" sections={[{key:"basic",title:"概况",items:[{key:"name",label:"名称",value:"报告"}]}]} />',
 EditFormPanel:'<EditFormPanel title="编辑" onValuesSubmit={()=>{}}><input name="title" defaultValue="报告" /></EditFormPanel>',
 ToastRegion:"<ToastRegion items={[]} onDismiss={()=>{}} />",
 FileUpload:"<FileUpload files={[]} onFilesSelect={()=>{}} />",
 Drawer:"<Drawer title=\"报告详情\">内容</Drawer>",
 ConfirmDialog:"<ConfirmDialog title=\"归档报告\" message=\"请确认\" confirmLabel=\"归档\" onConfirm={()=>{}} />",
 Combobox:"<Combobox label=\"报告\" items={[{key:\"a\",label:\"报告\"}]} />",
 MultiSelect:"<MultiSelect label=\"报告\" items={[{key:\"a\",label:\"报告\"}]} />",
 Menu:"<Menu label=\"更多\" items={[{key:\"a\",label:\"打开\"}]} onAction={()=>{}} />",
 DataTable:"<DataTable rows={[{key:\"a\",title:\"报告\"}]} columns={[{key:\"title\",title:\"报告\",field:\"title\",sortable:true}]} />",
 DataTableList:'<DataTableList rows={[{key:"a",count:0}]} columns={[{key:"count",title:"条数",field:"count"}]} />',
 DataTableChart:'<DataTableChart kind="bar" labelField="key" valueField="count" rows={[{key:"a",count:8}]} columns={[{key:"count",title:"条数",field:"count"}]} />',
 DataTableGallery:'<DataTableGallery layout="album" imageField="src" titleField="name" rows={[{key:"a",src:"a.jpg",name:"一居室"}]} columns={[{key:"name",title:"户型",field:"name"}]} />',
 DataTableCards:'<DataTableCards rows={[{key:"a",count:0}]} columns={[{key:"count",title:"条数",field:"count"}]} />',
 Popover:"<Popover trigger={props=><button {...props}>筛选</button>} label=\"筛选\">内容</Popover>",
 Dialog:"<Dialog title=\"编辑报告\">内容</Dialog>",
 Tooltip:"<Tooltip text=\"查看报告\">{props=><button {...props}>报告</button>}</Tooltip>",
 Button:'<Button>操作</Button>', Input:'<Input aria-label="输入" />', Card:'<Card title="摘要">内容</Card>',
 SearchField:'<SearchField aria-label="搜索" onSearch={()=>{}} />',
 IconButton:'<IconButton aria-label="操作" icon={<svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 2v12M2 8h12" stroke="currentColor" /></svg>} />',
 ButtonGroup:'<ButtonGroup label="报告操作" actions={[{key:"save",label:"保存"},{key:"copy",label:"复制"}]} />',
 Link:'<Link href="#report">报告摘要</Link>',
 Icon:'<Icon label="报告"><svg viewBox="0 0 16 16"><path d="M4 2h8v12H4z" /></svg></Icon>',
 Text:'<Text as="p">报告正文<strong>重点</strong></Text>',
 Heading:'<Heading level={2}>报告章节</Heading>',
 Stack:'<Stack gap={8}><span>报告</span><span>摘要</span></Stack>',
 Grid:'<Grid columns={2}><span>收入</span><span>支出</span></Grid>',
 Divider:'<Divider label="报告分段" />',
 Image:'<Image src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E" alt="报告插图" width={160} height={80} />',
 Avatar:'<Avatar name="Ada Lovelace" />',
 Badge:'<Badge count={123} />',
 Tag:'<Tag removable onRemove={()=>{}}>已选条件</Tag>',
 Textarea:'<Textarea aria-label="说明" defaultValue="报告说明" autosize />',
 Checkbox:'<Checkbox label="订阅报告" defaultChecked />',
 RadioGroup:'<RadioGroup label="报告格式" items={[{key:"csv",label:"CSV"}]} defaultValue="csv" />',
 Switch:'<Switch label="报告通知" defaultChecked showStateText />',
 Select:'<Select aria-label="报告格式" items={[{key:"csv",label:"CSV"}]} defaultValue="csv" />',
 PasswordInput:'<PasswordInput aria-label="演示口令" autoComplete="current-password" />',
 DateInput:'<DateInput aria-label="报告日期" defaultValue="2026-11-16" />',
 NumberInput:'<NumberInput aria-label="数量" defaultValue="3.25" showSteppers />',
 TimeInput:'<TimeInput aria-label="时刻" defaultValue="09:30" />',
 FormField:'<FormField label="名称" controlId="sample-field">{props => <input {...props} />}</FormField>',
 Spinner:'<Spinner label="正在加载" />',
 Skeleton:'<Skeleton lines={3} />',
 Progress:'<Progress label="导出进度" value={25} />',
 Alert:'<Alert severity="info">报告已就绪</Alert>',
 EmptyState:'<EmptyState title="尚无报告" />',
 ErrorState:'<ErrorState title="读取失败" message="请稍后重试" />',
 NumberText:'<NumberText value="9007199254740993.005" locale="en-US" />',
 PriceText:'<PriceText amount="1.005" currency="USD" locale="en-US" />',
 TrendIndicator:'<TrendIndicator direction="up" ratio={0.1} />',
 Statistic:'<Statistic label="报告条数" value={0} locale="zh-CN" />',
 List:'<List items={[{key:"report",label:"报告"}]} />',
 DescriptionList:'<DescriptionList items={[{key:"count",label:"条数",value:0}]} />',
 Table:'<Table rows={[{key:"report",count:0}]} columns={[{key:"count",title:"条数",field:"count"}]} caption="报告明细" />',
 NavList:'<NavList label="报告导航" items={[{key:"home",label:"首页",href:"#home"}]} />',
 Accordion:'<Accordion items={[{key:"a",title:"摘要"}]} renderContent={key=><p>{key}</p>} />',
 PageHeader:'<PageHeader title="报告" />',
 Breadcrumb:'<Breadcrumb items={[{key:"home",label:"首页",href:"#home"},{key:"report",label:"报告"}]} />',
 Tabs:'<Tabs label="报告分区" items={[{key:"overview",label:"概览"}]} renderPanel={key=><p>{key}</p>} />',
 Pagination:'<Pagination page={1} pageSize={20} total={99} onPageChange={()=>{}} />',
 Form:'<Form onValuesSubmit={()=>{}}><input name="title" /></Form>',
};
function sample(component){
 const element=samples[component.name];
 if(!element)throw new Error(`缺少实际应用消费样例 ${component.name}`);
 return element;
}
const allImports=graph.components.map(component=>`import {${component.name}} from '${component.entry}'; import '${component.css}';`).join('\n');
for(const [name,imports,element] of [
  ['baseline','',`<button>操作</button>`],
  ...graph.components.map(component=>[component.name,`import {${component.name}} from '${component.entry}'; import '${component.css}';`,sample(component)]),
  ['SearchField+Input',`import {SearchField} from 'block-ui/search-field'; import {Input} from 'block-ui/input'; import 'block-ui/search-field/style.css'; import 'block-ui/input/style.css';`,`<>${samples.SearchField}${samples.Input}</>`],
  ['all',allImports,`<>${graph.components.map(sample).join('')}</>`],
]){
 const result=await build({...common,stdin:{contents:`import React from 'react';import {createRoot} from 'react-dom/client';${imports}createRoot(document.getElementById('root')).render(${element});`,loader:'tsx',resolveDir:consumer},outdir:path.join(consumer,'app-measure'),write:false,minify:true});
 results.push({application:name,files:sizes(result.outputFiles),gzipBytes:result.outputFiles.reduce((n,file)=>n+gzipSync(file.contents,{level:9}).length,0)});
}
const baseline=results.find(result=>result.application==='baseline').gzipBytes;
for(const result of results.filter(result=>result.application))result.incrementGzipBytes=result.gzipBytes-baseline;
await writeFile(path.join(artifacts,'consumer-result.json'),JSON.stringify({version:pkg.version,consumer,archive,archiveBytes:(await stat(archive)).size,versions:dev,results},null,2));
console.log(JSON.stringify({consumer,components:results.filter(row=>row.name).map(({name,gzipBytes,budget})=>({name,gzipBytes,budget}))},null,2));
