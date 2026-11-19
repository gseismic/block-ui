// 对照六款机械键帽和实例外观配置，实际提交、取消或下载示例报告。
// 仓库运行：在根目录执行 pnpm install、pnpm demo，打开终端地址下的 /button-keycaps。
// 离线 HTML：pnpm examples:build 后打开 examples/html/button-keycaps.html。
// 独立运行：安装 React、ReactDOM 和本库，在 TSX 项目提供 #root，并以本文件为入口。
// 预期：按下时键面下沉，松开后恢复并显示操作结果。下载生成本地文本文件。
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, type ButtonStyle, type ButtonVariant } from 'block-ui/button';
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
  .example-config-link { display: inline-flex; align-items: center; min-block-size: 44px; color: #24549a; font-size: 14px; text-underline-offset: 4px; }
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
  .keycap-configurations { margin-block-start: 44px; scroll-margin-block-start: 24px; }
  .keycap-configurations > h2 { margin: 0; font-size: 27px; line-height: 1.25; }
  .keycap-config-example { margin-block-start: 16px; padding: 18px; border: 1px solid #dbe2ec; border-radius: 16px; background: #fff; }
  .keycap-config-example h3 { margin: 0 0 12px; font-size: 20px; }
  .keycap-config-layout { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 18px; align-items: start; }
  .keycap-config-layout .example-source { white-space: pre-wrap; overflow-wrap: anywhere; }
  .keycap-config-preview { min-inline-size: 0; padding: 16px; border: 1px solid #151b261a; border-radius: 12px; background: #eef2f7; }
  .keycap-config-preview[data-config="keycap-opacity"] { background: repeating-linear-gradient(135deg, #eaf3ff 0 11px, #d7e6fa 11px 22px); }
  .keycap-config-preview[data-config="keycap-shadows"] { background: #f4ebe1; }
  .keycap-config-options { display: flex; flex-wrap: wrap; gap: 10px; font-size: 14px; --bu-control-padding: 10px; }
  .keycap-config-options > .bu-button { flex: 1 1 82px; }
  @media (max-width: 1080px) { .example-comparison { grid-template-columns: minmax(0, 1fr); } }
  @media (max-width: 860px) { .keycap-config-layout { grid-template-columns: minmax(0, 1fr); } }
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

type AppearanceGroup = {
  id: string;
  title: string;
  variant: KeycapVariant;
  samples: readonly { label: string; style: ButtonStyle; disabled?: boolean }[];
};

const appearanceGroups: readonly AppearanceGroup[] = [
  {
    id: 'keycap-colors',
    title: '配色',
    variant: 'keycap-classic',
    samples: [
      {
        label: '深靛蓝',
        style: { '--bu-button-bg': '#263d6f', '--bu-button-fg': '#ffffff', '--bu-button-border': '#1d305b' },
      },
      {
        label: '雾紫',
        style: { '--bu-button-bg': '#d6c9f4', '--bu-button-fg': '#382452', '--bu-button-border': '#8b71af' },
      },
      {
        label: '薄荷绿',
        style: { '--bu-button-bg': '#baead7', '--bu-button-fg': '#143e32', '--bu-button-border': '#609c87' },
      },
    ],
  },
  {
    id: 'keycap-opacity',
    title: '透明度',
    variant: 'keycap-transparent',
    samples: [
      { label: '键面 40%', style: { '--bu-button-bg': 'rgb(141 192 246 / 40%)' } },
      { label: '键面 80%', style: { '--bu-button-bg': 'rgb(141 192 246 / 80%)' } },
      { label: '整钮 75%', style: { '--bu-button-bg': 'rgb(141 192 246 / 80%)', opacity: 0.75 } },
    ],
  },
  {
    id: 'keycap-shadows',
    title: '阴影',
    variant: 'keycap-retro',
    samples: [
      {
        label: '贴面阴影',
        style: { '--bu-button-shadow': 'inset 0 1px 1px #fff9, 0 2px 0 #9f8871, 0 2px 3px #472d2028' },
      },
      {
        label: '深投影',
        style: { '--bu-button-shadow': 'inset 0 1px 1px #fff9, 0 2px 0 #9f8871, 0 5px 10px #472d2059' },
      },
    ],
  },
  {
    id: 'keycap-states',
    title: '交互状态',
    variant: 'keycap-classic',
    samples: [
      {
        label: '悬停或按下',
        style: {
          '--bu-button-hover-bg': '#daebff',
          '--bu-button-hover-border': '#658bbc',
          '--bu-button-active-bg': '#adcaee',
          '--bu-button-active-shadow': 'inset 0 1px 2px #3e5e8466, 0 1px 0 #526d90',
        },
      },
      {
        label: '禁用样式',
        disabled: true,
        style: {
          '--bu-button-disabled-bg': '#e7e0ec',
          '--bu-button-disabled-fg': '#5a4965',
          '--bu-button-disabled-border': '#c0afca',
        },
      },
    ],
  },
];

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

function appearanceCode({ variant, samples }: AppearanceGroup) {
  const buttons = samples.map(({ label, disabled, style }) => {
    const settings = JSON.stringify(style, null, 2).replaceAll('\n', '\n    ');
    return `    <Button variant="${variant}" size="lg"${disabled ? ' disabled' : ''} style={${settings}}>${label}</Button>`;
  });

  return `import { Button } from 'block-ui/button';
import 'block-ui/button/keycap.css';

export function Example() {
  return <>
${buttons.join('\n\n')}
  </>;
}`;
}

function AppearanceExample({ group }: { group: AppearanceGroup }) {
  const [tried, setTried] = useState('');
  const heading = `${group.id}-title`;

  return (
    <section className="keycap-config-example" aria-labelledby={heading}>
      <h3 id={heading}>{group.title}</h3>
      <div className="keycap-config-layout">
        <pre className="example-source" tabIndex={0} aria-label={`${group.title} JSX 代码`}>
          <code>{appearanceCode(group)}</code>
        </pre>
        <div className="keycap-config-preview" data-config={group.id}>
          <div className="keycap-config-options">
            {group.samples.map(({ label, style, disabled }) => (
              <Button key={label} variant={group.variant} size="lg" style={style} disabled={disabled}
                onClick={() => setTried(label)}>{label}</Button>
            ))}
          </div>
          <p className="keycap-status" role="status">{tried ? `已试用 ${tried}` : ''}</p>
        </div>
      </div>
    </section>
  );
}

function Example() {
  useEffect(() => {
    if (location.hash === '#keycap-configurations') {
      document.getElementById('keycap-configurations')?.scrollIntoView();
    }
  }, []);

  return (
    <main className="example-page">
      <style>{pageStyles}</style>
      <a className="example-back" href="./index.html">← 全部组件</a>
      <header className="example-header">
        <h1>机械键帽按钮</h1>
        <p>按住看键面下沉，松开可保存、取消或下载示例报告。</p>
        <a className="example-config-link" href="#keycap-configurations">查看配置与代码 ↓</a>
      </header>
      <div className="example-comparison">
        <pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre>
        <div className="example-preview">
          {keycaps.map(([variant, label]) => <KeycapSample key={variant} variant={variant} label={label} />)}
        </div>
      </div>
      <section className="keycap-configurations" id="keycap-configurations" aria-labelledby="keycap-configurations-title">
        <h2 id="keycap-configurations-title">外观配置与代码</h2>
        {appearanceGroups.map(group => <AppearanceExample key={group.id} group={group} />)}
      </section>
    </main>
  );
}

const container = document.getElementById('root');
if (!container) throw new Error('示例需要一个 id="root" 的容器');
createRoot(container).render(<Example />);
