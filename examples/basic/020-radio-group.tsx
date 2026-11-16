/**
 * 用途：报告格式表单、受控发送、动态周期与卡片/状态，四组独立代码/UI。
 * 运行：仓库根 pnpm examples:build 后双击 examples/html/radio-group.html；或 pnpm demo 打开 /radio-group。
 * 前置：项目声明的Node/pnpm/React环境，无账号、后端或网络；只使用公开入口。
 * 预期：原生Tab/方向键选项、FormData/reset；受控清空；动态业务key保持选择。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { RadioGroup } from 'block-ui/radio-group';
import { Button } from 'block-ui/button';
import 'block-ui/radio-group/style.css';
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
const periods = [{ key: 'daily', label: '按日导出' }, { key: 'weekly', label: '按周导出' }, { key: 'monthly', label: '按月导出' }];
function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre><div className="example-preview">{children}</div></div>;
}
function Example() {
  const [delivery, setDelivery] = useState<string | null>('email');
  const [available, setAvailable] = useState(true);
  const [period, setPeriod] = useState('weekly');
  const [message, setMessage] = useState('尚未生成导出');
  const items = available ? periods : periods.filter(item => item.key !== 'weekly');
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header"><p className="example-kicker">RadioGroup · 表单</p><h1>单选分组与动态选项</h1><p className="example-description">每组左代码右UI。原生fieldset/legend和同名radio组织选择，业务值使用稳定字符串key。</p></header>
    <div className="example-panels">
      <section className="example-panel" aria-labelledby="radio-export"><h2 id="radio-export">选择报告格式</h2><p className="example-description">表单显式name，required与reset沿用原生行为；方向键会跳过禁用项。</p>
        <Preview code={['<form onSubmit={event => {', '  event.preventDefault();', '  setMessage("已选择：" + new FormData(event.currentTarget).get("format"));', '}}>', '  <RadioGroup label="导出格式" name="format" defaultValue="csv" required', '    items={[{ key: "csv", label: "CSV表格" },', '      { key: "xlsx", label: "Excel格式暂不可用", disabled: true },', '      { key: "json", label: "JSON数据" }]} />', '  <Button type="submit">生成导出</Button>', '  <Button type="reset">恢复格式</Button>', '</form>'].join('\n')}>
          <form onSubmit={event => { event.preventDefault(); setMessage('已选择：' + new FormData(event.currentTarget).get('format')); }} onReset={() => setMessage('已恢复默认格式')}>
            <RadioGroup label="导出格式" name="format" defaultValue="csv" required items={[{ key: 'csv', label: 'CSV表格' }, { key: 'xlsx', label: 'Excel格式暂不可用', disabled: true }, { key: 'json', label: 'JSON数据' }]} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}><Button type="submit">生成导出</Button><Button type="reset" variant="outline">恢复格式</Button></div>
          </form><p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="radio-delivery"><h2 id="radio-delivery">受控发送方式</h2><p className="example-description">宿主管理value，null明确清空；控件只通知用户的选择意图。</p>
        <Preview code={['const [delivery, setDelivery] = useState<string | null>("email");', '<RadioGroup label="发送方式" value={delivery} onValueChange={setDelivery}', '  items={[{ key: "email", label: "通过邮件" }, { key: "sms", label: "通过短信" }]} />', '<Button onClick={() => setDelivery(null)}>清空发送方式</Button>'].join('\n')}>
          <RadioGroup label="发送方式" value={delivery} onValueChange={setDelivery} items={[{ key: 'email', label: '通过邮件' }, { key: 'sms', label: '通过短信' }]} /><Button style={{ marginTop: 16 }} variant="outline" onClick={() => setDelivery(null)}>清空发送方式</Button><p data-testid="radio-group-example-delivery">发送方式：{delivery ?? '未选择'}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="radio-dynamic"><h2 id="radio-dynamic">可用周期变化</h2><p className="example-description">移除已选项不会改选其他项。组件记住业务key，相同key返回可恢复选择。</p>
        <Preview code={['const periods = [{ key: "daily", label: "按日导出" },', '  { key: "weekly", label: "按周导出" }, { key: "monthly", label: "按月导出" }];', 'const items = available ? periods : periods.filter(item => item.key !== "weekly");', '<RadioGroup label="可用周期" items={items} defaultValue="weekly"', '  onValueChange={setPeriod} />', '<Button onClick={() => setAvailable(value => !value)}>', '  {available ? "暂停售卖周报" : "恢复周报"}', '</Button>'].join('\n')}>
          <RadioGroup label="可用周期" items={items} defaultValue="weekly" onValueChange={setPeriod} /><Button style={{ marginTop: 16 }} variant="outline" onClick={() => setAvailable(value => !value)}>{available ? '暂停售卖周报' : '恢复周报'}</Button><p data-testid="radio-group-example-period">{items.some(item => item.key === period) ? '当前周期：' + period : '已选周期暂不可用'}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="radio-appearance"><h2 id="radio-appearance">卡片、状态与主题</h2><p className="example-description">卡片仍是原生单选框。语义主题与实例变量覆盖外观，选择和焦点由原生状态派生。</p>
        <Preview code={['<RadioGroup label="阅读模式" variant="cards" orientation="horizontal"', '  defaultValue="brief" items={[{ key: "brief", label: "报告摘要" },', '    { key: "full", label: "完整报告" }]} />', '<RadioGroup label="锁定周期" disabled defaultValue="weekly" items={periods} />', '<div data-bu-theme="dark"><RadioGroup label="深色阅读" items={periods} /></div>', '<RadioGroup label="局部卡片" variant="cards" defaultValue="pdf"', '  items={[{ key: "pdf", label: "PDF报告" }]} style={{', '    "--bu-radio-group-accent": "#6d28d9", "--bu-radio-group-selected-bg": "#ede9fe" }} />'].join('\n')}>
          <div style={{ display: 'grid', gap: 20 }}><RadioGroup label="阅读模式" variant="cards" orientation="horizontal" defaultValue="brief" items={[{ key: 'brief', label: '报告摘要' }, { key: 'full', label: '完整报告' }]} /><RadioGroup label="锁定周期" disabled defaultValue="weekly" items={periods} /><div data-bu-theme="dark" style={{ padding: 16, borderRadius: 8 }}><RadioGroup label="深色阅读" items={periods} /></div><RadioGroup label="局部卡片" variant="cards" defaultValue="pdf" items={[{ key: 'pdf', label: 'PDF报告' }]} style={{ '--bu-radio-group-accent': '#6d28d9', '--bu-radio-group-selected-bg': '#ede9fe' }} /></div>
        </Preview>
      </section>
    </div>
  </main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('RadioGroup示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
