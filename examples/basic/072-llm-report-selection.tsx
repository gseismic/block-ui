// 用同一份模拟 LLM 输出展示报告并生成选择项，把用户选择交给宿主。
// 在仓库根运行 pnpm demo，打开终端地址下的 /llm-report-selection。
// 运行 pnpm examples:build 后，可独立打开 examples/html/llm-report-selection.html。
// 表格和卡片使用相同数据，切换时保留已选项，提交后显示报告 ID。
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button } from 'block-ui/button';
import 'block-ui/button/style.css';
import { DataTable } from 'block-ui/data-table';
import 'block-ui/data-table/style.css';
import { DataTableCards } from 'block-ui/data-table/cards';
import 'block-ui/data-table/cards/style.css';
import { parseDataTableData, type DataTableData } from 'block-ui/data-table/protocol';
import { Form } from 'block-ui/form';
import 'block-ui/form/style.css';
import { RadioGroup, type RadioGroupItem } from 'block-ui/radio-group';
import 'block-ui/radio-group/style.css';
import { Textarea } from 'block-ui/textarea';
import 'block-ui/textarea/style.css';

const exampleJson = JSON.stringify({
  caption: '待分析的报告',
  columns: [
    { key: 'name', title: '报告', field: 'name' },
    { key: 'summary', title: '分析重点', field: 'summary' },
    { key: 'records', title: '记录数', field: 'count' },
  ],
  rows: [
    { key: 'monthly', name: '月度经营报告', summary: '收入变动与预算差异', count: 96 },
    { key: 'inventory', name: '存货周转分析', summary: '核对库存和滞销项目', count: 0 },
    { key: 'channels', name: '渠道转化报告', summary: '比较各渠道的转化率', count: null },
  ],
}, null, 2);

type ReportModel = { data: DataTableData; options: RadioGroupItem[] } | { error: string };
type ReportSelection = { reportId: string };

function readReports(json: string): ReportModel {
  try {
    const input: unknown = JSON.parse(json);
    const data = parseDataTableData(input);
    const options = data.rows.map(({ key, name }, index) => {
      if (typeof name !== 'string' || !name.trim()) {
        throw new TypeError(`rows[${index}].name 必须是非空文本。`);
      }
      return { key, label: name };
    });
    return { data, options };
  } catch (error) {
    if (error instanceof SyntaxError) return { error: 'JSON 格式无效。请检查引号、逗号和括号。' };
    return { error: error instanceof Error ? error.message : '无法读取报告数据。' };
  }
}

const pageStyles = `
  body { margin: 0; background: #f6f8fc; }
  .llm-report-example { box-sizing: border-box; max-width: 72rem; margin-inline: auto; padding: 1.25rem clamp(1rem, 3vw, 2rem) 3rem; color: #0f172a; font: 1rem/1.5 system-ui, sans-serif; }
  .llm-report-back { display: inline-flex; align-items: center; min-height: 44px; color: #334155; text-underline-offset: 4px; }
  .llm-report-example h1 { margin: 0.5rem 0 1.25rem; font-size: clamp(1.75rem, 4vw, 2.5rem); line-height: 1.2; }
  .llm-report-layout { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); align-items: start; gap: 1rem; }
  .llm-report-panel { display: grid; min-width: 0; gap: 1rem; padding: clamp(0.875rem, 2vw, 1.25rem); border: 1px solid #dbe1e8; border-radius: 12px; background: #fff; }
  .llm-report-panel h2 { margin: 0; font-size: 1.125rem; }
  .llm-report-heading { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; }
  .llm-report-views { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .llm-report-panel button { min-block-size: 44px; justify-self: start; }
  .llm-report-json { font: 0.875rem/1.5 ui-monospace, monospace; }
  .llm-report-error { margin: 0; color: #991b1b; overflow-wrap: anywhere; }
  .llm-report-submit { padding-block-start: 1rem; border-block-start: 1px solid #dbe1e8; }
  .llm-report-result:not(:empty) { display: grid; gap: 0.25rem; padding: 0.75rem; border-radius: 8px; background: #eff6ff; color: #1e3a8a; overflow-wrap: anywhere; }
  @media (max-width: 880px) { .llm-report-layout { grid-template-columns: minmax(0, 1fr); } }
`;

function Example() {
  const [model, setModel] = useState(() => readReports(exampleJson));
  const [view, setView] = useState<'table' | 'cards'>('table');
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<ReportSelection | null>(null);
  const invalid = 'error' in model;

  function applyJson(values: FormData) {
    const json = values.get('json');
    if (typeof json !== 'string') return;
    setModel(readReports(json));
    setSelected(null);
    setResult(null);
  }

  function submitReport(values: FormData) {
    const reportId = values.get('reportId');
    if (!invalid && typeof reportId === 'string' && model.options.some(option => option.key === reportId)) {
      setResult({ reportId });
    }
  }

  const emptyContent = '当前没有可分析的报告。';
  return <main className="llm-report-example">
    <style>{pageStyles}</style>
    <a className="llm-report-back" href="./index.html">← 全部组件</a>
    <h1>选择报告继续分析</h1>
    <div className="llm-report-layout">
      <section className="llm-report-panel" aria-labelledby="llm-report-source-title">
        <h2 id="llm-report-source-title"><label htmlFor="llm-report-json">模拟 LLM 输出（JSON）</label></h2>
        <Form onValuesSubmit={applyJson}>
          <Textarea id="llm-report-json" name="json" className="llm-report-json" defaultValue={exampleJson}
            rows={12} fullWidth spellCheck={false} autoCapitalize="off" invalid={invalid}
            aria-describedby={invalid ? 'llm-report-json-error' : undefined} />
          <Button type="submit" variant="outline">应用 JSON</Button>
          {invalid && <p id="llm-report-json-error" className="llm-report-error" role="alert">{model.error}</p>}
        </Form>
      </section>
      {!invalid && <section className="llm-report-panel" aria-labelledby="llm-report-preview-title">
        <div className="llm-report-heading">
          <h2 id="llm-report-preview-title">报告预览</h2>
          <div className="llm-report-views" role="group" aria-label="报告视图">
            <Button type="button" aria-pressed={view === 'table'} variant={view === 'table' ? 'solid' : 'outline'}
              onClick={() => setView('table')}>表格</Button>
            <Button type="button" aria-pressed={view === 'cards'} variant={view === 'cards' ? 'solid' : 'outline'}
              onClick={() => setView('cards')}>卡片</Button>
          </div>
        </div>
        {view === 'table'
          ? <DataTable {...model.data} emptyContent={emptyContent} />
          : <DataTableCards {...model.data} emptyContent={emptyContent} />}
        {model.options.length > 0 && <Form className="llm-report-submit" onValuesSubmit={submitReport}>
          <RadioGroup label="选择要分析的报告" name="reportId" items={model.options}
            value={selected} onValueChange={setSelected} required />
          <Button type="submit">继续分析</Button>
        </Form>}
        <div className="llm-report-result" role="status" aria-label="提交结果">
          {result && <><span>宿主收到的结果</span><code>{JSON.stringify(result)}</code></>}
        </div>
      </section>}
    </div>
  </main>;
}

const root = document.getElementById('root');
if (!root) throw new Error('报告选择示例需要 #root。');
createRoot(root).render(<Example />);
