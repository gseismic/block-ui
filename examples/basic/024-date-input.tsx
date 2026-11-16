/**
 * 用途：报告日期表单、受控日期边界、闰日及外观状态，四组代码/UI。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/date-input.html；或 pnpm demo 打开 /date-input。
 * 前置：已声明的 Node/pnpm/React；无账号、后端或网络，只使用公开入口。
 * 预期：值始终是 YYYY-MM-DD 或空串；原生校验与表单/reset，不做时区转换或自动裁剪。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { DateInput, type LocalDate } from 'block-ui/date-input';
import { Button } from 'block-ui/button';
import 'block-ui/date-input/style.css';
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
  const [message, setMessage] = useState('尚未设置报告日期');
  const [start, setStart] = useState<LocalDate | ''>('2026-11-01'), [end, setEnd] = useState<LocalDate | ''>('2026-11-16');
  const [birthday, setBirthday] = useState<LocalDate | ''>('2024-02-29');
  const reversed = Boolean(start && end && end < start);
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header"><p className="example-kicker">DateInput · 表单</p><h1>无时区日期与原生校验</h1><p className="example-description">每组左代码右UI。组件保存日期字符串，浏览器提供日期输入与日历入口。</p></header>
    <div className="example-panels">
      <section className="example-panel" aria-labelledby="date-form"><h2 id="date-form">设置报告日期</h2><p className="example-description">原生name、required、min/max和reset；提交值不转换为UTC或时间戳。</p>
        <Preview code={['<form onSubmit={event => {', '  event.preventDefault();', '  setMessage("报告日期：" + new FormData(event.currentTarget).get("date"));', '}}>', '  <label htmlFor="report-date">报告日期</label>', '  <DateInput id="report-date" name="date" required', '    defaultValue="2026-11-16" min="2026-01-01" max="2026-12-31" />', '  <Button type="submit">应用日期</Button>', '  <Button type="reset">恢复日期</Button>', '</form>'].join('\n')}>
          <form onSubmit={event => { event.preventDefault(); setMessage('报告日期：' + new FormData(event.currentTarget).get('date')); }} onReset={() => setMessage('已恢复默认日期')}>
            <div className="example-field"><label htmlFor="report-date">报告日期</label><DateInput id="report-date" name="date" required defaultValue="2026-11-16" min="2026-01-01" max="2026-12-31" /></div><div className="example-actions"><Button type="submit">应用日期</Button><Button type="reset" variant="outline">恢复日期</Button></div>
          </form><p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="date-boundaries"><h2 id="date-boundaries">联动日期边界</h2><p className="example-description">两个原生字段分别受控；起始日变化后保留结束值，越界时明确提示，由用户修正。</p>
        <Preview code={['const [start, setStart] = useState<LocalDate | "">("2026-11-01");', 'const [end, setEnd] = useState<LocalDate | "">("2026-11-16");', '<DateInput aria-label="起始日期" value={start} max="2026-12-31"', '  onChange={event => setStart(event.currentTarget.value as LocalDate | "")} />', '<DateInput aria-label="结束日期" value={end} min={start || undefined}', '  onChange={event => setEnd(event.currentTarget.value as LocalDate | "")} />', '<Button onClick={() => { setStart(""); setEnd(""); }}>清空日期</Button>'].join('\n')}>
          <div className="example-field"><label htmlFor="start-date">起始日期</label><DateInput id="start-date" value={start} min="2026-01-01" max="2026-12-31" onChange={event => setStart(event.currentTarget.value as LocalDate | '')} /></div><div className="example-field"><label htmlFor="end-date">结束日期</label><DateInput id="end-date" value={end} min={start || undefined} max="2026-12-31" invalid={reversed} aria-describedby="date-boundary-message" onChange={event => setEnd(event.currentTarget.value as LocalDate | '')} /></div><p className="example-result" id="date-boundary-message" data-testid="date-example-range">{reversed ? '结束日期不能早于开始日期' : start && end ? start + ' 至 ' + end : '请选择起始与结束日期'}</p><Button variant="outline" onClick={() => { setStart(''); setEnd(''); }}>清空日期</Button>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="date-leap"><h2 id="date-leap">生日与闰日</h2><p className="example-description">保留有效闰日；数据格式固定为年月日，界面的显示顺序遵循浏览器与系统。</p>
        <Preview code={['const [birthday, setBirthday] = useState<LocalDate | "">("2024-02-29");', '<DateInput aria-label="演示生日" value={birthday}', '  max="2026-11-16" autoComplete="bday"', '  onChange={event => setBirthday(event.currentTarget.value as LocalDate | "")} />', '<Button onClick={() => setBirthday("2000-02-29")}>使用世纪闰日</Button>'].join('\n')}>
          <div className="example-field"><label htmlFor="birthday-date">演示生日</label><DateInput id="birthday-date" value={birthday} max="2026-11-16" autoComplete="bday" onChange={event => setBirthday(event.currentTarget.value as LocalDate | '')} /></div><Button variant="outline" onClick={() => setBirthday('2000-02-29')}>使用世纪闰日</Button><p className="example-result" data-testid="date-example-birthday">{birthday || '尚未选择生日'}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="date-appearance"><h2 id="date-appearance">外观、尺寸与状态</h2><p className="example-description">controlSize调整视觉尺寸，原生日期校验独立保留；状态外观可由主题或实例变量设置。</p>
        <Preview code={['<DateInput controlSize="sm" aria-label="小号日期" />', '<DateInput variant="filled" aria-label="填充日期" />', '<DateInput defaultValue="2026-11-16" readOnly aria-label="只读日期" />', '<DateInput disabled aria-label="禁用日期" />', '<DateInput invalid aria-label="待修正日期" />', '<DateInput aria-label="局部日期" style={{', '  "--bu-date-input-border": "#6d28d9",', '  "--bu-date-input-radius": "14px"', '}} />'].join('\n')}>
          <div style={{ display: 'grid', gap: 16 }}>{(['sm', 'md', 'lg'] as const).map(controlSize => <DateInput key={controlSize} controlSize={controlSize} aria-label={'日期尺寸' + controlSize} />)}<DateInput variant="filled" aria-label="填充日期" /><DateInput defaultValue="2026-11-16" readOnly aria-label="只读日期" /><DateInput disabled aria-label="禁用日期" /><DateInput invalid aria-label="待修正日期" aria-describedby="date-error" /><p id="date-error" style={{ margin: 0, color: '#b91c1c' }}>请检查日期</p><div data-bu-theme="dark" style={{ padding: 16, borderRadius: 8 }}><DateInput aria-label="深色日期" /></div><DateInput aria-label="局部日期" style={{ '--bu-date-input-border': '#6d28d9', '--bu-date-input-radius': '14px' }} /></div>
        </Preview>
      </section>
    </div>
  </main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('DateInput 示例需要 HTML 中存在 #root 容器。');
createRoot(root).render(<Example />);
