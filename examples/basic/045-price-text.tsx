/**
 * 用途：PriceText的三组实际用法，界面待用户确认。
 * 运行：pnpm examples:build后打开examples/html/price-text.html；或pnpm demo访问/price-text。
 * 前置：已声明的Node/pnpm/React，无后端或账号。
 * 预期：仅公开入口，PC/移动/PAD自适应，直接打开并操作各组。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { PriceText } from 'block-ui/price-text';
import { Button } from 'block-ui/button';
import 'block-ui/price-text/style.css';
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
  const [code,setCode]=useState(false),[businessPrecision,setBusinessPrecision]=useState(false),[quote,setQuote]=useState<string|null>(null);
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">PriceText · 金额</p><h1>币种与精确金额</h1><p className="example-description">金额来自原始记录，币种和显示精度分别明确。</p></header><div className="example-panels">
<section className="example-panel"><h2>报表金额与币种名称</h2><p className="example-description">精确舍入只影响显示，代码形式适合多币种报表。</p><Preview code={['<PriceText amount="9007199254740993.995" currency="CNY" locale="en-US"','  currencyDisplay={code ? "code" : "symbol"} />'].join(String.fromCharCode(10))}><p><PriceText data-testid="exact-price" amount="9007199254740993.995" currency="CNY" locale="en-US" currencyDisplay={code?'code':'symbol'} /></p><div className="example-actions"><Button onClick={()=>setCode(value=>!value)}>{code?'按币种符号显示':'按币种代码显示'}</Button></div></Preview></section>
<section className="example-panel"><h2>明确业务精度</h2><p className="example-description">默认遵循币种小数位；业务需要时可以明确覆盖。</p><Preview code={['<PriceText amount="9876.5" currency="JPY" locale="en-US"','  fractionDigits={businessPrecision ? 4 : undefined} />','<PriceText amount="1.2345" currency="KWD" locale="en-US" />'].join(String.fromCharCode(10))}><p>日元：<PriceText data-testid="jpy-price" amount="9876.5" currency="JPY" locale="en-US" fractionDigits={businessPrecision?4:undefined} /></p><p>第纳尔：<PriceText data-testid="kwd-price" amount="1.2345" currency="KWD" locale="en-US" /></p><div className="example-actions"><Button variant="outline" onClick={()=>setBusinessPrecision(value=>!value)}>{businessPrecision?'恢复币种精度':'使用业务四位精度'}</Button></div></Preview></section>
<section className="example-panel"><h2>未知币种与尚无报价</h2><p className="example-description">未知币种保留代码和原始精度，尚无报价不显示成零。</p><Preview code={['<PriceText amount="1.234500" currency="ZZZ" locale="en-US" />','<PriceText amount={quote} currency="CNY" locale="en-US" />','<Button onClick={() => setQuote("0")}>确认最新报价</Button>'].join(String.fromCharCode(10))}><p>来源记录：<PriceText data-testid="unknown-price" amount="1.234500" currency="ZZZ" locale="en-US" /></p><p>最新报价：<PriceText data-testid="missing-price" amount={quote} currency="CNY" locale="en-US" /></p><div className="example-actions"><Button onClick={()=>setQuote('0')}>确认最新报价</Button></div></Preview></section>
</div></main>;
}

const root=document.getElementById('root');
if(!root)throw new Error('PriceText示例需要HTML中存在#root。');
createRoot(root).render(<Example />);
