/**
 * 用途：忙碌状态与加载确认，界面待用户确认。
 * 运行：仓库根 pnpm examples:build，打开 examples/html/spinner.html；或 pnpm demo 访问 /spinner。
 * 前置：项目已声明的 Node/pnpm/React，无额外后端、账号或网络。
 * 预期：独立公开入口，自适应PC/移动/PAD；业务状态由本例宿主明确控制。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Spinner } from 'block-ui/spinner';
import { Button } from 'block-ui/button';
import 'block-ui/spinner/style.css';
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
  const [loading,setLoading]=useState(true),[refreshing,setRefreshing]=useState(true);
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Spinner · 忙碌反馈</p><h1>忙碌状态与加载确认</h1><p className="example-description">忙碌符号只描述当前状态，载入结果由宿主确认。</p></header><div className="example-panels">
<section className="example-panel"><h2>读取一份报告</h2><p className="example-description">可见文字与状态名称一致，减少动效时仍保留静态忙碌符号。</p><Preview code={['{loading ? <Spinner label="正在读取报告" showLabel />','  : <p>报告已载入，可以继续阅读。</p>}','<Button onClick={() => setLoading(false)}>确认载入</Button>'].join('\n')}>{loading?<Spinner label="正在读取报告" showLabel />:<p>报告已载入，可以继续阅读。</p>}<div className="example-actions"><Button onClick={()=>setLoading(false)} disabled={!loading}>确认载入</Button><Button variant="outline" onClick={()=>setLoading(true)}>重新读取</Button></div></Preview></section>
<section className="example-panel"><h2>父级统一说明刷新状态</h2><p className="example-description">父级已有状态文字时使用装饰模式，避免重复提供状态入口。</p><Preview code={['<div role="status" aria-label="结果刷新状态">','  {refreshing && <Spinner decorative />}','  {refreshing ? "正在刷新列表" : "列表已更新"}','</div>','<Button onClick={() => setRefreshing(false)}>确认刷新完成</Button>'].join('\n')}><div data-bu-theme="dark" style={{padding:16,borderRadius:8}}><div role="status" aria-label="结果刷新状态">{refreshing&&<Spinner decorative />} {refreshing?'正在刷新列表':'列表已更新'}</div><div className="example-actions"><Button variant="outline" onClick={()=>setRefreshing(false)}>确认刷新完成</Button></div></div></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('Spinner 示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
