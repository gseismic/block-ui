// 用途：代码/UI 对照演示搜索意图、受控清空、状态与外层表单；本地报告过滤不联网。
// 仓库运行：根目录 pnpm install、pnpm demo，打开打印地址下的 /search-field。
// 离线运行：pnpm examples:build 后双击 examples/html/search-field.html。
// 独立运行：安装本库打包文件、React/ReactDOM，提供 #root 并以此 TSX 为入口。
// 预期：点击或 Enter 过滤报告；清空恢复焦点；内层搜索不提交外层 form，重置恢复默认词。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { SearchField } from 'block-ui/search-field';
import { Button } from 'block-ui/button';
// 组合入口已包含 Input/Button 样式；无需再导入它们的 CSS。
import 'block-ui/search-field/style.css';
import 'block-ui/theme.css';

const pageStyles = `
  body { margin: 0; background: #f8fafc; }
  .example-page { box-sizing: border-box; max-width: 1120px; margin: auto; padding: 40px 24px 64px; font: 16px/1.5 system-ui, sans-serif; background: transparent; }
  .example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; text-underline-offset: 4px; }
  .example-header { margin: 24px 0 32px; }
  .example-header h1 { margin: 8px 0; font-size: 32px; line-height: 1.25; }
  .example-kicker { color: #475569; font-size: 12px; }
  .example-description { margin: 8px 0 24px; color: #475569; font-size: 14px; }
  .example-grid, .example-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; }
  .example-panel { min-width: 0; padding: 24px; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; }
  .example-panel h2 { margin: 0; font-size: 24px; }
  .example-comparison { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: start; }
  .example-source { box-sizing: border-box; min-width: 0; max-width: 100%; margin: 0; padding: 16px; overflow: auto; border: 1px solid #e2e8f0; border-radius: 8px; color: #e2e8f0; background: #0f172a; font: 14px/1.6 ui-monospace, monospace; tab-size: 2; }
  .example-source:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
  .example-preview { min-width: 0; overflow-wrap: anywhere; }
  .example-result { margin: 16px 0 0; padding: 12px 16px; background: #f1f5f9; color: #334155; border-radius: 8px; font-size: 14px; }
  .example-toggle { display: flex; align-items: center; min-height: 44px; gap: 8px; font-size: 14px; }
  .example-field { display: grid; gap: 8px; min-width: 0; font-size: 14px; }
  .example-row { display: flex; flex-wrap: wrap; gap: 8px; }
  .example-theme { padding: 16px; border-radius: 8px; }
  @media (max-width: 760px) {
    .example-page { padding: 24px 16px 40px; }
    .example-comparison { grid-template-columns: minmax(0, 1fr); }
  }
`;

function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison">
    <pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre>
    <div className="example-preview">{children}</div>
  </div>;
}

const reports = ['月度报告', '季度摘要', '年度计划'];
function Example() {
  const [applied, setApplied] = useState<string | null>(null);
  const [query, setQuery] = useState('财务');
  const [message, setMessage] = useState('尚未搜索');
  const [busy, setBusy] = useState(true);
  const [formSearch, setFormSearch] = useState('尚未搜索');
  const [submits, setSubmits] = useState(0);
  const results = reports.filter(report => report.includes(applied ?? ''));
  const showIntent = (value: string) => setMessage(`已提交查询：${value || '空串'}`);
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style>
    <a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header">
      <p className="example-kicker">SearchField · 搜索</p>
      <h1>搜索与表单组合</h1>
      <p className="example-description">左侧阅读关键 JSX，右侧操作；搜索只发送意图，列表过滤由本例处理。</p>
    </header>
    <div className="example-grid">
      <section className="example-panel" aria-labelledby="search-basic">
        <h2 id="search-basic">常用搜索</h2>
        <p className="example-description">输入“月度”并按 Enter，或直接搜索空串查看全部报告。清空只改草稿。</p>
        <Preview code={`const reports = ['月度报告', '季度摘要', '年度计划'];
const [applied, setApplied] = useState<string | null>(null);
const results = reports.filter(report => report.includes(applied ?? ''));

<SearchField aria-label="搜索报告" placeholder="输入报告关键词"
  allowClear onSearch={setApplied} />
<p role="status">{applied === null ? '尚未搜索' :
  \`已搜索：\${applied || '全部报告'}\`}</p>
{results.length ? <ul>{results.map(report =>
  <li key={report}>{report}</li>)}</ul> :
  <p>没有匹配报告，请尝试“月度”或清空后搜索。</p>}` }>
          <SearchField aria-label="搜索报告" placeholder="输入报告关键词" allowClear onSearch={setApplied} />
          <p className="example-result" role="status">{applied === null ? '尚未搜索' : `已搜索：${applied || '全部报告'}`}</p>
          {results.length ? <ul>{results.map(report => <li key={report}>{report}</li>)}</ul> : <p>没有匹配报告，请尝试“月度”或清空后搜索。</p>}
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="search-controlled">
        <h2 id="search-controlled">受控值与清空</h2>
        <p className="example-description">输入草稿由页面持有；清空后回到输入焦点，不自动提交查询。后续样式组也更新下方查询反馈。</p>
        <Preview code={`const [query, setQuery] = useState('财务');
const [message, setMessage] = useState('尚未搜索');
const showIntent = (value: string) => setMessage(\`已提交查询：\${value || '空串'}\`);

<SearchField aria-label="受控查询" value={query}
  onValueChange={setQuery} onSearch={showIntent} allowClear />
<p>当前草稿：{query || '空'}</p>
<p>{message}</p>`}>
          <SearchField aria-label="受控查询" value={query} onValueChange={setQuery} onSearch={showIntent} allowClear />
          <p>当前草稿：{query || '空'}</p>
          <p className="example-result" data-testid="secondary-result">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="search-states">
        <h2 id="search-states">加载、禁用与只读</h2>
        <p className="example-description">加载期间仍能改词但不能重复搜索；只读可以搜索已有值，清空不可用。</p>
        <Preview code={`const [busy, setBusy] = useState(true);

<SearchField aria-label="加载查询" defaultValue="月度" loading={busy}
  onSearch={showIntent} allowClear />
<label><input type="checkbox" checked={busy}
  onChange={e => setBusy(e.currentTarget.checked)} />正在搜索</label>
<SearchField aria-label="禁用查询" defaultValue="禁用值" disabled
  onSearch={showIntent} allowClear />
<SearchField aria-label="只读查询" value="固定查询" readOnly
  onSearch={showIntent} allowClear />`}>
          <div className="example-stack">
            <div>
              <SearchField aria-label="加载查询" defaultValue="月度" loading={busy} onSearch={showIntent} allowClear />
              <label className="example-toggle"><input type="checkbox" checked={busy} onChange={event => setBusy(event.currentTarget.checked)} />正在搜索</label>
            </div>
            <SearchField aria-label="禁用查询" defaultValue="禁用值" disabled onSearch={showIntent} allowClear />
            <SearchField aria-label="只读查询" value="固定查询" readOnly onSearch={showIntent} allowClear />
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="search-appearance">
        <h2 id="search-appearance">尺寸与外观</h2>
        <p className="example-description">组合尺寸同步到输入和按钮；小屏不足时换行，不截掉操作。</p>
        <Preview code={`<SearchField aria-label="小尺寸搜索" controlSize="sm" defaultValue="小尺寸"
  onSearch={showIntent} buttonVariant="outline" />
<SearchField aria-label="填充搜索" variant="filled" defaultValue="填充"
  onSearch={showIntent} buttonVariant="soft" />
<SearchField aria-label="大尺寸搜索" controlSize="lg" variant="unstyled"
  defaultValue="大尺寸" onSearch={showIntent} />`}>
          <div className="example-stack">
            <SearchField aria-label="小尺寸搜索" controlSize="sm" defaultValue="小尺寸" onSearch={showIntent} buttonVariant="outline" />
            <SearchField aria-label="填充搜索" variant="filled" defaultValue="填充" onSearch={showIntent} buttonVariant="soft" />
            <SearchField aria-label="大尺寸搜索" controlSize="lg" variant="unstyled" defaultValue="大尺寸" onSearch={showIntent} />
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="search-form">
        <h2 id="search-form">嵌入表单与重置</h2>
        <p className="example-description">搜索按钮和 Enter 不提交外层表单；原生 reset 恢复默认词，真正的提交仍由外层按钮承担。</p>
        <Preview code={`const [formSearch, setFormSearch] = useState('尚未搜索');
const [submits, setSubmits] = useState(0);

<form onSubmit={event => {
  event.preventDefault(); setSubmits(n => n + 1);
}}>
  <label htmlFor="report-filter">表单查询词</label>
  <SearchField id="report-filter" name="filter" defaultValue="月度"
    required pattern=".{2,}" submitLabel="查找" allowClear
    onSearch={setFormSearch} />
  <Button type="submit">提交外层表单</Button>
  <Button type="reset" variant="outline" tone="neutral">重置查询</Button>
</form>
<p>搜索：{formSearch}，外层提交 {submits} 次</p>`}>
          <form className="example-stack" onSubmit={event => { event.preventDefault(); setSubmits(n => n + 1); }}>
            <div className="example-field"><label htmlFor="report-filter">表单查询词</label>
              <SearchField id="report-filter" name="filter" defaultValue="月度" required pattern=".{2,}" submitLabel="查找" allowClear onSearch={setFormSearch} />
            </div>
            <div className="example-row">
              <Button type="submit">提交外层表单</Button>
              <Button type="reset" variant="outline" tone="neutral">重置查询</Button>
            </div>
          </form>
          <p className="example-result" data-testid="form-result">搜索：{formSearch}，外层提交 {submits} 次</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="search-theme">
        <h2 id="search-theme">主题与部位样式</h2>
        <p className="example-description">主题协调输入和按钮；局部输入变量放在 input 部位，仅影响指定实例。</p>
        <Preview code={`<div data-bu-theme="dark">
  <SearchField aria-label="深色搜索" variant="filled"
    defaultValue="深色" onSearch={showIntent} />
</div>
<SearchField aria-label="局部搜索" defaultValue="紫色" onSearch={showIntent}
  style={{ '--bu-search-field-gap': '16px' }}
  partStyles={{ input: { '--bu-input-border': '#8b5cf6',
    '--bu-input-radius': '14px' }, submit: { borderRadius: 14 } }} />`}>
          <div className="example-stack">
            <div className="example-theme" data-bu-theme="dark"><SearchField aria-label="深色搜索" variant="filled" defaultValue="深色" onSearch={showIntent} /></div>
            <SearchField aria-label="局部搜索" defaultValue="紫色" onSearch={showIntent} style={{ '--bu-search-field-gap': '16px' }}
              partStyles={{ input: { '--bu-input-border': '#8b5cf6', '--bu-input-radius': '14px' }, submit: { borderRadius: 14 } }} />
          </div>
        </Preview>
      </section>
    </div>
  </main>;
}

const container = document.getElementById('root');
if (!container) throw new Error('示例需要一个 id="root" 的容器');
createRoot(container).render(<Example />);
