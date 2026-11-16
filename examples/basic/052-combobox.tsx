/**
 * 用途：Combobox 的独立任务例子；界面待用户确认。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/combobox.html；或 pnpm demo 访问 /combobox。
 * 前置：项目已声明的 Node/pnpm/React 与支持原生 top layer 的现代浏览器，无额外服务。
 * 预期：可操作的任务例子，自适应 PC/移动/PAD，宽屏左代码右 UI，窄屏上下排列。
 */
import { useState, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Combobox } from 'block-ui/combobox';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';
import 'block-ui/button/style.css';
import 'block-ui/input/style.css';
import 'block-ui/combobox/style.css';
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

const reports=[{key:'month',label:'月度报告'},{key:'locked',label:'受限报告',disabled:true},{key:'quarter',label:'季度报告'}];
function Example(){
const [value,setValue]=useState<string|null>(null),[submitted,setSubmitted]=useState('尚未提交'),[remote,setRemote]=useState(false);
return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Combobox</p><h1>搜索报告并提交确认后的业务 key。</h1><p className="example-description">先完成常用任务，再查看状态和可选配置。</p></header><div className="example-panels">
<section className="example-panel"><h2>搜索并确认报告</h2><p className="example-description">搜索草稿和选择分开；未选择时不能通过 required 校验。</p><Preview code={"<Combobox label=\"选择报告\" items={reports} name=\"report\" required\n  value={value} onValueChange={setValue} allowClear />"}><form onSubmit={event=>{event.preventDefault();setSubmitted(String(new FormData(event.currentTarget).get('report')));}}><Combobox label="选择报告" items={reports} name="report" required value={value} onValueChange={setValue} allowClear /><div className="example-actions"><Button type="submit">提交报告选择</Button></div></form><p data-testid="choice-value" className="example-result">业务值：{value??'未选择'}</p><p role="status">提交结果：{submitted}</p></Preview></section>
<section className="example-panel"><h2>宿主候选与原生重置</h2><p className="example-description">候选由宿主提供，关闭本地筛选；缺失选中项保留业务 key。</p><Preview code={"<Combobox label=\"归档报告\" filter=\"none\" name=\"archive\"\n  defaultValue=\"month\" items={remoteItems} />"}><form><Combobox label="归档报告" name="archive" filter="none" defaultValue="month" items={remote?[{key:'year',label:'年度归档'}]:reports} /><div className="example-actions"><Button variant="outline" onClick={()=>setRemote(value=>!value)}>切换宿主候选</Button><Button type="reset" variant="outline">重置归档选择</Button></div></form></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('Combobox 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
