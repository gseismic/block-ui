/**
 * 用途：Accordion 的独立分组用法，界面待用户确认。
 * 运行：仓库根 pnpm examples:build，打开 examples/html/accordion.html；或 pnpm demo 访问 /accordion。
 * 前置：项目已声明的 Node/pnpm/React，无额外后端或账号。
 * 预期：只用公开入口，浏览器内完成各组真实操作；自适应PC/移动/PAD。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Accordion } from 'block-ui/accordion';
import { Button } from 'block-ui/button';
import 'block-ui/accordion/style.css';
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
  const [opened,setOpened]=useState<string[]>([]);
  const items=[{key:'summary',title:'报告摘要'},{key:'method',title:'统计口径'},{key:'notes',title:'研究备注'}];
  return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">Accordion · 分段阅读</p><h1>折叠阅读与分组草稿</h1><p className="example-description">标题保留原生按钮语义；业务按需要选择保留或卸载内容。</p></header><div className="example-panels">
<section className="example-panel"><h2>逐段阅读报告</h2><p className="example-description">默认单开且全部折叠，Enter或Space与点击使用同一意图。</p><Preview code={['<Accordion items={items} expandedKeys={opened}','  onExpandedChange={setOpened} renderContent={key =>','    <p>{key === "summary" ? "季度收入同比增长12%" : "报告统计与研究说明"}</p>} />'].join('\n')}><Accordion aria-label="报告章节" items={items} expandedKeys={opened} onExpandedChange={setOpened} renderContent={key=><p>{key==='summary'?'季度收入同比增长12%':'报告统计与研究说明'}</p>} /><p className="example-result" role="status">已展开：{opened.join('、')||'无'}</p></Preview></section>
<section className="example-panel"><h2>同时填写多个分组</h2><p className="example-description">多开保留各段输入，关闭再打开仍可继续编辑。</p><Preview code={['<Accordion aria-label="分组编辑" items={items} mode="multiple"','  defaultExpandedKeys={["summary","method"]}','  renderContent={key => <Input aria-label={"编辑-" + key} defaultValue="" />} />'].join('\n')}><Accordion aria-label="分组编辑" items={items} mode="multiple" defaultExpandedKeys={['summary','method']} renderContent={key=><Input aria-label={'编辑-'+key} defaultValue="" />} /></Preview></section>
<section className="example-panel"><h2>按需挂载内容</h2><p className="example-description">内容较重或希望重新初始化时显式卸载；标题与面板关联保留。</p><Preview code={['<Accordion aria-label="按需编辑" items={items} mountPolicy="unmount"','  renderContent={key => <Input aria-label={"按需-" + key} defaultValue="" />} />'].join('\n')}><Accordion aria-label="按需编辑" items={items} mountPolicy="unmount" renderContent={key=><Input aria-label={'按需-'+key} defaultValue="" />} /></Preview></section>
<section className="example-panel"><h2>卡片外观与不可用分组</h2><p className="example-description">长标题可换行，禁用分组不响应展开；界面样式留待确认。</p><Preview code={['<div data-bu-theme="dark" dir="rtl">','  <Accordion items={themeItems} variant="cards" iconPlacement="start"','    renderContent={key => <p>主题内容：{key}</p>} />','</div>'].join('\n')}><div data-bu-theme="dark" dir="rtl" style={{padding:16,borderRadius:8}}><Accordion aria-label="主题章节" items={[{key:'long',title:'跨区域经营分析与长期研究备注'.repeat(2)},{key:'later',title:'尚未开放的研究',disabled:true}]} variant="cards" iconPlacement="start" renderContent={key=><p>主题内容：{key}</p>} /></div></Preview></section>
</div></main>;
}
const root=document.getElementById('root');
if(!root)throw new Error('Accordion 示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
