/**
 * 用途：Statistic的三组实际用法，界面待用户确认。
 * 运行：pnpm examples:build后打开examples/html/statistic.html；或pnpm demo访问/statistic。
 * 前置：已声明的Node/pnpm/React，无后端或账号。
 * 预期：仅公开入口，PC/移动/PAD自适应，直接打开并操作各组。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Statistic } from 'block-ui/statistic';
import { Button } from 'block-ui/button';
import 'block-ui/statistic/style.css';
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

function Example(){
  const [revenue,setRevenue]=useState<string|null>(null),[loading,setLoading]=useState(true);
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Statistic · 指标</p><h1>指标与明确的数据状态</h1><p className="example-description">标题、原值、单位与变化共同组成可读指标。</p></header><div className="example-panels">
<section className="example-panel"><h2>零值也是结果</h2><p className="example-description">已经确认的0与尚无数据分别表达。</p><Preview code={'<Statistic label="待处理报告" prefix="共" value={0} locale="zh-CN" unit="条" deltaRatio={0} />'}><Statistic label="待处理报告" prefix="共" value={0} locale="zh-CN" unit="条" deltaRatio={0} /></Preview></section>
<section className="example-panel"><h2>从缺失到明确指标</h2><p className="example-description">数据由宿主补齐，比较结果和数值同时明确。</p><Preview code={['<Statistic label="已确认收入" value={revenue} locale="zh-CN" unit="元"','  precision={2} deltaLabel="较上期" deltaRatio={revenue === null ? null : -0.025} />','<Button onClick={() => setRevenue("1234567.89")}>补齐指标数据</Button>'].join(String.fromCharCode(10))}><Statistic label="已确认收入" value={revenue} locale="zh-CN" unit="元" precision={2} deltaLabel="较上期" deltaRatio={revenue===null?null:-0.025} /><div className="example-actions"><Button onClick={()=>setRevenue('1234567.89')}>补齐指标数据</Button></div></Preview></section>
<section className="example-panel"><h2>等待宿主确认载入</h2><p className="example-description">载入期间不提前显示未确认值，完成后再展示数值与变化。</p><Preview code={['<Statistic label="本月新增" value="98000" locale="zh-CN" unit="条"','  loading={loading} deltaRatio={0.125} size="lg" valueTone="primary" />','<Button onClick={() => setLoading(false)}>确认载入完成</Button>'].join(String.fromCharCode(10))}><Statistic label="本月新增" value="98000" locale="zh-CN" unit="条" loading={loading} deltaRatio={0.125} size="lg" valueTone="primary" /><div className="example-actions"><Button variant="outline" onClick={()=>setLoading(false)}>确认载入完成</Button></div></Preview></section>
</div></main>;
}

const root=document.getElementById('root');
if(!root)throw new Error('Statistic示例需要HTML中存在#root。');
createRoot(root).render(<Example />);
