/**
 * 用途：FilterBar 的独立任务例子；界面待用户确认。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/filter-bar.html；或 pnpm demo 访问 /filter-bar。
 * 前置：项目已声明的 Node/pnpm/React，无后端或额外服务。
 * 预期：完成真实任务，自适应 PC/移动/PAD；宽屏左代码右 UI，窄屏上下排列。
 */
import { useState, useRef, useEffect, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { FilterBar, type ActiveFilter } from 'block-ui/filter-bar';
import { Button } from 'block-ui/button';
import 'block-ui/filter-bar/style.css';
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
 return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">FilterBar</p><h1>搜索报告并管理已生效条件</h1><p className="example-description">先完成常用任务，再查看状态与可选配置。</p></header><div className="example-panels">{children}</div></main>;
}

const reports = [{ title: '月度报告', status: 'draft' }, { title: '季度报告', status: 'ready' }, { title: '年度总结', status: 'ready' }];
function Example() {
  const [query, setQuery] = useState(''), [applied, setApplied] = useState(''), [status, setStatus] = useState('ready');
  const [held, setHeld] = useState<ActiveFilter[]>([{ key: 'region', label: '地区', displayValue: '北区' }, { key: 'review', label: '审核', displayValue: '已通过' }]);
  const [accept, setAccept] = useState(false), [intent, setIntent] = useState('尚未移除'), [busy, setBusy] = useState(false);
  const active: ActiveFilter[] = [
    ...(applied ? [{ key: 'query', label: '名称', displayValue: applied }] : []),
    ...(status ? [{ key: 'status', label: '状态', displayValue: status === 'ready' ? '已就绪' : '草稿' }] : []),
  ];
  function removeFilter(key: string) {
    if (key === 'query') { setApplied(''); setQuery(''); }
    else if (key === 'status') setStatus('');
  }
  const result = reports.filter(row => row.title.includes(applied) && (!status || row.status === status));
  return <Page><section className="example-panel" aria-labelledby="filter-basic"><h2 id="filter-basic">按名称和状态筛选</h2><p className="example-description">搜索应用名称；状态控件由宿主提供，条件标签可单独移除。</p>
    <Preview code={'// active 包含已应用的名称和状态，query 是尚未搜索的输入草稿。\n<FilterBar query={query} onQueryChange={setQuery} onSearch={setApplied}\n  activeFilters={active} onRemoveFilter={removeFilter}\n  filters={<select value={status} onChange={changeStatus}>…</select>}\n  onClear={() => { setQuery(""); setApplied(""); setStatus(""); }} />'}>
      <FilterBar label="报告筛选" query={query} onQueryChange={setQuery} onSearch={setApplied} searchLabel="搜索报告" activeFilters={active}
        onRemoveFilter={removeFilter} onClear={() => { setQuery(''); setApplied(''); setStatus(''); }}
        filters={<label className="example-field">报告状态<select value={status} onChange={event => setStatus(event.currentTarget.value)}><option value="">全部</option><option value="ready">已就绪</option><option value="draft">草稿</option></select></label>} />
      <p className="example-result" data-testid="filter-results">{result.map(row => row.title).join('、') || '没有匹配报告'}</p>
    </Preview></section>
    <section className="example-panel" aria-labelledby="filter-host"><h2 id="filter-host">宿主决定是否接受意图</h2><p className="example-description">条件可以保持不变；搜索繁忙时由宿主明确提供完成结果。</p>
      <Preview code={'<FilterBar query={query} onQueryChange={setQuery} onSearch={() => setBusy(true)}\n  activeFilters={held} loading={busy}\n  onRemoveFilter={key => { if (accept) remove(key); }} />'}>
        <FilterBar label="受控条件" query={query} onQueryChange={setQuery} onSearch={() => setBusy(true)} searchLabel="搜索已有条件" activeFilters={held} loading={busy}
          onRemoveFilter={key => { setIntent(key); if (accept) setHeld(items => items.filter(item => item.key !== key)); }} />
        <div className="example-actions"><Button variant="outline" onClick={() => setAccept(value => !value)}>{accept ? '保留条件' : '允许移除条件'}</Button><Button disabled={!busy} onClick={() => setBusy(false)}>确认载入完成</Button></div>
        <p className="example-result" data-testid="filter-intent">移除意图：{intent}；{accept ? '接受移除' : '保留条件'}</p>
      </Preview></section></Page>;
}
const root = document.getElementById('root');
if (!root) throw new Error('FilterBar 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
