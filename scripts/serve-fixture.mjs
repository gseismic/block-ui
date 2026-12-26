import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const requestedPort=process.argv.find(argument=>argument.startsWith('--port='))?.slice(7)??'4173';
if(!/^\d+$/.test(requestedPort)||Number(requestedPort)>65535){
  console.error('端口无效：请使用 --port=0 到 --port=65535，0 表示自动选择空闲端口。');
  process.exit(1);
}
const port=Number(requestedPort),host='127.0.0.1';
let allowPortFallback=process.argv.includes('--fallback-port');
const directory=new URL('../.artifacts/site/',import.meta.url);
const allowed=new Map([['/','index.html'],['/index.html','index.html'],['/fixture','fixture.html'],['/client.js','client.js'],['/client.css','client.css']]);
for(const name of ['button','button-keycaps','input','card','search-field','icon-button','button-group','link','icon','text','heading','stack','grid','divider','image','avatar','badge','tag','textarea','checkbox','radio-group','switch','select','password-input','date-input','number-input','time-input','form-field','form','breadcrumb','tabs','pagination','nav-list','accordion','page-header','spinner','skeleton','progress','alert','empty-state','error-state','list','description-list','table','number-text','price-text','trend-indicator','statistic','popover','dialog','tooltip','data-table','data-table-views','numeric-views','gallery-views','house-comparison','llm-report-selection','combobox','multi-select','menu','drawer','confirm-dialog','file-upload','toast-region','filter-bar','data-list-panel','detail-panel','edit-form-panel','report-workflow','app-shell','bottom-nav','action-sheet','workspace-workflow','date-picker','date-range-picker']){
  allowed.set(`/${name}`,`${name}.html`);
  allowed.set(`/${name}-demo.js`,`${name}-demo.js`);
  allowed.set(`/${name}-demo.css`,`${name}-demo.css`);
}
const server=createServer(async(req,res)=>{
  if(req.url==='/favicon.ico'){res.writeHead(204);res.end();return;}
  const file=allowed.get(new URL(req.url,'http://127.0.0.1').pathname);
  if(!file){res.writeHead(404);res.end();return;}
  try {const body=await readFile(fileURLToPath(new URL(file,directory)));res.setHeader('Content-Type',file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':'text/html; charset=utf-8');res.end(body);}
  catch {res.writeHead(500);res.end('请先运行 pnpm verify:consumer');}
});
server.on('error',error=>{
  if(error.code==='EADDRINUSE'&&allowPortFallback){
    allowPortFallback=false;
    console.warn(`端口 ${host}:${port} 已被占用，正在选择空闲端口。`);
    server.listen(0,host);
    return;
  }
  console.error(error.code==='EADDRINUSE'
    ? `端口 ${host}:${port} 已被占用。请使用 --port=其他端口，或运行 pnpm demo 自动选择空闲端口。`
    : `示例服务启动失败：${error.message}`);
  process.exitCode=1;
});
server.on('listening',()=>{
  const address=`http://${host}:${server.address().port}`;
  console.log(`房源比较应用：${address}/house-comparison\n数据集合：${address}/data-table-views\n数值分析：${address}/numeric-views\n图文集合：${address}/gallery-views`);
  console.log(`选择器示例：${address}/select\n密码示例：${address}/password-input\n日期示例：${address}/date-input`);
  console.log(`示例入口：${address}\n按钮示例：${address}/button\n表单示例：${address}/input\n卡片示例：${address}/card\n搜索示例：${address}/search-field\n图标按钮示例：${address}/icon-button\n按钮组示例：${address}/button-group\n链接示例：${address}/link\n图形示例：${address}/icon\n文字示例：${address}/text\n标题示例：${address}/heading\n布局示例：${address}/stack\n网格示例：${address}/grid\n分隔示例：${address}/divider\n图片示例：${address}/image\n头像示例：${address}/avatar\n徽章示例：${address}/badge\n标签示例：${address}/tag\n多行输入示例：${address}/textarea\n复选示例：${address}/checkbox\n单选示例：${address}/radio-group\n开关示例：${address}/switch\n消费验证（自动化测试页）：${address}/fixture`);
});
server.listen(port,host);
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>server.close(()=>process.exit(0)));
