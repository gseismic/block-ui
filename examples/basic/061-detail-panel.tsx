/**
 * 用途：DetailPanel 的独立任务例子；界面待用户确认。
 * 运行：仓库根 pnpm examples:build 后打开 examples/html/detail-panel.html；或 pnpm demo 访问 /detail-panel。
 * 前置：项目已声明的 Node/pnpm/React，无后端或额外服务。
 * 预期：完成真实任务，自适应 PC/移动/PAD；宽屏左代码右 UI，窄屏上下排列。
 */
import { useState, useRef, useEffect, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { DetailPanel, type DetailPanelSection } from 'block-ui/detail-panel';
import { Button } from 'block-ui/button';
import 'block-ui/detail-panel/style.css';
import 'block-ui/theme.css';
const pageStyles = `
body { margin: 0; background: #f8fafc; }
.example-field select { box-sizing: border-box; min-width: 44px; max-width: 100%; min-height: 44px; font: inherit; }
.example-toggle { display: flex; align-items: center; gap: 8px; min-height: 44px; }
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

function Page({ children }: { children: ReactNode }) {
 return <main className="example-page" data-bu-theme="light"><style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a><header className="example-header"><p className="example-kicker">DetailPanel</p><h1>阅读对象详情与独立内容分区</h1><p className="example-description">先完成常用任务，再查看状态与可选配置。</p></header><div className="example-panels">{children}</div></main>;
}

const sections: DetailPanelSection[] = [{ key: 'basic', title: '基本信息', items: [{ key: 'name', label: '名称', value: '月度报告' }, { key: 'count', label: '记录数', value: 0 }] }, { key: 'notes', title: '补充说明', items: [] }];
function Example() {
  const [hide, setHide] = useState(false), [state, setState] = useState<'idle' | 'loading' | 'error'>('idle'), [custom, setCustom] = useState('未打开');
  return <Page><section className="example-panel" aria-labelledby="detail-basic"><h2 id="detail-basic">分区阅读与空节策略</h2><p className="example-description">零值保留；空节默认显示占位，也可以由宿主隐藏。</p>
    <Preview code={'<DetailPanel title="报告详情" sections={sections}\n  columns={{base: 1, lg: 2}} emptySections={hide ? "hide" : "show"} />'}>
      <DetailPanel title="报告详情" sections={sections} columns={{ base: 1, lg: 2 }} emptySections={hide ? 'hide' : 'show'} actions={<Button variant="outline" onClick={() => setHide(value => !value)}>{hide ? '显示空节' : '隐藏空节'}</Button>} />
    </Preview></section>
    <section className="example-panel" aria-labelledby="detail-custom"><h2 id="detail-custom">特殊内容与失败恢复</h2><p className="example-description">自定义节允许没有普通字段；动作由调用者显式提供。</p>
      <Preview code={'<DetailPanel title="来源与恢复" sections={special} loadState={state}\n  onRetry={() => setState("idle")}\n  renderSection={section => <a href="#source">查看来源说明</a>} />'}>
        <DetailPanel title="来源与恢复" sections={[{ key: 'source', title: '来源说明', items: [] }]} emptySections="hide" loadState={state} onRetry={() => setState('idle')}
          renderSection={() => <><p>这份报告使用本地演示数据。</p><Button variant="outline" onClick={() => setCustom('已打开来源说明')}>查看来源说明</Button></>} />
        <div className="example-actions"><Button onClick={() => setState('loading')}>载入详情</Button><Button onClick={() => setState('error')}>模拟详情失败</Button><Button onClick={() => setState('idle')}>确认详情结果</Button></div>
        <p className="example-result" data-testid="detail-action">{custom}</p>
      </Preview></section></Page>;
}
const root = document.getElementById('root');
if (!root) throw new Error('DetailPanel 示例需要 HTML 中存在 #root。');
createRoot(root).render(<Example />);
