/**
 * 用途：用原生表格阅读报告明细、保留行内草稿，并查看过宽的归档标识。
 * 运行：在仓库根执行 pnpm examples:build 后打开 examples/html/table.html，或执行 pnpm demo 后访问 /table。
 * 前置：项目已声明的 Node、pnpm、React 和现代浏览器。
 * 预期：PC/PAD/手机先呈现可操作表格，按需展开使用代码。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Table, type TableColumn } from 'block-ui/table';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';
import 'block-ui/button/style.css';
import 'block-ui/input/style.css';
import 'block-ui/table/style.css';
import 'block-ui/theme.css';

const pageStyles = `
body { margin: 0; background: #f8fafc; }
.example-page {
  box-sizing: border-box;
  inline-size: min(1120px, calc(100% - 64px));
  margin-inline: auto;
  padding-block: 24px 48px;
  background: transparent;
  font: 14px/1.5 "Avenir Next", "PingFang SC", "Microsoft YaHei", sans-serif;
}
.example-back {
  display: inline-flex;
  align-items: center;
  min-block-size: 44px;
  color: var(--bu-primary-text);
  text-decoration: none;
}
.example-back:hover { text-decoration: underline; }
.example-page h1 { margin: 16px 0 24px; font-size: 36px; font-weight: 650; line-height: 1.25; }
.example-panels { display: grid; gap: 24px; }
.example-panel {
  min-inline-size: 0;
  padding: 20px;
  background: var(--bu-surface);
  border: 1px solid #e2e8f0;
  border-radius: var(--bu-radius-lg);
}
.example-panel h2 { margin: 0 0 12px; font-size: 20px; font-weight: 650; }
.example-preview { min-inline-size: 0; overflow-wrap: anywhere; }
.example-preview .bu-table { font-size: inherit; }
.example-preview .example-row-action { min-inline-size: 44px; min-block-size: 44px; padding-inline: 8px; white-space: nowrap; }
.example-caption {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.example-source { margin-block-start: 12px; }
.example-source summary {
  box-sizing: border-box;
  min-block-size: 44px;
  padding-block: 12px;
  color: #244475;
  cursor: pointer;
}
.example-source pre {
  margin: 0;
  padding: 16px;
  overflow: auto;
  border-radius: 8px;
  background: var(--bu-filled);
  font: 12px/1.65 ui-monospace, monospace;
}
.example-source :is(summary, pre):focus-visible { outline: 2px solid var(--bu-focus); outline-offset: 2px; }
.example-result { margin: 12px 0 0; color: var(--bu-muted); }
.example-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-block-start: 12px; }
@media (max-width: 920px) { .example-page { inline-size: calc(100% - 48px); } }
@media (max-width: 640px) {
  .example-page { inline-size: calc(100% - 24px); padding-block: 12px 32px; }
  .example-page h1 { margin-block: 8px 16px; font-size: 28px; }
  .example-panel { padding: 12px; }
  .example-preview .bu-table { --bu-table-cell-padding: 6px; }
}
`;

function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <>
    <div className="example-preview">{children}</div>
    <details className="example-source">
      <summary>查看 React 用法</summary>
      <pre tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre>
    </details>
  </>;
}

type Report = { key: string; title: string; count: number; owner: string | null };
const reports: Report[] = [
  { key: 'month', title: '月度报告', count: 0, owner: null },
  { key: 'quarter', title: '季度报告', count: 12, owner: '研究团队' },
];
const readingColumns: TableColumn<Report>[] = [
  { key: 'title', title: '报告', field: 'title', rowHeader: true },
  { key: 'count', title: '条数', field: 'count', align: 'end' },
  { key: 'owner', title: '负责人', field: 'owner' },
];
const editColumns: TableColumn<Report>[] = [
  { key: 'title', title: '报告', field: 'title', rowHeader: true },
  {
    key: 'draft', title: '草稿标题',
    renderCell: row => <Input aria-label={'表格草稿-' + row.key} defaultValue={row.title} />,
  },
];
const wideRows = [{ key: 'archive', title: '已确认的长期归档报告', identifier: 'archive-2026-'.repeat(8) }];
const wideColumns: TableColumn<typeof wideRows[number]>[] = [
  { key: 'title', title: '报告', field: 'title', rowHeader: true },
  { key: 'identifier', title: '完整归档标识', field: 'identifier', wrap: false },
];
const tableParts = { caption: 'example-caption' };
const archiveScrollStyle = { maxHeight: 260 };

function Example() {
  const [opened, setOpened] = useState('尚未选择');
  const [drafts, setDrafts] = useState(reports);
  const [scrollable, setScrollable] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const columns: TableColumn<Report>[] = [...readingColumns, {
    key: 'open', title: '操作',
    renderCell: row => <Button className="example-row-action" variant="ghost" aria-label={'打开' + row.title}
      onClick={() => setOpened(row.title)}>打开</Button>,
  }];

  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style>
    <a className="example-back" href="./index.html">← 全部组件</a>
    <h1>表格</h1>
    <div className="example-panels">
      <section className="example-panel">
        <h2>报告明细</h2>
        <Preview code={`<Table caption="报告明细" rows={reports} columns={columns} />`}>
          <Table caption="报告明细" scrollLabel="报告明细滚动区域" rows={reports} columns={columns} partClassNames={tableParts} />
          <p className="example-result" role="status">当前阅读：{opened}</p>
        </Preview>
      </section>
      <section className="example-panel">
        <h2>行内草稿</h2>
        <Preview code={`<Table caption="待编辑报告" rows={drafts} columns={editColumns}
  scrollable={scrollable} />
<Button onClick={() => setDrafts(rows => [...rows].reverse())}>反转报告顺序</Button>
<Button onClick={() => setScrollable(value => !value)}>切换滚动方式</Button>`}>
          <Table caption="待编辑报告" scrollLabel="草稿滚动区域" rows={drafts} columns={editColumns}
            scrollable={scrollable} striped getRowProps={row => ({ 'aria-label': row.title })} partClassNames={tableParts} />
          <div className="example-actions">
            <Button onClick={() => setDrafts(rows => [...rows].reverse())}>反转报告顺序</Button>
            <Button variant="outline" onClick={() => setScrollable(value => !value)}>切换滚动方式</Button>
          </div>
        </Preview>
      </section>
      <section className="example-panel">
        <h2>归档记录</h2>
        <Preview code={`<Table caption="宽内容与空结果" rows={loaded ? wideRows : []}
  columns={wideColumns} emptyContent="尚未载入归档记录"
  scrollLabel="归档横向滚动" stickyHeader />
<Button onClick={() => setLoaded(value => !value)}>载入宽内容</Button>`}>
          <Table caption="宽内容与空结果" scrollLabel="归档横向滚动" rows={loaded ? wideRows : []} columns={wideColumns}
            emptyContent="尚未载入归档记录" stickyHeader scrollStyle={archiveScrollStyle} partClassNames={tableParts} />
          <div className="example-actions">
            <Button onClick={() => setLoaded(value => !value)}>{loaded ? '清空归档记录' : '载入宽内容'}</Button>
          </div>
        </Preview>
      </section>
    </div>
  </main>;
}

const root = document.getElementById('root');
if (!root) throw new Error('Table 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
