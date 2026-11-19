// 用途：对照六款机械键帽，实际提交、取消或下载示例报告，并查看加载态。
// 仓库运行：在根目录执行 pnpm install、pnpm demo，打开终端地址下的 /button-keycaps。
// 离线 HTML：pnpm examples:build 后打开 examples/html/button-keycaps.html。
// 独立运行：安装 React、ReactDOM 和本库，在 TSX 项目提供 #root，并以本文件为入口。
// 预期：按下时键面下沉，松开后恢复并显示操作结果。下载生成本地文本文件。
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, type ButtonVariant } from 'block-ui/button';
import { IconButton } from 'block-ui/icon-button';
import 'block-ui/icon-button/style.css';
import 'block-ui/button/keycap.css';

const pageStyles = `
  body { margin: 0; background: #f4f6fa; color: #1b2333; font: 16px/1.5 system-ui, sans-serif; }
  .example-page { box-sizing: border-box; max-width: 1280px; margin: auto; padding: 24px clamp(16px, 3vw, 40px) 56px; }
  .example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; text-underline-offset: 4px; }
  .example-header { margin: 18px 0 28px; }
  .example-header h1 { margin: 0; font-size: clamp(28px, 4vw, 42px); line-height: 1.2; }
  .example-header p { margin: 10px 0 0; color: #475569; }
  .example-comparison { display: grid; grid-template-columns: minmax(260px, 1fr) minmax(0, 2.6fr); gap: 22px; align-items: start; }
  .example-source { min-width: 0; margin: 0; padding: 18px 16px; overflow: auto; border-radius: 12px; color: #e2e8f0; background: #151e2e; font: 13px/1.65 ui-monospace, monospace; }
  .example-source:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
  .example-preview { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .keycap-sample { min-width: 0; border: 1px solid #151b261a; border-radius: 16px; padding: 18px; background: linear-gradient(145deg, #ebeff6, #dde2ec); }
  .keycap-sample[data-palette="keycap-retro"] { background: linear-gradient(145deg, #f6eee5, #e8ddd1); }
  .keycap-sample[data-palette="keycap-rounded"] { background: linear-gradient(145deg, #fff4ed, #f4e8e0); }
  .keycap-sample[data-palette="keycap-transparent"] { background: linear-gradient(145deg, #e9f3ff, #c4dbf3); }
  .keycap-sample:is([data-palette="keycap-rgb"], [data-palette="keycap-industrial"]) {
    color: #f7f9fc;
    --bu-focus: #a6d1ff;
    background: linear-gradient(145deg, #313c4e, #242b3a);
  }
  .keycap-sample[data-palette="keycap-industrial"] { background: linear-gradient(145deg, #545b64, #404650); }
  .keycap-sample h2 { margin: 0; font-size: 20px; line-height: 1.3; }
  .keycap-sample code { display: block; margin-top: 4px; font: 12px/1.4 ui-monospace, monospace; }
  .keycap-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 8px; margin-top: 16px; font-size: 14px; --bu-control-padding: 12px; --bu-space-2: 6px; }
  .keycap-actions > .bu-button:not(.bu-icon-button) { flex: 1 1 auto; }
  .keycap-status { min-block-size: 1.4em; margin: 12px 0 0; font-size: 13px; }
  @media (max-width: 1080px) { .example-comparison { grid-template-columns: minmax(0, 1fr); } }
  @media (max-width: 690px) { .example-preview { grid-template-columns: minmax(0, 1fr); } }
`;

type KeycapVariant = Extract<ButtonVariant, `keycap-${string}`>;

const keycaps = [
  ['keycap-classic', '经典双色'],
  ['keycap-retro', '复古米灰'],
  ['keycap-rounded', '圆润球帽'],
  ['keycap-transparent', '透明键帽'],
  ['keycap-rgb', 'RGB 边光'],
  ['keycap-industrial', '工业深灰'],
] as const satisfies readonly (readonly [KeycapVariant, string])[];

const saveIcon = (
  <svg width="1.15em" height="1.15em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 3h12l4 4v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v7h8V3M8 21v-6h8v6" />
  </svg>
);
const downloadIcon = (
  <svg width="1.2em" height="1.2em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v12m-4-4 4 4 4-4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
  </svg>
);

function KeycapSample({ variant, label }: { variant: KeycapVariant; label: string }) {
  const [message, setMessage] = useState('');

  function downloadReport() {
    const report = new Blob(['报告示例\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(report);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'report.txt';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage('已发起报告下载');
  }

  return (
    <section className="keycap-sample" data-palette={variant} aria-labelledby={variant}>
      <h2 id={variant}>{label}</h2>
      <code>{variant}</code>
      <form className="keycap-actions" onSubmit={event => {
        event.preventDefault();
        setMessage('已提交示例报告');
      }}>
        <Button variant={variant} size="lg" type="submit" icon={saveIcon}>保存</Button>
        <Button variant={variant} size="lg" tone="neutral" onClick={() => setMessage('已取消保存')}>取消</Button>
        <IconButton variant={variant} size="lg" tone="primary" aria-label="下载报告" icon={downloadIcon} onClick={downloadReport} />
        <Button variant={variant} size="lg" icon={saveIcon} loading loadingLabel="保存中">保存</Button>
      </form>
      <p className="keycap-status" role="status">{message}</p>
    </section>
  );
}

const code = `import { Button } from 'block-ui/button';
import { IconButton }
  from 'block-ui/icon-button';
import 'block-ui/icon-button/style.css';
import 'block-ui/button/keycap.css';

const variant = 'keycap-classic';

<Button variant={variant} type="submit"
  icon={saveIcon}>保存</Button>
<Button variant={variant} tone="neutral"
  onClick={cancelEdit}>取消</Button>
<IconButton variant={variant}
  tone="primary" aria-label="下载报告"
  icon={downloadIcon}
  onClick={downloadReport} />
<Button variant={variant} icon={saveIcon}
  loading loadingLabel="保存中">
  保存
</Button>`;

function Example() {
  return (
    <main className="example-page">
      <style>{pageStyles}</style>
      <a className="example-back" href="./index.html">← 全部组件</a>
      <header className="example-header">
        <h1>机械键帽按钮</h1>
        <p>按住看键面下沉，松开可保存、取消或下载示例报告。</p>
      </header>
      <div className="example-comparison">
        <pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre>
        <div className="example-preview">
          {keycaps.map(([variant, label]) => <KeycapSample key={variant} variant={variant} label={label} />)}
        </div>
      </div>
    </main>
  );
}

const container = document.getElementById('root');
if (!container) throw new Error('示例需要一个 id="root" 的容器');
createRoot(container).render(<Example />);
