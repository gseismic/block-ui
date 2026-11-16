/**
 * 用途：FileUpload 的独立任务例子；界面待用户确认。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/file-upload.html；或 pnpm demo 访问 /file-upload。
 * 前置：项目已声明的 Node/pnpm/React 与支持原生 top layer 的现代浏览器，无额外服务。
 * 预期：可操作的任务例子，自适应 PC/移动/PAD，宽屏左代码右 UI，窄屏上下排列。
 */
import { useState, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { FileUpload } from 'block-ui/file-upload';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';
import 'block-ui/button/style.css';
import 'block-ui/input/style.css';
import 'block-ui/file-upload/style.css';
import 'block-ui/theme.css';
import type {UploadFile} from 'block-ui/file-upload';
const pageStyles = `
body { margin: 0; background: #f8fafc; }
.example-page { box-sizing: border-box; max-width: 1120px; margin: auto; padding: 40px 24px 64px; font: 16px/1.5 system-ui, sans-serif; }
.example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; text-underline-offset: 4px; }
.example-header { margin: 24px 0 32px; } .example-header h1 { margin: 8px 0; font-size: 32px; line-height: 1.25; }
.example-kicker { color: #475569; font-size: 12px; } .example-description { margin: 8px 0 24px; color: #475569; font-size: 14px; }
.example-panels { display: grid; gap: 24px; } .example-panel { min-width: 0; padding: 24px; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; }
.example-panel h2 { margin: 0; font-size: 24px; }
.example-comparison { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: start; }
.example-source { box-sizing: border-box; min-width: 0; max-width: 100%; margin: 0; padding: 16px; overflow: auto; border: 1px solid #e2e8f0; border-radius: 8px; color: #e2e8f0; background: #0f172a; font: 14px/1.6 ui-monospace, monospace; tab-size: 2; }
.example-source:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; } .example-preview { min-width: 0; overflow-wrap: anywhere; }
.example-result { margin: 16px 0 0; padding: 12px 16px; color: #334155; background: #f1f5f9; border-radius: 8px; font-size: 14px; }
.example-field { display: grid; gap: 8px; margin-bottom: 16px; } .example-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 16px; }
@media (max-width: 760px) { .example-page { padding: 24px 16px 40px; } .example-comparison { grid-template-columns: minmax(0, 1fr); } }
`;

function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre><div className="example-preview">{children}</div></div>;
}


function Example(){
const [files,setFiles]=useState<UploadFile[]>([]),[disabled,setDisabled]=useState(false),[upload,setUpload]=useState<UploadFile[]>([{key:'archive',name:'archive.csv',sizeBytes:0,status:'error',error:'连接中断，请重试。'}]);const serial=useRef(0);const receive=(incoming:File[])=>setFiles(current=>[...current,...incoming.map(file=>({key:'local-'+(++serial.current),name:file.name,sizeBytes:file.size,status:'queued' as const}))]);
return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">FileUpload</p><h1>选择符合约束的附件，并查看宿主提供的上传结果。</h1><p className="example-description">先完成常用任务，再查看状态和可选配置。</p></header><div className="example-panels">
<section className="example-panel"><h2>选择或拖放本地附件</h2><p className="example-description">文本/CSV 附件最多 1KB，拒绝原因会保留在选择区。</p><Preview code={"<FileUpload label=\"报告附件\" files={files} onFilesSelect={receive}\n  onRemove={key => remove(key)} accept=\".txt,.csv\" multiple\n  maxSizeBytes={1024} variant=\"dropzone\" />"}><FileUpload label="报告附件" files={files} onFilesSelect={receive} onRemove={key=>setFiles(current=>current.filter(file=>file.key!==key))} accept=".txt,.csv" multiple maxSizeBytes={1024} variant="dropzone" disabled={disabled} /><Button variant="outline" onClick={()=>setDisabled(value=>!value)}>{disabled?'恢复附件操作':'暂停附件操作'}</Button><p data-testid="file-count" className="example-result">已接收 {files.length} 个文件</p></Preview></section>
<section className="example-panel"><h2>重试并明确上传结果</h2><p className="example-description">进度和成功由宿主更新，本例不会发送上传请求。</p><Preview code={"<FileUpload label=\"归档附件\" files={upload} onFilesSelect={receive}\n  onRetry={key => retry(key)} onRemove={key => remove(key)} />"}><FileUpload label="归档附件" files={upload} onFilesSelect={incoming=>setUpload(incoming.map(file=>({key:'upload-'+(++serial.current),name:file.name,sizeBytes:file.size,status:'queued'})))} onRetry={key=>setUpload(current=>current.map(file=>file.key===key?{...file,status:'uploading',progress:0,error:undefined}:file))} onRemove={key=>setUpload(current=>current.filter(file=>file.key!==key))} /><div className="example-actions"><Button variant="outline" onClick={()=>setUpload(current=>current.map(file=>({...file,status:'uploading',progress:42,error:undefined})))}>推进上传进度</Button><Button onClick={()=>setUpload(current=>current.map(file=>({...file,status:'done',progress:100,error:undefined})))}>确认上传结果</Button></div></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('FileUpload 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
