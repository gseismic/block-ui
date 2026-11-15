import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';

const script=fileURLToPath(new URL('../../scripts/serve-fixture.mjs',import.meta.url));

function launch(t,args){
  const child=spawn(process.execPath,[script,...args],{stdio:['ignore','pipe','pipe']});
  let stdout='',stderr='';
  child.stderr.on('data',chunk=>{stderr+=chunk;});
  const exited=new Promise((resolve,reject)=>{
    child.once('error',reject);
    child.once('close',(code,signal)=>resolve({code,signal}));
  });
  const ready=new Promise((resolve,reject)=>{
    child.stdout.on('data',chunk=>{
      stdout+=chunk;
      const match=stdout.match(/示例入口：(http:\/\/127\.0\.0\.1:\d+)/);
      if(match)resolve(match[1]);
    });
    child.once('error',reject);
    child.once('close',()=>reject(new Error(`服务未就绪：${stderr}`)));
  });
  // 严格模式和非法参数测试预期启动失败，只检查退出结果。
  ready.catch(()=>{});
  t.after(async()=>{
    if(child.exitCode===null&&child.signalCode===null)child.kill('SIGTERM');
    await exited;
  });
  return {child,ready,exited,output:()=>({stdout,stderr})};
}

async function occupiedPort(t){
  const server=createServer((request,response)=>response.end('原服务保持运行'));
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve())));
  return server.address().port;
}

test('服务输出真实地址，正常响应并可通过 SIGTERM 关闭',{timeout:10000},async t=>{
  const process=launch(t,['--port=0']);
  const address=await process.ready;
  assert.notEqual(new URL(address).port,'0');
  assert.equal((await fetch(`${address}/favicon.ico`)).status,204);
  assert.equal((await fetch(`${address}/missing`)).status,404);
  assert.ok(process.output().stdout.includes(`${address}/button`));
  assert.ok(process.output().stdout.includes(`${address}/input`));
  assert.ok(process.output().stdout.includes(`消费验证（自动化测试页）：${address}/fixture`));
  process.child.kill('SIGTERM');
  assert.deepEqual(await process.exited,{code:0,signal:null});
});

test('演示模式在端口占用时自动回退且不影响原服务',{timeout:10000},async t=>{
  const port=await occupiedPort(t);
  const process=launch(t,[`--port=${port}`,'--fallback-port']);
  const address=await process.ready;
  assert.notEqual(new URL(address).port,String(port));
  assert.match(process.output().stderr,/已被占用.*选择空闲端口/);
  assert.equal((await fetch(`${address}/favicon.ico`)).status,204);
  assert.equal(await (await fetch(`http://127.0.0.1:${port}`)).text(),'原服务保持运行');
});

test('严格模式端口冲突时可读报错并非零退出',{timeout:10000},async t=>{
  const port=await occupiedPort(t);
  const process=launch(t,[`--port=${port}`]);
  assert.deepEqual(await process.exited,{code:1,signal:null});
  assert.match(process.output().stderr,/已被占用/);
  assert.doesNotMatch(process.output().stderr,/Unhandled|throw er/);
  assert.equal(process.output().stdout,'');
});

test('非法端口在监听前被拒绝',{timeout:10000},async t=>{
  for(const port of ['-1','65536','NaN','4173.5']){
    const process=launch(t,[`--port=${port}`]);
    assert.deepEqual(await process.exited,{code:1,signal:null});
    assert.match(process.output().stderr,/端口无效/);
    assert.equal(process.output().stdout,'');
  }
});
