// 用途：以代码/UI 对照展示内容分区、卡片变体、部位样式与嵌套主题。
// 仓库运行：根目录 pnpm install、pnpm demo，打开打印地址下的 /card。
// 离线运行：pnpm examples:build 后双击 examples/html/card.html。
// 独立运行：安装本库打包文件、React/ReactDOM，TSX 项目提供 #root 并以本文件为入口。
// 预期：卡片内按钮更新收藏状态；嵌套卡片不继承外层的局部圆角/背景；无需后端。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Card } from 'block-ui/card';
import { Button } from 'block-ui/button';
import 'block-ui/card/style.css';
import 'block-ui/button/style.css';
import 'block-ui/theme.css';

const pageStyles = `
  body { margin: 0; }
  .example-page {
    box-sizing: border-box; max-width: 1160px; margin: auto; padding: 20px clamp(16px, 4vw, 48px) 64px;
    font: 15px/1.55 "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif;
    counter-reset: section;
  }
  .example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; text-decoration: none; }
  .example-back:hover { color: #1d4ed8; text-decoration: underline; }
  .example-header { position: relative; margin: 16px 0 28px; border-bottom: 1px solid #dde4ef; padding-bottom: 24px; }
  .example-header h1 { margin: 4px 0; font-size: clamp(26px, 4vw, 36px); line-height: 1.4; letter-spacing: -.025em; }
  .example-kicker { margin: 0; color: #1d4ed8; font: 600 14px/1.5 ui-monospace, monospace; }
  .example-description { margin: 4px 0 16px; color: #536079; font-size: 14px; }
  .example-header .example-description { margin: 8px 0 0; }
  .example-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 36px; }
  .example-panel { min-width: 0; counter-increment: section; }
  .example-panel h2 { display: flex; align-items: center; gap: 12px; margin: 0; font-size: 20px; }
  .example-panel h2::before { content: counter(section, decimal-leading-zero); color: #315aba; font: 600 14px ui-monospace, monospace; }
  .example-comparison {
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border: 1px solid #dbe3ef;
    border-radius: 16px; box-shadow: 0 4px 12px #18376a06; background: linear-gradient(to right, #f5f8fd 50%, white 50%);
  }
  .example-source, .example-preview { box-sizing: border-box; min-width: 0; padding: 20px 24px 24px; }
  .example-source {
    margin: 0; max-height: 24rem; overflow: auto; scrollbar-width: thin; border-inline-end: 1px solid #dde4ef;
    color: #26456e; font: 13px/1.7 ui-monospace, monospace; tab-size: 2; white-space: pre-wrap; overflow-wrap: anywhere; border-radius: 16px 0 0 16px;
  }
  .example-source:focus-visible { outline: 2px solid #2563eb; outline-offset: -2px; }
  .example-preview { overflow-wrap: anywhere; }
  .example-source::before, .example-preview::before {
    display: block; margin-bottom: 16px; font: 600 12px/20px sans-serif; letter-spacing: .06em; color: #526582;
  }
  .example-source::before { content: "JSX"; }
  .example-preview::before { content: "交互预览"; color: #1d4ed8; }
  .example-result { margin: 16px 0 0; padding: 10px 12px; border-radius: 8px; color: #36537a; background: #eff5ff; font-size: 14px; }
  .example-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .example-theme { padding: 16px; border: 1px solid #dae2ec; border-radius: 12px; }
  .example-preview a { color: #1d4ed8; }
  .example-preview .bu-card__body p { margin: 0; }
  @media (max-width: 760px) {
    .example-page { padding: 8px 16px 40px; }
    .example-header { margin: 8px 0 20px; padding-bottom: 16px; }
    .example-grid { gap: 28px; }
    .example-comparison { grid-template-columns: minmax(0, 1fr); background: white; }
    .example-source, .example-preview { padding: 16px; }
    .example-source { background: #f5f8fd; max-height: 140px; border-radius: 16px 16px 0 0; border: 0; border-bottom: 1px solid #dde4ef; }
    .example-source::before, .example-preview::before { margin-bottom: 8px; }
  }
`;

function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison">
    <pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre>
    <div className="example-preview">{children}</div>
  </div>;
}

function Example() {
  const [saved, setSaved] = useState(false);
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style>
    <a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header">
      <p className="example-kicker">Card · 内容</p>
      <h1>卡片与内容分区</h1>
      <p className="example-description">查看报告摘要，试用卡片里的收藏操作。</p>
    </header>
    <div className="example-grid">
      <section className="example-panel" aria-labelledby="card-detail">
        <h2 id="card-detail">详情与操作</h2>
        <p className="example-description">点击「收藏报告」切换收藏状态。点击正文不会触发收藏。</p>
        <Preview code={`const [saved, setSaved] = useState(false);

<Card title="月度报告" description="本月经营数据摘要"
  actions={<Button variant="outline" aria-pressed={saved}
    onClick={() => setSaved(value => !value)}>
    {saved ? '取消收藏' : '收藏报告'}
  </Button>}
  footer={<small>最近更新：2026-11-15</small>}>
  <p>营业收入同比增长 12%，详细指标由业务内容提供。</p>
</Card>
<p role="status">{saved ? '报告已收藏' : '报告尚未收藏'}</p>`}>
          <Card title="月度报告" description="本月经营数据摘要"
            actions={<Button variant="outline" aria-pressed={saved} onClick={() => setSaved(value => !value)}>{saved ? '取消收藏' : '收藏报告'}</Button>}
            footer={<small>最近更新：2026-11-15</small>}>
            <p>营业收入同比增长 12%，详细指标由业务内容提供。</p>
          </Card>
          <p className="example-result" role="status">{saved ? '报告已收藏' : '报告尚未收藏'}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="card-variants">
        <h2 id="card-variants">外观</h2>
        <p className="example-description">描边、填充与投影保持同样的内容结构。</p>
        <Preview code={`<Card title="描边卡片">默认 outlined。</Card>
<Card title="填充卡片" variant="filled">柔和的内容背景。</Card>
<Card title="投影卡片" variant="elevated">用投影区分层次。</Card>`}>
          <div className="example-stack">
            <Card title="描边卡片">默认 outlined。</Card>
            <Card title="填充卡片" variant="filled">柔和的内容背景。</Card>
            <Card title="投影卡片" variant="elevated">用投影区分层次。</Card>
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="card-content">
        <h2 id="card-content">无标题与长内容</h2>
        <p className="example-description">可省略标题；使用可访问名称表达容器意图。连续长文本也能换行。</p>
        <Preview code={`<Card aria-label="补充信息">只有正文，不预留空标题区。</Card>
<Card title="连续长标识" padding={8}>
  REPORT_20261115_ABCDEFGHIJKLMNOPQRSTUVWXYZ_0123456789
</Card>`}>
          <div className="example-stack">
            <Card aria-label="补充信息">只有正文，不预留空标题区。</Card>
            <Card title="连续长标识" padding={8}>REPORT_20261115_ABCDEFGHIJKLMNOPQRSTUVWXYZ_0123456789</Card>
          </div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="card-parts">
        <h2 id="card-parts">部位与局部外观</h2>
        <p className="example-description">根样式控制卡片，header/body/footer 可分别调整。</p>
        <Preview code={`<Card title="自定义卡片" padding={24}
  style={{ '--bu-card-radius': '16px', '--bu-card-border': '#8b5cf6' }}
  partStyles={{ body: { color: '#6d28d9' }, footer: { fontSize: 14 } }}
  footer="正文样式仅作用于本卡片的 body。">
  单个实例的颜色与圆角例外。
</Card>`}>
          <Card title="自定义卡片" padding={24}
            style={{ '--bu-card-radius': '16px', '--bu-card-border': '#8b5cf6' }}
            partStyles={{ body: { color: '#6d28d9' }, footer: { fontSize: 14 } }} footer="正文样式仅作用于本卡片的 body。">
            单个实例的颜色与圆角例外。
          </Card>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="card-theme">
        <h2 id="card-theme">主题与嵌套隔离</h2>
        <p className="example-description">语义主题继承；外层的实例背景与圆角在内层重新使用默认值。</p>
        <Preview code={`<div data-bu-theme="dark">
  <Card title="深色卡片" variant="filled">跟随区域主题。</Card>
</div>
<Card title="外层卡片" style={{ '--bu-card-radius': '24px',
  '--bu-card-bg': '#eff6ff' }}>
  <Card title="内层卡片">使用默认白色背景与圆角。</Card>
</Card>`}>
          <div className="example-stack">
            <div className="example-theme" data-bu-theme="dark"><Card title="深色卡片" variant="filled">跟随区域主题。</Card></div>
            <Card title="外层卡片" style={{ '--bu-card-radius': '24px', '--bu-card-bg': '#eff6ff' }}>
              <Card title="内层卡片">使用默认白色背景与圆角。</Card>
            </Card>
          </div>
        </Preview>
      </section>
    </div>
  </main>;
}

const container = document.getElementById('root');
if (!container) throw new Error('示例需要一个 id="root" 的容器');
createRoot(container).render(<Example />);
