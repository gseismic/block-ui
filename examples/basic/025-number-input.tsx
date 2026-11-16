/**
 * 用途：精确数值与编辑草稿，四组独立代码/UI场景。
 * 运行：仓库根pnpm examples:build，打开examples/html/number-input.html；或pnpm demo访问/number-input。
 * 前置：项目已声明的Node/pnpm/React，无额外账号、后端或网络。
 * 预期：原生表单与本机交互，每个例子独立使用公开入口。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { NumberInput } from 'block-ui/number-input';
import { Button } from 'block-ui/button';
import 'block-ui/number-input/style.css';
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
  const [message,setMessage]=useState('尚未应用数量');
  const [precise,setPrecise]=useState<string|null>('9007199254740993.10');
  const [amount,setAmount]=useState<string|null>('12345.6789'), [draft,setDraft]=useState('尚未编辑');
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">NumberInput · 表单</p><h1>精确数值与编辑草稿</h1><p className="example-description">每组左代码右UI，窄屏上下排列；所有操作在当前页面完成。</p></header><div className="example-panels">
<section className="example-panel"><h2>设置报告数量</h2><p className="example-description">输入时保留草稿，按Enter或离开字段后确认；表单只读取确认后的原始数值。</p>
<Preview code={['<form onSubmit={event => {','  event.preventDefault();','  setMessage("数量：" + new FormData(event.currentTarget).get("quantity"));','}}>','  <label htmlFor="report-quantity">报告数量</label>','  <NumberInput id="report-quantity" name="quantity"','    defaultValue="3" min="1" max="100" step="1" required />','  <Button type="submit">应用数量</Button>','  <Button type="reset">恢复数量</Button>','</form>'].join('\n')}>
<form onSubmit={event=>{event.preventDefault();setMessage('数量：'+new FormData(event.currentTarget).get('quantity'));}} onReset={()=>setMessage('已恢复默认数量')}>
<div className="example-field"><label htmlFor="report-quantity">报告数量</label><NumberInput id="report-quantity" name="quantity" defaultValue="3" min="1" max="100" step="1" required onInvalid={()=>setMessage('请确认有效数量')} /></div>
<div className="example-actions"><Button type="submit">应用数量</Button><Button type="reset" variant="outline">恢复数量</Button></div></form><p role="status" className="example-result">{message}</p></Preview></section>
<section className="example-panel"><h2>精确数量与步长</h2><p className="example-description">大整数的小数步进保留全部数字；上下方向键和按钮遵循0.01步长。</p>
<Preview code={['const [value, setValue] = useState<string | null>("9007199254740993.10");','<NumberInput aria-label="精确数量" value={value}','  onValueChange={setValue} step="0.01" showSteppers','  decrementLabel="减少精确量" incrementLabel="增加精确量" />'].join('\n')}>
<NumberInput aria-label="精确数量" value={precise} onValueChange={setPrecise} step="0.01" showSteppers decrementLabel="减少精确量" incrementLabel="增加精确量" /><p className="example-result" data-testid="number-precise">{precise??'未填写'}</p><Button variant="outline" onClick={()=>setPrecise('9007199254740993.10')}>恢复精确量</Button></Preview></section>
<section className="example-panel"><h2>金额显示与完整原值</h2><p className="example-description">失焦后分组并显示两位小数，编辑时恢复完整精度；负号草稿保留，Escape撤销。</p>
<Preview code={['const [amount, setAmount] = useState<string | null>("12345.6789");','<NumberInput aria-label="演示金额" value={amount}','  onValueChange={setAmount} grouping fractionDigits={2}','  onDraftChange={setDraft}','  onInvalidDraft={text => setDraft("请修正：" + text)} />'].join('\n')}>
<NumberInput aria-label="演示金额" value={amount} onValueChange={setAmount} grouping fractionDigits={2} onDraftChange={setDraft} onInvalidDraft={text=>setDraft('请修正：'+text)} /><p className="example-result" data-testid="number-amount">确认值：{amount??'空值'}</p><p data-testid="number-draft">草稿：{draft}</p><Button variant="outline" onClick={()=>setAmount(null)}>清空金额</Button></Preview></section>
<section className="example-panel"><h2>外观、尺寸与状态</h2><p className="example-description">只读仍可复制，禁用遵循原生字段组；主题和部位外观可局部覆盖。</p>
<Preview code={['<NumberInput controlSize="sm" aria-label="小号数量" />','<NumberInput defaultValue="12.5" readOnly showSteppers aria-label="只读数量" />','<NumberInput disabled showSteppers aria-label="禁用数量" />','<NumberInput variant="filled" aria-label="填充数量" />'].join('\n')}>
<div style={{display:'grid',gap:16}}>{(['sm','md','lg'] as const).map(size=><NumberInput key={size} aria-label={'数量尺寸'+size} controlSize={size} showSteppers />)}<NumberInput defaultValue="12.5" readOnly showSteppers aria-label="只读数量" /><NumberInput disabled showSteppers aria-label="禁用数量" /><NumberInput variant="filled" aria-label="填充数量" /><NumberInput invalid aria-label="待修正数量" /><div data-bu-theme="dark" style={{padding:16,borderRadius:8}}><NumberInput defaultValue="20" aria-label="深色数量" /></div><div dir="rtl"><NumberInput defaultValue="12.3" showSteppers aria-label="反向数量" /></div></div></Preview></section></div></main>;
}
const root=document.getElementById('root');
if (!root) throw new Error('NumberInput示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
