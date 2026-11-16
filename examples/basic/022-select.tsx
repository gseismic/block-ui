/**
 * 用途：报告格式表单、受控筛选、动态可用周期及外观/原生列表框，四组代码/UI。
 * 运行：仓库根pnpm examples:build后双击examples/html/select.html；或pnpm demo打开/select。
 * 前置：项目声明的Node/pnpm/React环境；无账号、后端或网络，只导入公开入口。
 * 预期：原生菜单/表单/reset；空字符串筛选全部；缺失受控key显示空项，恢复不暗选其他项。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Select } from 'block-ui/select';
import { Button } from 'block-ui/button';
import 'block-ui/select/style.css';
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
const formats = [{ key: 'csv', label: 'CSV表格' }, { key: 'xlsx', label: 'Excel格式暂不可用', disabled: true }, { key: 'json', label: 'JSON数据' }];
const periods = [{ key: 'daily', label: '按日导出' }, { key: 'weekly', label: '按周导出' }, { key: 'monthly', label: '按月导出' }];
const reports = [{ title: '每日快报', period: 'daily' }, { title: '经营周报', period: 'weekly' }, { title: '月度总结', period: 'monthly' }];
function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre><div className="example-preview">{children}</div></div>;
}
function Example() {
  const [message, setMessage] = useState('尚未生成导出'), [filter, setFilter] = useState('');
  const [available, setAvailable] = useState(true), [period, setPeriod] = useState('weekly');
  const items = available ? periods : periods.filter(item => item.key !== 'weekly');
  const filtered = reports.filter(report => !filter || report.period === filter);
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header"><p className="example-kicker">Select · 表单</p><h1>原生选择与报告筛选</h1><p className="example-description">每组左代码右UI。选项使用稳定字符串key，浏览器负责原生菜单、键盘和表单。</p></header>
    <div className="example-panels">
      <section className="example-panel" aria-labelledby="select-format"><h2 id="select-format">生成报告导出</h2><p className="example-description">原生name、required和reset；空项可重新选择，单行必填表单不接受空值。</p>
        <Preview code={['<form onSubmit={event => {', '  event.preventDefault();', '  setMessage("已选择格式：" + new FormData(event.currentTarget).get("format"));', '}}>', '  <label htmlFor="report-format">报告导出格式</label>', '  <Select id="report-format" name="format" items={formats}', '    defaultValue="csv" placeholder="请选择导出格式" required />', '  <Button type="submit">生成导出</Button>', '  <Button type="reset">恢复格式</Button>', '</form>'].join('\n')}>
          <form onSubmit={event => { event.preventDefault(); setMessage('已选择格式：' + new FormData(event.currentTarget).get('format')); }} onReset={() => setMessage('已恢复默认格式')}>
            <div className="example-field"><label htmlFor="report-format">报告导出格式</label><Select id="report-format" name="format" items={formats} defaultValue="csv" placeholder="请选择导出格式" required /></div>
            <div className="example-actions"><Button type="submit">生成导出</Button><Button type="reset" variant="outline">恢复格式</Button></div>
          </form><p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="select-filter"><h2 id="select-filter">按周期筛选报告</h2><p className="example-description">受控value直接采用原生事件；空字符串表示全部，不增加虚构的业务key。</p>
        <Preview code={['const [filter, setFilter] = useState("");', '<Select aria-label="筛选报告周期" items={periods} value={filter}', '  placeholder="全部周期"', '  onChange={event => setFilter(event.currentTarget.value)} />', 'const filtered = reports.filter(report => !filter || report.period === filter);', '<Button onClick={() => setFilter("")}>显示全部报告</Button>'].join('\n')}>
          <div className="example-field"><label htmlFor="report-filter">筛选报告周期</label><Select id="report-filter" items={periods} value={filter} placeholder="全部周期" onChange={event => setFilter(event.currentTarget.value)} /></div>
          <ul aria-label="筛选报告结果">{filtered.map(report => <li key={report.period}>{report.title}</li>)}</ul><p data-testid="select-example-count">当前显示{filtered.length}份报告</p><Button variant="outline" onClick={() => setFilter('')}>显示全部报告</Button>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="select-dynamic"><h2 id="select-dynamic">可用选项变化</h2><p className="example-description">宿主保留受控key；暂时缺失时显示空项，同key返回可恢复，用户改选后不抢回旧值。</p>
        <Preview code={['const [period, setPeriod] = useState("weekly");', 'const items = available ? periods : periods.filter(item => item.key !== "weekly");', '<Select aria-label="可用导出周期" items={items} value={period}', '  placeholder="请选择可用周期"', '  onChange={event => setPeriod(event.currentTarget.value)} />', '<Button onClick={() => setAvailable(value => !value)}>', '  {available ? "暂停周报" : "恢复周报"}', '</Button>'].join('\n')}>
          <div className="example-field"><label htmlFor="available-period">可用导出周期</label><Select id="available-period" items={items} value={period} placeholder="请选择可用周期" onChange={event => setPeriod(event.currentTarget.value)} /></div><Button variant="outline" onClick={() => setAvailable(value => !value)}>{available ? '暂停周报' : '恢复周报'}</Button><p className="example-result" data-testid="select-example-period">{items.some(item => item.key === period) ? '当前周期：' + period : '原选择暂不可用'}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="select-appearance"><h2 id="select-appearance">外观、状态与列表框</h2><p className="example-description">controlSize调整视觉尺寸；原生size控制可见行数。列表空项表示全部，不把required用作业务非空校验。</p>
        <Preview code={['<Select items={formats} controlSize="sm" aria-label="小号格式" />', '<Select items={formats} variant="filled" aria-label="填充格式" />', '<Select items={formats} invalid aria-describedby="format-error" aria-label="待修正格式" />', '<Select items={[]} disabled placeholder="暂无可用格式" aria-label="无选项格式" />', '<Select items={formats} size={4} defaultValue="csv" aria-label="格式列表框" />', '<div data-bu-theme="dark"><Select items={formats} aria-label="深色格式" /></div>', '<Select items={formats} aria-label="局部格式" style={{ "--bu-select-border": "#6d28d9", "--bu-select-radius": "14px" }} />'].join('\n')}>
          <div style={{ display: 'grid', gap: 16 }}>{(['sm', 'md', 'lg'] as const).map(controlSize => <Select key={controlSize} items={formats} controlSize={controlSize} aria-label={'格式尺寸' + controlSize} />)}<Select items={formats} variant="filled" aria-label="填充格式" /><Select items={formats} invalid aria-describedby="format-error" aria-label="待修正格式" /><p id="format-error" style={{ margin: 0, color: '#b91c1c' }}>请选择有效格式</p><Select items={[]} disabled placeholder="暂无可用格式" aria-label="无选项格式" /><Select items={formats} size={4} defaultValue="csv" aria-label="格式列表框" /><div data-bu-theme="dark" style={{ padding: 16, borderRadius: 8 }}><Select items={formats} aria-label="深色格式" /></div><Select items={formats} aria-label="局部格式" style={{ '--bu-select-border': '#6d28d9', '--bu-select-radius': '14px' }} /></div>
        </Preview>
      </section>
    </div>
  </main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Select示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
