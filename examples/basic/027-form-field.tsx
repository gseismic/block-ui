/**
 * 用途：字段标签、说明与纠错，四组独立代码/UI场景。
 * 运行：仓库根pnpm examples:build，打开examples/html/form-field.html；或pnpm demo访问/form-field。
 * 前置：项目已声明的Node/pnpm/React，无额外账号、后端或网络。
 * 预期：原生表单与本机交互，每个例子独立使用公开入口。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { FormField } from 'block-ui/form-field';
import { Input } from 'block-ui/input';
import { Checkbox } from 'block-ui/checkbox';
import 'block-ui/input/style.css';
import 'block-ui/checkbox/style.css';
import { Button } from 'block-ui/button';
import 'block-ui/form-field/style.css';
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
  const [message,setMessage]=useState('尚未应用名称'),[title,setTitle]=useState('周报'),[error,setError]=useState(''),[disabled,setDisabled]=useState(false),[daily,setDaily]=useState(false);
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">FormField · 表单</p><h1>字段标签、说明与纠错</h1><p className="example-description">每组左代码右UI，窄屏上下排列；所有操作在当前页面完成。</p></header><div className="example-panels">
<section className="example-panel"><h2>填写报告名称</h2><p className="example-description">把关联属性直接应用到Input，标签、说明和必填状态随字段生效。</p><Preview code={['<FormField label="报告名称" controlId="field-report"','  description="用于报告列表显示" required>','  {control => <Input {...control} name="report" defaultValue="每周报告" />}','</FormField>'].join('\n')}><form onSubmit={event=>{event.preventDefault();setMessage('报告名称：'+new FormData(event.currentTarget).get('report'));}}><FormField label="报告名称" controlId="field-report" description="用于报告列表显示" required>{control=><Input {...control} name="report" defaultValue="每周报告" />}</FormField><div className="example-actions"><Button type="submit">应用名称</Button></div></form><p role="status" className="example-result">{message}</p></Preview></section>
<section className="example-panel"><h2>检查与修正标题</h2><p className="example-description">错误和说明同时关联实际输入；修正后保留原标签与帮助信息。</p><Preview code={['<FormField label="报告标题" controlId="field-title"','  description="至少4个字符" error={error}>','  {control => <Input {...control} value={title}','    onChange={event => setTitle(event.currentTarget.value)} />}','</FormField>'].join('\n')}><FormField label="报告标题" controlId="field-title" description="至少4个字符" error={error}>{control=><Input {...control} value={title} onChange={event=>{setTitle(event.currentTarget.value);if(event.currentTarget.value.length>=4)setError('');}} />}</FormField><div className="example-actions"><Button onClick={()=>setError(title.length<4?'标题至少4个字符':'')}>检查标题</Button></div><p className="example-result" data-testid="field-title-result">{error||'标题格式待检查'}</p></Preview></section>
<section className="example-panel"><h2>组织报告订阅组</h2><p className="example-description">fieldset与legend保留原生组语义和禁用规则，子项仍是独立Checkbox。</p><Preview code={['<FormField as="fieldset" label="订阅类型" controlId="field-subscriptions"','  description="可选择多种报告" disabled={disabled}>','  {control => <div {...control} role="group">','    <Checkbox label="日报" checked={daily}','      onChange={event => setDaily(event.currentTarget.checked)} />','  </div>}','</FormField>'].join('\n')}><FormField as="fieldset" label="订阅类型" controlId="field-subscriptions" description="可选择多种报告" disabled={disabled}>{control=><div {...control} role="group"><Checkbox label="日报" checked={daily} onChange={event=>setDaily(event.currentTarget.checked)} /><Checkbox label="月报" defaultChecked /></div>}</FormField><div className="example-actions"><Button variant="outline" onClick={()=>setDisabled(!disabled)}>切换分组禁用</Button></div><p className="example-result" data-testid="field-group-result">{daily?'已订阅日报':'未订阅日报'}</p></Preview></section>
<section className="example-panel"><h2>标签布局与主题</h2><p className="example-description">宽屏标签在行首，窄屏回到上方；长说明与反向布局保持关联。</p><Preview code={['<FormField label="负责人" controlId="field-owner"','  labelPosition="start" description="显示负责人的完整姓名">','  {control => <Input {...control} defaultValue="林晓" />}','</FormField>'].join('\n')}><div style={{display:'grid',gap:24}}><FormField label="负责人" controlId="field-owner" labelPosition="start" description="显示负责人的完整姓名，较长的说明也会换行，完整保留字段含义。">{control=><Input {...control} defaultValue="林晓" />}</FormField><div data-bu-theme="dark" style={{padding:16,borderRadius:8}}><FormField label="深色备注" controlId="field-dark" description="主题继续继承">{control=><Input {...control} />}</FormField></div><div dir="rtl"><FormField label="反向字段" controlId="field-rtl" labelPosition="start">{control=><Input {...control} defaultValue="RTL" />}</FormField></div></div></Preview></section></div></main>;
}
const root=document.getElementById('root');
if (!root) throw new Error('FormField示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
