/**
 * 用途：在报告列表中筛选、排序、跨页选择并查看详情。
 * 运行：在仓库根执行 pnpm demo 后打开 /data-table，或执行 pnpm examples:build 后打开 examples/html/data-table.html。
 * 前置：项目已声明的 Node、pnpm、React 和现代浏览器。
 * 预期：PC/PAD/手机按表格容器宽度调整列，顶部可切换空态、加载失败和边界数据。
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Badge, type Tone } from 'block-ui/badge';
import { Button } from 'block-ui/button';
import { DataTable, type DataTableColumn, type DataTableSort } from 'block-ui/data-table';
import { Dialog } from 'block-ui/dialog';
import { Input } from 'block-ui/input';
import { Skeleton } from 'block-ui/skeleton';
import 'block-ui/badge/style.css';
import 'block-ui/data-table/style.css';
import 'block-ui/dialog/style.css';
import 'block-ui/input/style.css';
import 'block-ui/skeleton/style.css';
import 'block-ui/theme.css';

const pageStyles = `
body { margin: 0; }
.report-example {
  --report-canvas: #f8fafc;
  --report-line: #e2e8f0;
  --report-control-line: #7d8da5;
  --report-link: #244475;
  --report-gutter: 32px;
  --report-touch: 44px;
  min-block-size: 100vh;
  background: var(--report-canvas);
  font: 14px/1.5 "Avenir Next", "PingFang SC", "Microsoft YaHei", sans-serif;
}
.report-example *, .report-example *::before, .report-example *::after { box-sizing: border-box; }
.report-frame {
  inline-size: min(1120px, calc(100% - 2 * var(--report-gutter)));
  margin-inline: auto;
}
.report-top { border-block-end: 1px solid var(--report-line); background: var(--bu-surface); }
.report-top .report-frame {
  min-block-size: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.report-brand, .report-preview {
  display: flex;
  align-items: center;
  gap: 12px;
  white-space: nowrap;
}
.report-brand a {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-block-size: var(--report-touch);
  color: inherit;
  font-size: 16px;
  font-weight: 700;
  text-decoration: none;
}
.report-brand a:hover { color: var(--bu-primary-text); }
.report-mark {
  position: relative;
  inline-size: 28px;
  block-size: 28px;
  border-radius: 8px;
  background: var(--bu-primary-solid);
}
.report-mark::after {
  content: "";
  position: absolute;
  inset: 7px 6px;
  border: 1px solid var(--bu-surface);
  border-radius: 2px;
  background: linear-gradient(var(--bu-surface), var(--bu-surface)) 0 4px / 100% 1px no-repeat,
              linear-gradient(var(--bu-surface), var(--bu-surface)) 4px 0 / 1px 100% no-repeat;
}
.report-component {
  color: var(--bu-muted);
  padding-inline-start: 12px;
  border-inline-start: 1px solid var(--report-line);
}
.report-preview > label { color: var(--bu-muted); font-size: 12px; }
.report-main { padding-block: 40px 48px; }
.report-main h1 { margin: 0 0 24px; font-size: 36px; font-weight: 650; line-height: 1.25; }
.report-panel {
  background: var(--bu-surface);
  border: 1px solid var(--report-line);
  border-radius: var(--bu-radius-lg);
}
.report-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
}
.report-search, .report-select { position: relative; }
.report-search { inline-size: min(320px, 100%); }
.report-search .bu-input {
  --bu-input-border: var(--report-control-line);
  min-block-size: var(--report-touch);
  padding-inline: 40px 12px;
}
.report-search-icon {
  position: absolute;
  inset-inline-start: 16px;
  inset-block-start: 50%;
  inline-size: 12px;
  block-size: 12px;
  border: 1.5px solid var(--bu-muted);
  border-radius: 50%;
  transform: translateY(-60%);
  pointer-events: none;
}
.report-search-icon::after {
  content: "";
  position: absolute;
  inset-inline-end: -5px;
  inset-block-end: -2px;
  inline-size: 6px;
  border-block-end: 1.5px solid var(--bu-muted);
  transform: rotate(45deg);
}
.report-select select {
  display: block;
  appearance: none;
  min-block-size: var(--report-touch);
  padding: 0 32px 0 12px;
  border: 1px solid var(--report-control-line);
  border-radius: 8px;
  color: inherit;
  background: var(--bu-surface);
  font: inherit;
  cursor: pointer;
}
.report-select select:disabled {
  color: var(--bu-muted);
  background: var(--report-canvas);
  cursor: default;
}
.report-select::after, .report-chevron {
  inline-size: 8px;
  block-size: 8px;
  border-inline-end: 1.5px solid currentColor;
  border-block-end: 1.5px solid currentColor;
}
.report-select::after {
  content: "";
  position: absolute;
  inset-block-start: 50%;
  inset-inline-end: 12px;
  color: var(--bu-muted);
  transform: translateY(-75%) rotate(45deg);
  pointer-events: none;
}
.report-example :is(a, select, summary, pre, .report-open):focus-visible {
  outline: 2px solid var(--bu-focus);
  outline-offset: 2px;
}
.report-selection {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-inline-start: auto;
  white-space: nowrap;
  color: var(--bu-primary-text);
  font-weight: 600;
}
.report-selection .bu-button {
  min-inline-size: var(--report-touch);
  min-block-size: var(--report-touch);
  padding-inline: 8px;
}
.report-sr-only {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.report-panel .report-table {
  --bu-table-cell-padding: 4px 20px;
  --bu-table-border: var(--report-line);
  table-layout: fixed;
  font-size: 14px;
}
.report-table > thead > tr > .bu-table__cell { block-size: 48px; padding-block: 0; font-size: 12px; }
.report-table > tbody > .bu-table__row { block-size: 60px; }
.report-table > tbody > .bu-table__row:not([data-selected]):focus-within > .bu-table__cell {
  background: var(--report-canvas);
}
@media (hover: hover) {
  .report-table > tbody > .bu-table__row:not([data-selected]):hover > .bu-table__cell {
    background: var(--report-canvas);
  }
}
.report-table > tbody > .bu-table__row[data-selected] > td:first-child { box-shadow: inset 3px 0 var(--bu-primary-solid); }
.report-open {
  display: inline-flex;
  flex-direction: column;
  align-items: start;
  justify-content: center;
  min-inline-size: var(--report-touch);
  max-inline-size: 100%;
  min-block-size: var(--report-touch);
  padding: 4px 0;
  border: 0;
  border-radius: var(--bu-radius-sm);
  background: transparent;
  color: var(--report-link);
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.report-name {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  overflow-wrap: anywhere;
  font-size: 16px;
  font-weight: 650;
  line-height: 1.35;
}
.report-open:hover .report-name { color: var(--bu-primary-text); text-decoration: underline; text-underline-offset: 3px; }
.report-id {
  max-inline-size: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 500;
}
.report-id, .report-secondary { color: var(--bu-muted); }
.report-count { font-weight: 600; }
.report-table .report-tag {
  gap: 4px;
  min-block-size: 24px;
  padding-inline: 8px;
  font-weight: 650;
  white-space: nowrap;
}
.report-tag::before {
  content: "";
  flex: none;
  inline-size: 6px;
  block-size: 6px;
  border-radius: 50%;
  background: currentColor;
}
.report-panel[data-layout="tablet"] .report-table { --bu-table-cell-padding: 4px 16px; }
.report-panel[data-layout="phone"] .report-table { --bu-table-cell-padding: 4px 8px; }
.report-panel[data-layout="phone"] .bu-data-table__selection-heading { inline-size: var(--report-touch); }
.report-panel[data-layout="phone"] .report-table .report-tag { padding-inline: 4px; }
.report-panel[data-layout="phone"] .report-table .bu-table__row > th,
.report-panel[data-layout="phone"] .report-table .report-title-heading { padding-inline-start: 4px; }
.report-table[aria-busy="true"] > tbody { display: none; }
.report-state {
  display: grid;
  justify-items: center;
  align-content: center;
  min-block-size: 224px;
  gap: 12px;
  padding: 24px;
  text-align: center;
}
.report-table > tbody > tr:has(> td > .report-state) > td { padding: 0; }
.report-state p { margin: 0; font-size: 16px; font-weight: 650; }
.report-error { color: var(--bu-danger-text); }
.report-state .bu-button { min-block-size: var(--report-touch); }
.report-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  min-block-size: 68px;
  gap: 8px;
  padding: 8px 20px;
  color: var(--bu-muted);
  font-variant-numeric: tabular-nums;
}
.report-footer p, .report-detail dl, .report-detail dd { margin: 0; }
.report-pager { display: flex; align-items: center; gap: 12px; white-space: nowrap; }
.report-pager .bu-button {
  --bu-button-border: var(--report-line);
  --bu-button-fg: var(--bu-muted);
  --bu-button-hover-bg: var(--bu-primary-soft);
  --bu-button-hover-shadow: none;
  inline-size: var(--report-touch);
  min-block-size: var(--report-touch);
  padding: 0;
}
.report-pager .bu-button[aria-disabled="true"] {
  --bu-button-hover-bg: transparent;
  --bu-button-fg: var(--bu-disabled-fg);
  cursor: default;
}
.report-chevron { display: block; transform: rotate(-45deg); }
.report-chevron.back { transform: rotate(135deg); }
.report-usage { margin-block-start: 16px; }
.report-usage summary { min-block-size: var(--report-touch); padding: 12px 4px; color: var(--report-link); cursor: pointer; }
.report-usage pre {
  margin: 0;
  padding: 16px;
  overflow: auto;
  border: 1px solid var(--report-line);
  border-radius: 8px;
  background: var(--bu-surface);
  font: 12px/1.65 ui-monospace, monospace;
}
.report-detail.bu-dialog {
  --bu-dialog-border: var(--report-line);
  --bu-dialog-radius: var(--bu-radius-lg);
  --bu-dialog-overlay: rgb(15 23 42 / 36%);
}
.report-detail .bu-dialog__title { font-size: 24px; line-height: 1.35; }
.report-detail .bu-icon-button { min-inline-size: var(--report-touch); min-block-size: var(--report-touch); }
.report-detail dl { display: grid; gap: 12px; padding-block-start: 16px; border-block-start: 1px solid var(--report-line); }
.report-detail dl > div { display: grid; grid-template-columns: 80px minmax(0, 1fr); gap: 8px; }
.report-detail dt { color: var(--bu-muted); }
@media (max-width: 920px) { .report-example { --report-gutter: 24px; } }
@media (max-width: 640px) {
  .report-example { --report-gutter: 12px; }
  .report-top .report-frame { min-block-size: 56px; }
  .report-brand, .report-brand a, .report-preview { gap: 8px; }
  .report-component { display: none; }
  .report-main { padding-block: 24px 32px; }
  .report-main h1 { margin-block-end: 16px; font-size: 28px; }
  .report-toolbar { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 8px; padding: 12px; }
  .report-search { inline-size: 100%; grid-column: 1 / -1; }
  .report-toolbar :is(input, select) { font-size: 16px; }
  .report-selection { font-size: 12px; gap: 0; }
  .report-footer { padding-inline: 12px; font-size: 12px; }
  .report-detail.bu-dialog { inset-block: auto 0; inline-size: 100%; max-inline-size: 100%; margin: 0; border-end-start-radius: 0; border-end-end-radius: 0; }
}
`;

const statusLabels = { published: '已发布', review: '待审核', draft: '草稿', archived: '已归档' };
type ReportStatus = keyof typeof statusLabels;
const statusTones: Record<ReportStatus, Tone> = { published: 'success', review: 'warning', draft: 'primary', archived: 'neutral' };

type Report = { key: string; title: string; status: ReportStatus; owner: string | null; count: number; updated: string };
type Layout = 'wide' | 'tablet' | 'phone';
const previews = { ready: '有数据', empty: '空列表', loading: '加载中', error: '加载失败', boundary: '边界数据' };
type Preview = keyof typeof previews;

const samples: readonly [string, string, ReportStatus, string, number, string][] = [
  ['RPT-1042', '月度经营报告', 'published', '陈悦', 1248, '2026-11-17'],
  ['RPT-1041', '华东销售周报', 'review', '周宁', 386, '2026-11-16'],
  ['RPT-1040', '渠道转化分析', 'published', '林嘉', 962, '2026-11-15'],
  ['RPT-1039', '季度预算执行报告', 'draft', '许言', 0, '2026-11-14'],
  ['RPT-1038', '客服质量复盘', 'published', '赵一帆', 214, '2026-11-13'],
  ['RPT-1037', '用户留存分析', 'review', '林嘉', 2830, '2026-11-12'],
  ['RPT-1036', '供应商对账明细', 'archived', '陈悦', 78, '2026-11-11'],
  ['RPT-1035', '存货周转分析', 'published', '周宁', 563, '2026-11-10'],
  ['RPT-1034', '重点客户跟进', 'draft', '赵一帆', 15, '2026-11-09'],
  ['RPT-1033', '商品毛利分析', 'published', '许言', 1640, '2026-11-08'],
  ['RPT-1032', '门店巡检汇总', 'review', '周宁', 104, '2026-11-07'],
  ['RPT-1031', '费用报销月报', 'archived', '陈悦', 309, '2026-11-06'],
  ['RPT-1030', '内容运营周报', 'published', '林嘉', 472, '2026-11-05'],
];
const reports: Report[] = samples.map(([key, title, status, owner, count, updated]) => ({ key, title, status, owner, count, updated }));
const boundaryReports: Report[] = [{
  key: 'RPT-3000',
  title: '跨区域渠道联营项目与重点客户转化、留存以及供应链履约异常情况核对报告',
  status: 'review', owner: null, count: 12840, updated: '2026-11-17',
}, ...Array.from({ length: 999 }, (_, index) => ({
  ...reports[index % reports.length]!, key: 'RPT-' + (2999 - index),
}))];

const number = new Intl.NumberFormat('zh-CN');
const pageSize = 8;
const loadingLabel = '正在加载报告…';
const errorLabel = '报告加载失败';
const noMatchLabel = '没有符合条件的报告';

function reportColumns(layout: Layout, onOpen: (report: Report) => void): DataTableColumn<Report>[] {
  const columns: DataTableColumn<Report>[] = [
    {
      key: 'title', title: '报告名称', rowHeader: true, headerProps: { className: 'report-title-heading' },
      renderCell: report => (
        <button className="report-open" type="button" aria-label={'查看 ' + report.title} onClick={() => onOpen(report)}>
          <span className="report-name">{report.title}</span>
          <span className="report-id">
            {report.key}{layout === 'tablet' && ' · ' + (report.owner ?? '—')}
          </span>
        </button>
      ),
    },
    {
      key: 'status', title: '状态', width: layout === 'phone' ? 72 : 128,
      renderCell: report => <Badge className="report-tag" tone={statusTones[report.status]} text={statusLabels[report.status]} />,
    },
  ];
  if (layout === 'wide') columns.push({
    key: 'owner', title: '负责人', width: 124,
    renderCell: report => <span className="report-secondary">{report.owner ?? '—'}</span>,
  });
  columns.push({
    key: 'count', title: '记录数', width: layout === 'phone' ? 76 : 120, align: 'end', sortable: true, wrap: false,
    renderCell: report => <span className="report-count">{number.format(report.count)}</span>,
  });
  if (layout !== 'phone') columns.push({
    key: 'updated', title: '更新日期', width: 156, wrap: false,
    renderCell: report => <time className="report-secondary" dateTime={report.updated}>{report.updated}</time>,
  });
  return columns;
}

const usage = `import { DataTable } from 'block-ui/data-table'
import 'block-ui/data-table/style.css'

<DataTable
  caption="报告列表"
  columns={columns}
  rows={pageRows}
  sort={sort}
  onSortChange={setSort}
  selectionMode="multiple"
  selectionScope="preserve"
  selectedKeys={selected}
  onSelectionChange={setSelected}
  getRowLabel={row => row.title}
  isRowSelectable={row => row.status !== 'archived'}
/>`;

function StatePanel({ message, action, onAction, error = false }: {
  message: string; action: string; onAction: () => void; error?: boolean;
}) {
  return <div className="report-state">
    <p className={error ? 'report-error' : undefined}>{message}</p>
    <Button onClick={onAction}>{action}</Button>
  </div>;
}

function Example() {
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLSelectElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const [layout, setLayout] = useState<Layout>('wide');
  const [preview, setPreview] = useState<Preview | 'retrying'>('ready');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState<DataTableSort[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<Report | null>(null);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const measure = () => {
      const width = panel.clientWidth;
      setLayout(width <= 640 ? 'phone' : width <= 920 ? 'tablet' : 'wide');
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (preview !== 'retrying') return;
    const timer = window.setTimeout(() => {
      setPreview(current => current === 'retrying' ? 'ready' : current);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [preview]);

  const canBrowse = preview === 'ready' || preview === 'boundary';
  const loading = preview === 'loading' || preview === 'retrying';
  const columns = reportColumns(layout, setDetail);
  const keyword = query.trim().toLowerCase();
  const data = preview === 'boundary' ? boundaryReports : reports;
  const matching = canBrowse ? data.filter(report => {
    const searchable = [report.title, report.key, report.owner ?? ''].join(' ').toLowerCase();
    return (status === 'all' || status === report.status) && searchable.includes(keyword);
  }) : [];
  const ordering = sort[0];
  if (ordering) {
    const direction = ordering.direction === 'asc' ? 1 : -1;
    matching.sort((left, right) => direction * (left.count - right.count));
  }
  const start = (page - 1) * pageSize;
  const pageRows = matching.slice(start, start + pageSize);
  const pageCount = Math.max(1, Math.ceil(matching.length / pageSize));
  const range = '第 ' + number.format(start + 1) + '–' + number.format(start + pageRows.length)
    + ' 项，共 ' + number.format(matching.length) + ' 项';
  const emptyLabel = preview === 'empty' ? '尚无报告' : noMatchLabel;
  const announcement = pageRows.length ? range : loading ? loadingLabel : preview === 'error' ? errorLabel : emptyLabel;

  function resetFilters() {
    setQuery('');
    setStatus('all');
    setPage(1);
  }

  function changePreview(next: Preview) {
    setPreview(next);
    setSort([]);
    setSelected([]);
    resetFilters();
  }

  function clearSelection() {
    setSelected([]);
    const selectPage = tableRef.current?.querySelector<HTMLInputElement>('thead input:not(:disabled)');
    (selectPage ?? searchRef.current)?.focus();
  }

  function recoverEmpty() {
    if (preview === 'empty') {
      changePreview('ready');
      previewRef.current?.focus();
      return;
    }
    resetFilters();
    searchRef.current?.focus();
  }

  function retry() {
    setPreview('retrying');
    previewRef.current?.focus();
  }

  return <div className="report-example" data-bu-theme="light">
    <style>{pageStyles}</style>
    <header className="report-top">
      <div className="report-frame">
        <div className="report-brand">
          <a href="./index.html" aria-label="返回组件示例目录"><span className="report-mark" aria-hidden="true" />Block UI</a>
          <span className="report-component">DataTable</span>
        </div>
        <div className="report-preview">
          <label htmlFor="report-preview">状态预览</label>
          <div className="report-select">
            <select id="report-preview" ref={previewRef} value={loading ? 'loading' : preview}
              onChange={event => changePreview(event.currentTarget.value as Preview)}>
              {Object.entries(previews).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
        </div>
      </div>
    </header>

    <main className="report-frame report-main">
      <h1>报告列表</h1>
      <div className="report-panel" data-layout={layout} ref={panelRef}>
        <div className="report-toolbar">
          <div className="report-search">
            <span className="report-search-icon" aria-hidden="true" />
            <Input type="search" ref={searchRef} aria-label="搜索报告" placeholder="搜索名称、编号或负责人"
              autoComplete="off" value={query} disabled={!canBrowse}
              onChange={event => { setQuery(event.currentTarget.value); setPage(1); }} />
          </div>
          <div className="report-select">
            <select aria-label="筛选报告状态" value={status} disabled={!canBrowse}
              onChange={event => { setStatus(event.currentTarget.value); setPage(1); }}>
              <option value="all">全部状态</option>
              {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div className="report-selection">
            <span role="status">{selected.length > 0 ? '已选 ' + number.format(selected.length) + ' 项' : ''}</span>
            {selected.length > 0 && <Button variant="ghost" aria-label="清除选择" onClick={clearSelection}>清除</Button>}
          </div>
        </div>

        <p className="report-sr-only" role="status">{announcement}</p>
        <DataTable ref={tableRef} className="report-table" caption="报告列表" partClassNames={{ caption: 'report-sr-only' }}
          rows={pageRows} columns={columns} disabled={!canBrowse || pageRows.length === 0}
          scrollable={false} loadState={loading ? 'loading' : preview === 'error' ? 'error' : 'idle'}
          sort={sort} onSortChange={next => { setSort(next); setPage(1); }}
          selectionMode="multiple" selectionScope="preserve" selectedKeys={selected} onSelectionChange={setSelected}
          getRowLabel={report => report.title} isRowSelectable={report => report.status !== 'archived'}
          emptyContent={<StatePanel message={emptyLabel} action={preview === 'empty' ? '查看示例数据' : '清除筛选'} onAction={recoverEmpty} />}
          errorContent={<StatePanel message={errorLabel} action="重试" onAction={retry} error />} />
        {loading && <div className="report-state">
          <Skeleton shape="rect" height={32} animated={false} />
          <Skeleton shape="rect" height={32} animated={false} />
          <Skeleton shape="rect" width="75%" height={32} animated={false} />
          <p>{loadingLabel}</p>
        </div>}

        {pageRows.length > 0 && <footer className="report-footer">
          <p>{range}</p>
          {pageCount > 1 && <nav className="report-pager" aria-label="报告分页">
            <Button variant="outline" aria-label="上一页" aria-disabled={page === 1}
              onClick={() => setPage(value => Math.max(1, value - 1))}>
              <span className="report-chevron back" aria-hidden="true" />
            </Button>
            <span>{page} / {pageCount}</span>
            <Button variant="outline" aria-label="下一页" aria-disabled={page === pageCount}
              onClick={() => setPage(value => Math.min(pageCount, value + 1))}>
              <span className="report-chevron" aria-hidden="true" />
            </Button>
          </nav>}
        </footer>}
      </div>

      <details className="report-usage">
        <summary>查看 React 接入示意</summary>
        <pre tabIndex={0} aria-label="DataTable 接入示意"><code>{usage}</code></pre>
      </details>
    </main>

    <Dialog className="report-detail" title={detail?.title ?? '报告详情'} closeLabel="关闭报告详情"
      open={detail !== null} onOpenChange={open => { if (!open) setDetail(null); }}>
      {detail && <dl>
        <div><dt>报告编号</dt><dd>{detail.key}</dd></div>
        <div><dt>状态</dt><dd>{statusLabels[detail.status]}</dd></div>
        <div><dt>负责人</dt><dd>{detail.owner ?? '—'}</dd></div>
        <div><dt>记录数</dt><dd>{number.format(detail.count)}</dd></div>
        <div><dt>更新日期</dt><dd><time dateTime={detail.updated}>{detail.updated}</time></dd></div>
      </dl>}
    </Dialog>
  </div>;
}

const root = document.getElementById('root');
if (!root) throw new Error('DataTable 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
