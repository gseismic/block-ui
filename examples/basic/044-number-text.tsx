/**
 * 用途：NumberText的三组实际用法，界面待用户确认。
 * 运行：pnpm examples:build后打开examples/html/number-text.html；或pnpm demo访问/number-text。
 * 前置：已声明的Node/pnpm/React，无后端或账号。
 * 预期：仅公开入口，PC/移动/PAD自适应，直接打开并操作各组。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { NumberText } from 'block-ui/number-text';
import { Button } from 'block-ui/button';
import 'block-ui/number-text/style.css';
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
  const [expanded,setExpanded]=useState(false),[locale,setLocale]=useState('en-US');
  const exact='9007199254740993.12345678901234567890';
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">NumberText · 数值</p><h1>完整数值与阅读摘要</h1><p className="example-description">精确数据保留小数与完整值，缺失和异常分别表达。</p></header><div className="example-panels">
<section className="example-panel"><h2>保留完整精度</h2><p className="example-description">长计数使用原始字符串，显示分组不会改变记录。</p><Preview code={'<NumberText value={exact} locale="en-US" unit="条" />'}><p><NumberText data-testid="exact-number" value={exact} locale="en-US" unit="条" /></p></Preview></section>
<section className="example-panel"><h2>摘要与完整值</h2><p className="example-description">概览可以简写，完整内容仍可阅读，也可切回完整显示。</p><Preview code={['<NumberText value="1200500.25" locale="en-US"','  notation={expanded ? "standard" : "compact"} />','<Button onClick={() => setExpanded(value => !value)}>查看完整数值</Button>'].join(String.fromCharCode(10))}><p><NumberText data-testid="compact-number" value="1200500.25" locale="en-US" notation={expanded?'standard':'compact'} /></p><div className="example-actions"><Button onClick={()=>setExpanded(value=>!value)}>{expanded?'返回摘要':'查看完整数值'}</Button></div></Preview></section>
<section className="example-panel"><h2>地区格式与数据状态</h2><p className="example-description">地区切换只改变分隔方式，0、缺失与无效数据保持区别。</p><Preview code={['<NumberText value="1234567.500" locale={locale} />','<NumberText value={0} locale={locale} />','<NumberText value={null} locale={locale} />','<NumberText value={NaN} locale={locale} />'].join(String.fromCharCode(10))}><p>原值：<NumberText data-testid="locale-number" value="1234567.500" locale={locale} /></p><p>零值：<NumberText data-testid="zero-number" value={0} locale={locale} /></p><p>尚无数据：<NumberText data-testid="empty-number" value={null} locale={locale} /></p><p>异常数据：<NumberText data-testid="invalid-number" value={NaN} locale={locale} /></p><div className="example-actions"><Button variant="outline" onClick={()=>setLocale(value=>value==='en-US'?'de-DE':'en-US')}>切换地区格式</Button></div></Preview></section>
</div></main>;
}

const root=document.getElementById('root');
if(!root)throw new Error('NumberText示例需要HTML中存在#root。');
createRoot(root).render(<Example />);
