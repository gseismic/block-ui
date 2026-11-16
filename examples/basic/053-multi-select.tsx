/**
 * 用途：MultiSelect 的独立任务例子；界面待用户确认。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/multi-select.html；或 pnpm demo 访问 /multi-select。
 * 前置：项目已声明的 Node/pnpm/React 与支持原生 top layer 的现代浏览器，无额外服务。
 * 预期：可操作的任务例子，自适应 PC/移动/PAD，宽屏左代码右 UI，窄屏上下排列。
 */
import { useState, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { MultiSelect } from 'block-ui/multi-select';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';
import 'block-ui/button/style.css';
import 'block-ui/input/style.css';
import 'block-ui/multi-select/style.css';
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
const [selected,setSelected]=useState<string[]>(['month']),[submitted,setSubmitted]=useState('尚未提交'),[remote,setRemote]=useState(false);
return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">MultiSelect</p><h1>选择多个报告，并独立移除已选项。</h1><p className="example-description">先完成常用任务，再查看状态和可选配置。</p></header><div className="example-panels">
<section className="example-panel"><h2>多选报告与独立移除</h2><p className="example-description">已选列表不会因搜索或宿主候选更新丢失。</p><Preview code={"<MultiSelect label=\"批量报告\" items={reports} selectedKeys={selected}\n  onSelectionChange={setSelected} allowClear />"}><MultiSelect label="批量报告" items={remote?[{key:'year',label:'年度归档'}]:reports} selectedKeys={selected} onSelectionChange={setSelected} allowClear /><Button variant="outline" onClick={()=>setRemote(value=>!value)}>更新候选集合</Button><p data-testid="multi-value" className="example-result">已选业务值：{selected.join('、')||'无'}</p></Preview></section>
<section className="example-panel"><h2>提交重复字段并恢复默认</h2><p className="example-description">表单只提交已选 key，搜索文字不会混入提交。</p><Preview code={"<form>\n  <MultiSelect label=\"订阅报告\" name=\"reports\" items={reports}\n    required defaultSelectedKeys={[\"month\"]} />\n  <Button type=\"reset\">恢复默认订阅</Button>\n</form>"}><form onSubmit={event=>{event.preventDefault();setSubmitted(new FormData(event.currentTarget).getAll('reports').join('、'));}}><MultiSelect label="订阅报告" name="reports" items={reports} required defaultSelectedKeys={['month']} /><div className="example-actions"><Button type="submit">保存报告订阅</Button><Button type="reset" variant="outline">恢复默认订阅</Button></div></form><p role="status" className="example-result">提交订阅：{submitted}</p></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('MultiSelect 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
