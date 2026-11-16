/**
 * 用途：一天内时间与原生约束，四组独立代码/UI场景。
 * 运行：仓库根pnpm examples:build，打开examples/html/time-input.html；或pnpm demo访问/time-input。
 * 前置：项目已声明的Node/pnpm/React，无额外账号、后端或网络。
 * 预期：原生表单与本机交互，每个例子独立使用公开入口。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { TimeInput, type LocalTime } from 'block-ui/time-input';
import { Button } from 'block-ui/button';
import 'block-ui/time-input/style.css';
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
  const [message,setMessage]=useState('尚未应用发送时间'), [seconds,setSeconds]=useState<LocalTime|''>('10:20:30'),[overnight,setOvernight]=useState('请选择夜间时刻');
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">TimeInput · 表单</p><h1>一天内时间与原生约束</h1><p className="example-description">每组左代码右UI，窄屏上下排列；所有操作在当前页面完成。</p></header><div className="example-panels">
<section className="example-panel"><h2>报告发送时间</h2><p className="example-description">原生时间和五分钟步长，提交值不转换日期或时区。</p><Preview code={['<form onSubmit={event => {','  event.preventDefault();','  setMessage("发送时间：" + new FormData(event.currentTarget).get("time"));','}}>','  <label htmlFor="send-time">发送时间</label>','  <TimeInput id="send-time" name="time" defaultValue="09:30"','    min="08:00" max="18:00" stepSeconds={300} required />','  <Button type="submit">应用时间</Button>','</form>'].join('\n')}>
<form onSubmit={event=>{event.preventDefault();setMessage('发送时间：'+new FormData(event.currentTarget).get('time'));}} onReset={()=>setMessage('已恢复发送时间')}><div className="example-field"><label htmlFor="send-time">发送时间</label><TimeInput id="send-time" name="time" defaultValue="09:30" min="08:00" max="18:00" stepSeconds={300} required /></div><div className="example-actions"><Button type="submit">应用时间</Button><Button type="reset" variant="outline">恢复时间</Button></div></form><p role="status" className="example-result">{message}</p></Preview></section>
<section className="example-panel"><h2>秒级运行窗口</h2><p className="example-description">stepSeconds=1启用秒级精度，清空与受控更新均保留原生字符串。</p><Preview code={['const [time, setTime] = useState<LocalTime | "">("10:20:30");','<TimeInput aria-label="秒级时刻" value={time} stepSeconds={1}','  min="10:00:00" max="11:00:00"','  onChange={event => setTime(event.currentTarget.value as LocalTime | "")} />'].join('\n')}><TimeInput aria-label="秒级时刻" value={seconds} stepSeconds={1} min="10:00:00" max="11:00:00" onChange={event=>setSeconds(event.currentTarget.value as LocalTime|'')} /><Button variant="outline" onClick={()=>setSeconds('')}>清空时刻</Button><p className="example-result" data-testid="time-seconds">{seconds||'未选择'}</p></Preview></section>
<section className="example-panel"><h2>跨午夜窗口</h2><p className="example-description">显式允许22:00到次日06:00，日期归属由业务决定；中午不属于该范围。</p><Preview code={['<TimeInput aria-label="夜间时刻" name="night"','  defaultValue="23:30" min="22:00" max="06:00" allowOvernight />'].join('\n')}><form onSubmit={event=>{event.preventDefault();setOvernight('夜间时刻：'+new FormData(event.currentTarget).get('night'));}}><div className="example-field"><label htmlFor="night-time">夜间时刻</label><TimeInput id="night-time" name="night" defaultValue="23:30" min="22:00" max="06:00" allowOvernight required onInvalid={()=>setOvernight('请选择22:00至次日06:00')} /></div><Button type="submit">确认夜间时刻</Button></form><p className="example-result" data-testid="time-overnight">{overnight}</p></Preview></section>
<section className="example-panel"><h2>外观、尺寸与状态</h2><p className="example-description">原生时间入口、只读和主题保留；控件在触屏至少44px。</p><Preview code={['<TimeInput controlSize="sm" aria-label="小号时间" />','<TimeInput variant="filled" aria-label="填充时间" />','<TimeInput defaultValue="09:30" readOnly aria-label="只读时间" />','<TimeInput disabled aria-label="禁用时间" />'].join('\n')}><div style={{display:'grid',gap:16}}>{(['sm','md','lg'] as const).map(size=><TimeInput key={size} controlSize={size} aria-label={'时间尺寸'+size} />)}<TimeInput variant="filled" aria-label="填充时间" /><TimeInput readOnly defaultValue="09:30" aria-label="只读时间" /><TimeInput disabled aria-label="禁用时间" /><TimeInput invalid aria-label="待修正时间" /><div data-bu-theme="dark" style={{padding:16,borderRadius:8}}><TimeInput aria-label="深色时间" /></div><TimeInput aria-label="局部时间" style={{'--bu-time-input-border':'#6d28d9','--bu-time-input-radius':'14px'}} /></div></Preview></section></div></main>;
}
const root=document.getElementById('root');
if (!root) throw new Error('TimeInput示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
