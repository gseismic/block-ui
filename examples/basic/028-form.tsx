/**
 * 用途：原生表单与明确提交，四组独立代码/UI场景。
 * 运行：仓库根pnpm examples:build，打开examples/html/form.html；或pnpm demo访问/form。
 * 前置：项目已声明的Node/pnpm/React，无额外账号、后端或网络。
 * 预期：原生表单与本机交互，每个例子独立使用公开入口。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Form, type FormError } from 'block-ui/form';
import { Input } from 'block-ui/input';
import { Checkbox } from 'block-ui/checkbox';
import 'block-ui/input/style.css';
import 'block-ui/checkbox/style.css';
import { Button } from 'block-ui/button';
import 'block-ui/form/style.css';
import 'block-ui/button/style.css';
import 'block-ui/theme.css';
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

function Example() {
  const [message,setMessage]=useState('尚未提交'),[title,setTitle]=useState('周报'),[errors,setErrors]=useState<FormError[]>([]),[pending,setPending]=useState(false),[confirmation,setConfirmation]=useState('尚未发送保存意图'),[files,setFiles]=useState('尚未检查附件');
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Form · 表单</p><h1>原生表单与明确提交</h1><p className="example-description">每组左代码右UI，窄屏上下排列；所有操作在当前页面完成。</p></header><div className="example-panels">
<section className="example-panel"><h2>提交报告设置</h2><p className="example-description">FormData保留重复的格式字段以及本次点击的提交按钮。</p><Preview code={['<Form onValuesSubmit={data => setMessage(JSON.stringify({','  title: data.get("title"), formats: data.getAll("format"), intent: data.get("intent")','}))}>','  <Input aria-label="报告名称" name="title" defaultValue="每周报告" required />','  <Checkbox name="format" value="csv" label="CSV格式" defaultChecked />','  <Checkbox name="format" value="json" label="JSON格式" defaultChecked />','  <Button type="submit" name="intent" value="save">保存报告</Button>','</Form>'].join('\n')}><Form onValuesSubmit={data=>setMessage(JSON.stringify({title:data.get('title'),formats:data.getAll('format'),intent:data.get('intent')}))}><label htmlFor="form-title">报告名称</label><Input id="form-title" name="title" defaultValue="每周报告" required /><Checkbox name="format" value="csv" label="CSV格式" defaultChecked /><Checkbox name="format" value="json" label="JSON格式" defaultChecked /><div className="example-actions"><Button type="submit" name="intent" value="save">保存报告</Button><Button type="submit" name="intent" value="preview" variant="outline">预览报告</Button><Button type="reset" variant="ghost">恢复设置</Button></div></Form><p role="status" className="example-result">{message}</p></Preview></section>
<section className="example-panel"><h2>从错误摘要回到字段</h2><p className="example-description">业务判断标题规则，摘要链接直接定位输入；组件不自行创建校验规则。</p><Preview code={['<Form noValidate errorSummary={errors}','  onValuesSubmit={() => setErrors(title.length < 4','    ? [{ fieldId: "form-reviewed-title", message: "标题至少4个字符" }] : [])}>','  <Input id="form-reviewed-title" aria-label="待检查标题"','    value={title} onChange={event => setTitle(event.currentTarget.value)} />','  <Button type="submit">检查报告</Button>','</Form>'].join('\n')}><Form noValidate errorSummary={errors} onValuesSubmit={()=>setErrors(title.length<4?[{fieldId:'form-reviewed-title',message:'标题至少4个字符'}]:[])}><label htmlFor="form-reviewed-title">待检查标题</label><Input id="form-reviewed-title" value={title} invalid={errors.length>0} aria-describedby={errors.length?'form-reviewed-error':undefined} onChange={event=>setTitle(event.currentTarget.value)} />{errors.length>0&&<p id="form-reviewed-error">标题至少4个字符</p>}<Button type="submit">检查报告</Button></Form><p className="example-result" data-testid="form-errors">{errors.length?'请修正标题':'没有待处理错误'}</p></Preview></section>
<section className="example-panel"><h2>等待宿主确认</h2><p className="example-description">提交仅发保存意图，等待期间保留字段并拦截重复提交，确认由宿主控制。</p><Preview code={['<Form submitting={pending} onValuesSubmit={() => {','  setPending(true); setConfirmation("等待确认");','}}>','  <Input aria-label="确认备注" name="note" defaultValue="请复核" />','  <Button type="submit">发送保存意图</Button>','</Form>','<Button onClick={() => setPending(false)}>确认完成</Button>'].join('\n')}><Form submitting={pending} onValuesSubmit={()=>{setPending(true);setConfirmation('等待确认');}}><label htmlFor="form-confirmation">确认备注</label><Input id="form-confirmation" name="note" defaultValue="请复核" /><Button type="submit">发送保存意图</Button></Form><div className="example-actions"><Button variant="outline" onClick={()=>{setPending(false);setConfirmation('已确认保存');}}>确认完成</Button></div><p className="example-result" data-testid="form-confirmation">{confirmation}</p></Preview></section>
<section className="example-panel"><h2>文件与重复字段</h2><p className="example-description">直接保留File与多选数据，只在本机检查名称和大小，不上传附件。</p><Preview code={['<Form onValuesSubmit={data => {','  const attachments = data.getAll("attachment")','    .filter((item): item is File => item instanceof File && Boolean(item.name));','  setFiles(JSON.stringify({tags: data.getAll("tag"),','    files: attachments.map(item => ({name: item.name, size: item.size}))}));','}}>','  <input aria-label="报告附件" type="file" name="attachment" multiple />','  <Button type="submit">检查附件</Button>','</Form>'].join('\n')}><Form onValuesSubmit={data=>{const attachments=data.getAll('attachment').filter((item):item is File=>item instanceof File&&Boolean(item.name));setFiles(JSON.stringify({tags:data.getAll('tag'),files:attachments.map(item=>({name:item.name,size:item.size}))}));}}><label htmlFor="form-attachments">报告附件</label><input id="form-attachments" type="file" name="attachment" multiple style={{minHeight:44,maxWidth:'100%'}} /><Checkbox name="tag" value="research" label="研究标签" defaultChecked /><Checkbox name="tag" value="weekly" label="周报标签" defaultChecked /><div className="example-actions"><Button type="submit">检查附件</Button><Button type="reset" variant="outline">清空附件</Button></div></Form><p className="example-result" data-testid="form-files">{files}</p></Preview></section></div></main>;
}
const root=document.getElementById('root');
if (!root) throw new Error('Form示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
