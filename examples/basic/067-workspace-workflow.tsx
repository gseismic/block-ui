/**
 * 用途：响应式应用布局、底部导航和操作面板组成的报告工作台。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/workspace-workflow.html；或 pnpm demo 访问 /workspace-workflow。
 * 前置：项目已声明的 Node/pnpm/React，支持原生 dialog 的现代浏览器；无需后端或其他示例。
 * 预期：搜索筛选 → 排序/分页/选择 → 详情 → 编辑 → 确认保存 → 结果通知。刷新页面恢复初始数据。
 */
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AppShell } from 'block-ui/app-shell';
import { BottomNav } from 'block-ui/bottom-nav';
import { ActionSheet } from 'block-ui/action-sheet';
import { NavList } from 'block-ui/nav-list';
import 'block-ui/app-shell/style.css';
import 'block-ui/bottom-nav/style.css';
import 'block-ui/action-sheet/style.css';
import 'block-ui/nav-list/style.css';
import { FilterBar, type ActiveFilter } from 'block-ui/filter-bar';
import { DataListPanel } from 'block-ui/data-list-panel';
import { DetailPanel } from 'block-ui/detail-panel';
import { EditFormPanel } from 'block-ui/edit-form-panel';
import { Drawer } from 'block-ui/drawer';
import { Dialog } from 'block-ui/dialog';
import { ConfirmDialog } from 'block-ui/confirm-dialog';
import { ToastRegion, type ToastItem } from 'block-ui/toast-region';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';
import type { DataTableColumn, DataTableSort } from 'block-ui/data-table';
import type { FormError } from 'block-ui/form';
import 'block-ui/filter-bar/style.css';
import 'block-ui/data-list-panel/style.css';
import 'block-ui/detail-panel/style.css';
import 'block-ui/edit-form-panel/style.css';
import 'block-ui/drawer/style.css';
import 'block-ui/dialog/style.css';
import 'block-ui/confirm-dialog/style.css';
import 'block-ui/toast-region/style.css';
import 'block-ui/input/style.css';
import 'block-ui/theme.css';

type Report = { key: string; title: string; count: number; status: 'draft' | 'ready'; owner: string };
const initial: Report[] = [
  { key: 'month', title: '月度报告', count: 12, status: 'ready', owner: '林舟' },
  { key: 'quarter', title: '季度报告', count: 0, status: 'draft', owner: '周宁' },
  { key: 'year', title: '年度报告', count: 8, status: 'ready', owner: '林舟' },
  { key: 'archive', title: '归档报告', count: 20, status: 'draft', owner: '周宁' },
];
const pageStyles = `
.workspace-shell { min-height: 100dvh; }
@media(max-width:767px) { .workspace-shell .example-comparison { display: flex; flex-direction: column; } .workspace-shell .example-preview { order: -1; width: 100%; } .workspace-shell .example-source { width: 100%; } .workspace-shell > .bu-app-shell__layout > .bu-app-shell__main { padding-bottom: calc(160px + env(safe-area-inset-bottom)); } }
body { margin: 0; background: #f8fafc; }
.example-field select { box-sizing: border-box; min-width: 44px; max-width: 100%; min-height: 44px; font: inherit; }
.example-toggle { display: flex; align-items: center; gap: 8px; min-height: 44px; }
.example-page { box-sizing: border-box; max-width: 1280px; margin: auto; padding: 32px 24px 64px; font: 16px/1.5 system-ui, sans-serif; }
.example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; }
.example-header h1 { margin: 16px 0 8px; font-size: 32px; } .example-description { color: #475569; }
.example-panel { padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: white; min-width: 0; }
.example-comparison { display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); gap: 24px; align-items: start; }
.example-source { box-sizing: border-box; max-width: 100%; margin: 0; padding: 16px; overflow: auto; color: #e2e8f0; background: #0f172a; border-radius: 8px; font: 14px/1.6 ui-monospace, monospace; }
.example-preview { min-width: 0; } .example-field { display: grid; gap: 8px; min-width: 0; } .example-result { overflow-wrap: anywhere; }
@media (max-width: 760px) { .example-page { padding: 24px 16px; } .example-panel { padding: 16px; } .example-comparison { grid-template-columns: minmax(0, 1fr); } }
`;

function Example() {
  const [destination,setDestination]=useState('reports'),[sheet,setSheet]=useState(false),[notice,setNotice]=useState('');
  const destinations=[{key:'reports',label:'报告',href:'#reports'},{key:'settings',label:'设置',href:'#settings'},{key:'help',label:'帮助',href:'#help'}];
  const navigate=(key:string,event:{preventDefault:()=>void})=>{event.preventDefault();setDestination(key);};
  const [reports, setReports] = useState(initial), [query, setQuery] = useState(''), [applied, setApplied] = useState(''), [status, setStatus] = useState('');
  const [sort, setSort] = useState<DataTableSort[]>([]), [selected, setSelected] = useState<string[]>([]), [page, setPage] = useState(1);
  const [detailKey, setDetailKey] = useState<string | null>(null), [editing, setEditing] = useState(false), [draft, setDraft] = useState(''), [draftStatus, setDraftStatus] = useState<Report['status']>('ready');
  const [errors, setErrors] = useState<FormError[]>([]), [proposed, setProposed] = useState<{ title: string; status: Report['status'] } | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]), serial = useRef(0);
  const detail = reports.find(row => row.key === detailKey);
  const active: ActiveFilter[] = [
    ...(applied ? [{ key: 'query', label: '名称', displayValue: applied }] : []),
    ...(status ? [{ key: 'status', label: '状态', displayValue: status === 'ready' ? '已就绪' : '草稿' }] : []),
  ];
  const filtered = reports.filter(row => row.title.includes(applied) && (!status || row.status === status));
  const ordered = [...filtered].sort((a, b) => sort[0] ? (a.count - b.count) * (sort[0].direction === 'asc' ? 1 : -1) : 0);
  const columns: DataTableColumn<Report>[] = [
    { key: 'title', title: '名称', field: 'title', rowHeader: true },
    { key: 'count', title: '条数', field: 'count', sortable: true },
    { key: 'open', title: '操作', renderCell: row => <Button variant="ghost" aria-label={`查看 ${row.title}`} onClick={() => setDetailKey(row.key)}>查看</Button> },
  ];
  return <AppShell title="报告工作台" className="workspace-shell" data-bu-theme="light" navigation={<NavList label="工作台导航" items={destinations} currentKey={destination} onNavigate={navigate} />} mobileNavigation="slot" mobileNavigationContent={<BottomNav label="工作台底部导航" items={destinations} currentKey={destination} onNavigate={navigate} />}><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header"><h1>报告工作台</h1><p className="example-description">筛选、阅读和编辑报告；本例的修改仅保留到本次页面关闭。</p></header>
    <Button variant="outline" onClick={()=>setSheet(true)}>更多工作台操作</Button><p role="status">{notice}</p><div hidden={destination!=='reports'}><section className="example-panel" aria-label="报告管理流程"><div className="example-comparison">
      <pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{`<DataListPanel title="报告管理" rows={pageRows} columns={columns}
  filters={<FilterBar query={query} onQueryChange={setQuery}
    onSearch={applySearch} activeFilters={active} … />}
  page={page} pageSize={2} total={filtered.length}
  onPageChange={setPage} sort={sort} onSortChange={setSort}
  selectionMode="multiple" selectedKeys={selected}
  onSelectionChange={setSelected} />

<Drawer title="报告详情" open={detailKey !== null} …>
  <DetailPanel title={report.title} sections={sections} … />
  <Dialog title="编辑报告" open={editing} …>
    <EditFormPanel title="报告信息" onValuesSubmit={reviewSave}>
      <Input name="title" value={draft} … />
    </EditFormPanel>
    <ConfirmDialog title="保存报告修改" onConfirm={saveLocally} … />
  </Dialog>
</Drawer>
<ToastRegion items={toasts} onDismiss={removeToast} />`}</code></pre>
      <div className="example-preview"><DataListPanel title="报告管理" subtitle="选择和分页由业务 key 协调" rows={ordered.slice((page - 1) * 2, page * 2)} columns={columns}
        page={page} pageSize={2} total={filtered.length} onPageChange={setPage} sort={sort} onSortChange={next => { setSort(next); setPage(1); }}
        selectionMode="multiple" selectedKeys={selected} onSelectionChange={setSelected} getRowLabel={row => row.title}
        emptyDescription="尝试移除筛选条件。" filters={<FilterBar label="报告筛选" query={query} onQueryChange={setQuery} searchLabel="搜索报告"
          onSearch={value => { setApplied(value.trim()); setPage(1); }} activeFilters={active}
          onRemoveFilter={key => { if (key === 'query') { setQuery(''); setApplied(''); } else setStatus(''); setPage(1); }}
          onClear={() => { setQuery(''); setApplied(''); setStatus(''); setPage(1); }}
          filters={<label className="example-field">报告状态<select value={status} onChange={event => { setStatus(event.currentTarget.value); setPage(1); }}><option value="">全部</option><option value="ready">已就绪</option><option value="draft">草稿</option></select></label>} />} />
        <p className="example-result" data-testid="workflow-selection">已选 {selected.length} 份报告</p>
        <ToastRegion label="报告操作结果" position="inline" items={toasts} onDismiss={key => setToasts(items => items.filter(item => item.key !== key))} />
      </div></div></section>
    <Drawer title="报告详情" open={detail !== undefined} onOpenChange={next => { if (!next && !editing) setDetailKey(null); }} closeOnEscape={!editing} showCloseButton={!editing}>
      {detail && <><DetailPanel title={detail.title} subtitle="本地报告详情" sections={[
        { key: 'basic', title: '基本信息', items: [{ key: 'title', label: '名称', value: detail.title }, { key: 'owner', label: '负责人', value: detail.owner }] },
        { key: 'data', title: '数据状态', items: [{ key: 'count', label: '条数', value: detail.count }, { key: 'status', label: '状态', value: detail.status === 'ready' ? '已就绪' : '草稿' }] },
      ]} actions={<Button onClick={() => { setDraft(detail.title); setDraftStatus(detail.status); setErrors([]); setEditing(true); }}>编辑报告</Button>} />
        <Dialog title="编辑报告" open={editing} onOpenChange={next => { if (!next && proposed === null) setEditing(false); }} closeOnEscape={proposed === null} showCloseButton={proposed === null}>
          <EditFormPanel title="报告信息" headingLevel={3} errorSummary={errors} submitLabel="检查并保存" onCancel={() => setEditing(false)} onValuesSubmit={values => {
            const title = String(values.get('title') ?? '').trim(), state = values.get('status');
            if (!title) { setErrors([{ fieldId: 'workflow-title', message: '请填写报告名称' }]); return; }
            setErrors([]); setProposed({ title, status: state === 'ready' ? 'ready' : 'draft' });
          }}>
            <label className="example-field" htmlFor="workflow-title">报告名称<Input id="workflow-title" name="title" value={draft} onChange={event => setDraft(event.currentTarget.value)} required /></label>
            <label className="example-field">报告状态<select name="status" value={draftStatus} onChange={event => setDraftStatus(event.currentTarget.value === 'ready' ? 'ready' : 'draft')}><option value="ready">已就绪</option><option value="draft">草稿</option></select></label>
          </EditFormPanel>
          <ConfirmDialog title="保存报告修改" message={`确认保存“${proposed?.title ?? draft}”的修改？`} confirmLabel="确认保存" open={proposed !== null}
            onOpenChange={next => { if (!next) setProposed(null); }} onConfirm={() => {
              if (!proposed) return;
              setReports(items => items.map(row => row.key === detail.key ? { ...row, ...proposed } : row));
              setToasts(items => [...items, { key: `saved-${++serial.current}`, severity: 'success', message: `已保存：${proposed.title}`, durationMs: 0 }]);
              setProposed(null); setEditing(false);
            }} />
        </Dialog></>}
    </Drawer>
    </div><section hidden={destination!=='settings'} aria-label="偏好设置"><h2>偏好设置</h2><label>工作台备注 <Input aria-label="工作台备注" defaultValue="保留本地草稿" /></label></section><section hidden={destination!=='help'} aria-label="工作台帮助"><h2>工作台帮助</h2><p>报告修改仅在当前页面有效，可以切换导航后继续编辑。</p></section>
    <ActionSheet title="工作台操作" open={sheet} onOpenChange={setSheet} actions={[{key:'refresh',label:'刷新提示'},{key:'help',label:'查看帮助'}]} onAction={key=>{if(key==='help')setDestination('help');setNotice(key==='help'?'已打开帮助':'本地报告已就绪');}} />
  </AppShell>;
}
const root = document.getElementById('root');
if (!root) throw new Error('报告流程示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
