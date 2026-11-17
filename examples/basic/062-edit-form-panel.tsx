/**
 * 用途：EditFormPanel 的独立任务例子；界面待用户确认。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/edit-form-panel.html；或 pnpm demo 访问 /edit-form-panel。
 * 前置：项目已声明的 Node/pnpm/React，无后端或额外服务。
 * 预期：完成真实任务，自适应 PC/移动/PAD；宽屏左代码右 UI，窄屏上下排列。
 */
import { useState, useRef, useEffect, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { EditFormPanel } from 'block-ui/edit-form-panel';
import { Input } from 'block-ui/input';
import { Button } from 'block-ui/button';
import type { FormError } from 'block-ui/form';
import 'block-ui/edit-form-panel/style.css';
import 'block-ui/input/style.css';
import 'block-ui/theme.css';
const pageStyles = `
body { margin: 0; background: #f8fafc; }
.example-field select { box-sizing: border-box; min-width: 44px; max-width: 100%; min-height: 44px; font: inherit; }
.example-toggle { display: flex; align-items: center; gap: 8px; min-height: 44px; }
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

function Page({ children }: { children: ReactNode }) {
 return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">EditFormPanel</p><h1>编辑原生字段并明确处理保存结果</h1><p className="example-description">先完成常用任务，再查看状态与可选配置。</p></header><div className="example-panels">{children}</div></main>;
}

function Example() {
  const form = useRef<HTMLFormElement>(null), summary = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState('尚未提交'), [draft, setDraft] = useState('月报'), [errors, setErrors] = useState<FormError[]>([]), [pending, setPending] = useState(false), [requests, setRequests] = useState(0), [previewOnly, setPreviewOnly] = useState(false);
  useEffect(() => { if (errors.length) summary.current?.focus(); }, [errors]);
  return <Page><section className="example-panel" aria-labelledby="edit-basic"><h2 id="edit-basic">原生字段与提交来源</h2><p className="example-description">保存提交字段及按钮 name/value；取消由宿主显式重置。</p>
    <Preview code={'<EditFormPanel title="报告设置" formRef={form}\n  submitButtonProps={{name: "intent", value: "save"}}\n  onValuesSubmit={values => show(values)} onCancel={() => form.current?.reset()}>\n  <label>报告名称<Input name="title" required /></label>\n</EditFormPanel>'}>
      <EditFormPanel title="报告设置" formRef={form} submitButtonProps={{ name: 'intent', value: 'save' }}
        formProps={{ onSubmit: event => { if (previewOnly) event.preventDefault(); } }}
        onValuesSubmit={values => setResult(String(values.get('title')) + '；来源：' + String(values.get('intent')))}
        onCancel={() => { form.current?.reset(); setResult('已取消并恢复原值'); }}>
        <label className="example-field">报告名称<Input name="title" defaultValue="月度报告" required /></label>
      </EditFormPanel><label className="example-toggle"><input type="checkbox" checked={previewOnly} onChange={event => setPreviewOnly(event.currentTarget.checked)} />只预览，不提交</label><p className="example-result" data-testid="edit-native-result">{result}</p>
    </Preview></section>
    <section className="example-panel" aria-labelledby="edit-errors"><h2 id="edit-errors">错误定位与等待保存</h2><p className="example-description">本地校验名称至少两个字；提交期间字段保留，等待明确成功或失败。</p>
      <Preview code={'<EditFormPanel title="编辑报告" errorSummary={errors} summaryRef={summary}\n  submitting={pending} formProps={{noValidate: true}}\n  onValuesSubmit={validateAndSave}>…</EditFormPanel>'}>
        <EditFormPanel title="编辑报告" errorSummary={errors} summaryRef={summary} submitting={pending} formProps={{ noValidate: true }} stickyActions actionsAlign="start"
          onCancel={() => { setDraft('月报'); setErrors([]); }} onValuesSubmit={values => {
            const name = String(values.get('title') ?? '').trim();
            if (name.length < 2) { setErrors([{ fieldId: 'edit-report-name', message: '报告名称至少两个字' }]); return; }
            setErrors([]); setPending(true); setRequests(value => value + 1);
          }}>
          <label className="example-field" htmlFor="edit-report-name">编辑名称</label><Input id="edit-report-name" name="title" value={draft} onChange={event => setDraft(event.currentTarget.value)} invalid={errors.length > 0} aria-describedby={errors.length ? 'edit-help' : undefined} />
          <p id="edit-help">报告名称至少两个字。</p>
        </EditFormPanel><div className="example-actions"><Button disabled={!pending} onClick={() => setPending(false)}>确认保存成功</Button><Button disabled={!pending} onClick={() => { setPending(false); setErrors([{ fieldId: 'edit-report-name', message: '该名称已存在，请换一个名称' }]); }}>模拟保存失败</Button></div>
        <p className="example-result" data-testid="edit-requests">保存请求：{requests}；{pending ? '等待结果' : '可以编辑'}</p>
      </Preview></section></Page>;
}
const root = document.getElementById('root');
if (!root) throw new Error('EditFormPanel 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
