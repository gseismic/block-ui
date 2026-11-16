/**
 * 用途：TrendIndicator的三组实际用法，界面待用户确认。
 * 运行：pnpm examples:build后打开examples/html/trend-indicator.html；或pnpm demo访问/trend-indicator。
 * 前置：已声明的Node/pnpm/React，无后端或账号。
 * 预期：仅公开入口，PC/移动/PAD自适应，直接打开并操作各组。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { TrendIndicator } from 'block-ui/trend-indicator';
import { Button } from 'block-ui/button';
import 'block-ui/trend-indicator/style.css';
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
  const [greenUp,setGreenUp]=useState(false),[simple,setSimple]=useState(false);
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">TrendIndicator · 变化</p><h1>方向、变化与市场颜色</h1><p className="example-description">文字和符号表达方向，颜色只帮助识别。</p></header><div className="example-panels">
<section className="example-panel"><h2>已知与未知变化</h2><p className="example-description">方向由记录明确给出，没有变化值时保留未知说明。</p><Preview code={['<TrendIndicator direction="up" ratio={0.0325} />','<TrendIndicator direction="down" ratio={-0.014} />','<TrendIndicator direction="flat" ratio={0} />','<TrendIndicator direction="unknown" />'].join(String.fromCharCode(10))}><p><TrendIndicator data-testid="trend-up" direction="up" ratio={0.0325} /></p><p><TrendIndicator data-testid="trend-down" direction="down" ratio={-0.014} /></p><p><TrendIndicator direction="flat" ratio={0} /></p><p><TrendIndicator direction="unknown" /></p></Preview></section>
<section className="example-panel"><h2>切换市场惯例</h2><p className="example-description">切换红涨或绿涨后，方向和数值保持含义。</p><Preview code={['<TrendIndicator direction="up" ratio={0.0325} variant="badge"','  colorConvention={greenUp ? "green-up" : "red-up"} />'].join(String.fromCharCode(10))}><p><TrendIndicator data-testid="market-trend" direction="up" ratio={0.0325} variant="badge" colorConvention={greenUp?'green-up':'red-up'} /></p><div className="example-actions"><Button onClick={()=>setGreenUp(value=>!value)}>切换涨跌颜色</Button></div></Preview></section>
<section className="example-panel"><h2>紧凑阅读仍有方向</h2><p className="example-description">简化箭头和符号后，仍保留比较依据和方向文字。</p><Preview code={['<TrendIndicator label="较上期" direction="down" ratio={-0.0125}','  showArrow={!simple} showSign={!simple} />'].join(String.fromCharCode(10))}><p><TrendIndicator data-testid="simple-trend" label="较上期" direction="down" ratio={-0.0125} showArrow={!simple} showSign={!simple} /></p><div className="example-actions"><Button variant="outline" onClick={()=>setSimple(value=>!value)}>简化符号</Button></div></Preview></section>
</div></main>;
}

const root=document.getElementById('root');
if(!root)throw new Error('TrendIndicator示例需要HTML中存在#root。');
createRoot(root).render(<Example />);
