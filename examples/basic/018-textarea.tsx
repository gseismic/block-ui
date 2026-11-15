/**
 * 用途：报告说明、受控草稿、自动高度与输入状态，四组独立代码/UI。
 * 运行：仓库根 pnpm examples:build 后双击 examples/html/textarea.html；或 pnpm demo 打开 /textarea。
 * 前置：项目声明的Node/pnpm/React环境，无账号、后端或网络；只使用公开包入口。
 * 预期：原生提交/重置保留换行，受控草稿由宿主更新，长说明增长到行数上限后滚动。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Textarea } from 'block-ui/textarea';
import { Button } from 'block-ui/button';
import 'block-ui/textarea/style.css';
import 'block-ui/button/style.css';
import 'block-ui/theme.css';
const pageStyles = `
body { margin: 0; background: #f8fafc; }
.example-page { box-sizing: border-box; max-width: 1120px; margin: auto; padding: 40px 24px 64px; font: 16px/1.5 system-ui, sans-serif; }
.example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; text-underline-offset: 4px; }
.example-header { margin: 24px 0 32px; } .example-header h1 { margin: 8px 0; font-size: 32px; line-height: 1.25; }
.example-kicker { color: #475569; font-size: 12px; } .example-description { margin: 8px 0 24px; color: #475569; font-size: 14px; }
.example-panels { display: grid; gap: 24px; } .example-panel { min-width: 0; padding: 24px; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; }
.example-panel h2:not(.bu-heading) { margin: 0; font-size: 24px; }
.example-comparison { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: start; }
.example-source { box-sizing: border-box; min-width: 0; max-width: 100%; margin: 0; padding: 16px; overflow: auto; border: 1px solid #e2e8f0; border-radius: 8px; color: #e2e8f0; background: #0f172a; font: 14px/1.6 ui-monospace, monospace; tab-size: 2; }
.example-source:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; } .example-preview { min-width: 0; overflow-wrap: anywhere; }
.example-result { margin: 16px 0 0; padding: 12px 16px; color: #334155; background: #f1f5f9; border-radius: 8px; font-size: 14px; }
.example-tile { box-sizing: border-box; padding: 12px; border: 1px solid #e2e8f0; border-radius: 8px; background: #f8fafc; }
.example-options { display: block; margin-bottom: 16px; font-size: 14px; } .example-options input { margin-right: 8px; }
@media (max-width: 760px) { .example-page { padding: 24px 16px 40px; } .example-comparison { grid-template-columns: minmax(0, 1fr); } }
`;
function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre><div className="example-preview">{children}</div></div>;
}
function Example() {
  const [draft, setDraft] = useState('本周完成数据核验。');
  const [longText, setLongText] = useState('本期摘要');
  const [message, setMessage] = useState('尚未保存说明');
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header"><p className="example-kicker">Textarea · 表单</p><h1>多行输入与自动高度</h1><p className="example-description">每组左代码右UI。使用原生多行输入，按需启用自动高度，表单与草稿由宿主管理。</p></header>
    <div className="example-panels">
      <section className="example-panel" aria-labelledby="textarea-report"><h2 id="textarea-report">报告说明</h2><p className="example-description">通过label命名，FormData保留换行，reset恢复defaultValue。</p>
        <Preview code={['<form onSubmit={event => {', '  event.preventDefault();', '  const text = String(new FormData(event.currentTarget).get("description"));', '  setMessage("已保存：" + text.split("\\n").length + "行说明");', '}}>', '  <label htmlFor="report-description">报告说明</label>', '  <Textarea id="report-description" name="description" required', '    defaultValue="本期收入稳定。" maxLength={200} />', '  <Button type="submit">保存说明</Button>', '  <Button type="reset">重置说明</Button>', '</form>'].join('\n')}>
          <form onSubmit={event => { event.preventDefault(); const text = String(new FormData(event.currentTarget).get('description')); setMessage('已保存：' + text.split('\n').length + '行说明'); }} onReset={() => setMessage('已恢复默认说明')}>
            <label htmlFor="report-description">报告说明</label><Textarea id="report-description" name="description" required maxLength={200} defaultValue="本期收入稳定。" />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}><Button type="submit">保存说明</Button><Button type="reset" variant="outline">重置说明</Button></div>
          </form><p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="textarea-draft"><h2 id="textarea-draft">编辑受控草稿</h2><p className="example-description">直接把原生值交回宿主，字符统计只是业务反馈。</p>
        <Preview code={['const [draft, setDraft] = useState("本周完成数据核验。");', '<label htmlFor="report-draft">编辑草稿</label>', '<Textarea id="report-draft" value={draft}', '  onChange={event => setDraft(event.currentTarget.value)} />', '<p>当前字符数：{draft.length}</p>'].join('\n')}>
          <label htmlFor="report-draft">编辑草稿</label><Textarea id="report-draft" value={draft} onChange={event => setDraft(event.currentTarget.value)} /><p data-testid="textarea-example-count">当前字符数：{draft.length}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="textarea-auto"><h2 id="textarea-auto">长说明自动高度</h2><p className="example-description">从两行增长到五行，达到上限后滚动；清空内容会收缩。</p>
        <Preview code={['const [text, setText] = useState("本期摘要");', '<label htmlFor="report-auto">自动高度说明</label>', '<Textarea id="report-auto" autosize minRows={2} maxRows={5}', '  value={text} onChange={event => setText(event.currentTarget.value)} />', '<Button onClick={() => setText(value => value + "\\n补充本期核验说明。")}>', '  添加段落', '</Button>'].join('\n')}>
          <label htmlFor="report-auto">自动高度说明</label><Textarea id="report-auto" autosize minRows={2} maxRows={5} value={longText} onChange={event => setLongText(event.currentTarget.value)} /><Button style={{ marginTop: 12 }} variant="outline" onClick={() => setLongText(value => value + '\n补充本期核验说明。')}>添加段落</Button>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="textarea-states"><h2 id="textarea-states">外观、状态与局部例外</h2><p className="example-description">错误说明可关联到输入；只读和禁用保留原生语义，标准style与实例变量按需覆盖。</p>
        <Preview code={['<Textarea aria-label="需复核说明" invalid', '  aria-describedby="example-textarea-error" />', '<p id="example-textarea-error">请补充异常原因</p>', '<Textarea aria-label="填充说明" variant="filled" controlSize="sm" />', '<Textarea aria-label="只读说明" value="已归档" readOnly />', '<Textarea aria-label="禁用说明" value="暂不可用" disabled />', '<div data-bu-theme="dark"><Textarea aria-label="深色说明" /></div>', '<Textarea aria-label="局部说明" resize="none" style={{', '  "--bu-textarea-bg": "#6d28d9", "--bu-textarea-fg": "#fff" }} />'].join('\n')}>
          <div style={{ display: 'grid', gap: 16 }}><div><Textarea aria-label="需复核说明" invalid aria-describedby="example-textarea-error" /><p id="example-textarea-error">请补充异常原因</p></div><Textarea aria-label="填充说明" variant="filled" controlSize="sm" /><Textarea aria-label="只读说明" value="已归档" readOnly /><Textarea aria-label="禁用说明" value="暂不可用" disabled /><div data-bu-theme="dark" style={{ padding: 16, borderRadius: 8 }}><Textarea aria-label="深色说明" /></div><Textarea aria-label="局部说明" resize="none" style={{ '--bu-textarea-bg': '#6d28d9', '--bu-textarea-fg': '#fff' }} /></div>
        </Preview>
      </section>
    </div>
  </main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Textarea示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
