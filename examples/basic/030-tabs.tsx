/**
 * 用途：切换报告分区，比较键盘激活和草稿保留。
 * 运行：仓库根 pnpm examples:build，打开 examples/html/tabs.html；或 pnpm demo 访问 /tabs。
 * 前置：项目已声明的 Node/pnpm/React，无额外账号、服务或网络。
 * 预期：四组独立代码/UI，用公开入口在本机完成交互。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Tabs } from 'block-ui/tabs';
import { Button } from 'block-ui/button';
import 'block-ui/tabs/style.css';
import 'block-ui/button/style.css';
import { Input } from 'block-ui/input';
import 'block-ui/input/style.css';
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
  const [selection,setSelection]=useState('overview'),[automatic,setAutomatic]=useState(false),[keyboard,setKeyboard]=useState('overview');
  const items=[{key:'overview',label:'报告概览'},{key:'details',label:'明细数据'},{key:'notes',label:'研究备注'}];
  const keyboardItems=[items[0]!,{key:'loading',label:'暂不可用',disabled:true},items[1]!,items[2]!];
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Tabs · 分区阅读</p><h1>面板切换与键盘阅读</h1><p className="example-description">默认手动激活；左右键移动焦点，Enter或Space切换面板。</p></header><div className="example-panels">
<section className="example-panel"><h2>按分区阅读报告</h2><p className="example-description">当前分区由宿主保存，标签与内容关联。</p><Preview code={['<Tabs label="报告分区" items={items} value={selection}','  onValueChange={setSelection} renderPanel={key =>','    <p>{key === "overview" ? "季度收入同比增长12%"','      : key === "details" ? "华东 48 · 华南 36 · 华北 28" : "待复核季节性因素"}</p>} />'].join('\n')}><Tabs label="报告分区" items={items} value={selection} onValueChange={setSelection} renderPanel={key=><p>{key==='overview'?'季度收入同比增长12%':key==='details'?'华东 48 · 华南 36 · 华北 28':'待复核季节性因素'}</p>} /><p className="example-result" role="status">当前分区：{selection}</p></Preview></section>
<section className="example-panel"><h2>选择键盘激活方式</h2><p className="example-description">方向键跳过禁用项，Home/End到两端；自动模式用于已就绪的内容。</p><Preview code={['<Tabs label="键盘浏览" items={keyboardItems}','  activationMode={automatic ? "automatic" : "manual"}','  onValueChange={setKeyboard} renderPanel={key => <p>正在阅读：{key}</p>} />','<Button onClick={() => setAutomatic(value => !value)}>切换激活方式</Button>'].join('\n')}><Tabs label="键盘浏览" items={keyboardItems} activationMode={automatic?'automatic':'manual'} onValueChange={setKeyboard} renderPanel={key=><p>正在阅读：{key}</p>} /><div className="example-actions"><Button variant="outline" onClick={()=>setAutomatic(value=>!value)}>切换激活方式</Button></div><p className="example-result" data-testid="tabs-keyboard">{automatic?'自动':'手动'}激活，当前：{keyboard}</p></Preview></section>
<section className="example-panel"><h2>保留或卸载草稿</h2><p className="example-description">在概览里填写，再切走返回；默认保留草稿，按需挂载会重新初始化。</p><Preview code={['<Tabs label="保留草稿" items={items}','  renderPanel={key => <input aria-label={"保留-" + key} defaultValue="" />} />','<Tabs label="按需草稿" items={items} mountPolicy="unmount"','  renderPanel={key => <input aria-label={"按需-" + key} defaultValue="" />} />'].join('\n')}><Tabs label="保留草稿" items={items} renderPanel={key=><label>保留-{key}<Input aria-label={'保留-'+key} defaultValue="" /></label>} /><Tabs label="按需草稿" items={items} mountPolicy="unmount" renderPanel={key=><label>按需-{key}<Input aria-label={'按需-'+key} defaultValue="" /></label>} /></Preview></section>
<section className="example-panel"><h2>纵向布局与区域主题</h2><p className="example-description">纵向用上下键，长标题可换行，深色区保持可读的选中和焦点。</p><Preview code={['<div data-bu-theme="dark" dir="rtl">','  <Tabs label="主题分区" orientation="vertical" variant="pill"','    items={items} renderPanel={key => <p>主题内容：{key}</p>} />','</div>'].join('\n')}><div data-bu-theme="dark" dir="rtl" style={{padding:16,borderRadius:8}}><Tabs label="主题分区" orientation="vertical" variant="pill" items={[{key:'overview',label:'概览'},{key:'notes',label:'长期研究与跨区域经营分析备注'}]} renderPanel={key=><p>主题内容：{key}</p>} /></div></Preview></section>
</div></main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Tabs 示例需要 HTML 中存在 #root 容器。');
createRoot(root).render(<Example />);
