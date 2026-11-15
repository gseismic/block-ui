import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const directory=new URL('../.artifacts/site/',import.meta.url);
const allowed=new Map([['/','index.html'],['/index.html','index.html'],['/client.js','client.js'],['/client.css','client.css']]);
for(const name of ['button','input']){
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
server.listen(4173,'127.0.0.1',()=>console.log('消费验证：http://127.0.0.1:4173'));
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>server.close(()=>process.exit(0)));
