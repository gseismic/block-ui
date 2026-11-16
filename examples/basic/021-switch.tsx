/**
 * 用途：通知设置、原生偏好表单、宿主异步确认/失败与外观主题，四组代码/UI，适应PC、移动端与PAD（含横竖屏）。
 * 运行：仓库根 pnpm examples:build 后双击 examples/html/switch.html；或 pnpm demo 打开 /switch。
 * 前置：项目声明的Node/pnpm/React环境，无账号、后端或网络；保存为本地延时模拟。
 * 预期：顶部PC/移动端/PAD切换真实视口并保留设置；原生表单与保存成功/失败可操作。
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Switch } from 'block-ui/switch';
import { Button } from 'block-ui/button';
import 'block-ui/switch/style.css';
import 'block-ui/button/style.css';
import 'block-ui/theme.css';
const pageStyles = `
body { margin: 0; background: #f8fafc; }
.example-page { box-sizing: border-box; max-width: 1120px; margin: auto; padding: 40px 24px 64px; font: 16px/1.5 system-ui, sans-serif; }
.example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; text-underline-offset: 4px; }
.example-header { margin: 24px 0 32px; } .example-header h1 { margin: 8px 0; font-size: 32px; line-height: 1.25; }
.example-kicker { color: #475569; font-size: 12px; } .example-description { margin: 8px 0 24px; color: #475569; font-size: 14px; }
.example-panels { display: grid; gap: 24px; } .example-panel { min-width: 0; padding: 24px; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; }
.example-panel h2:not(.bu-heading) { margin: 0; font-size: 24px; }
.example-comparison { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: start; }
.example-source { box-sizing: border-box; min-width: 0; max-width: 100%; margin: 0; padding: 16px; overflow: auto; border: 1px solid #e2e8f0; border-radius: 8px; color: #e2e8f0; background: #0f172a; font: 14px/1.6 ui-monospace, monospace; tab-size: 2; }
.example-source:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; } .example-preview { min-width: 0; overflow-wrap: anywhere; }
.example-result { margin: 16px 0 0; padding: 12px 16px; color: #334155; background: #f1f5f9; border-radius: 8px; font-size: 14px; }
.example-tile { box-sizing: border-box; padding: 12px; border: 1px solid #e2e8f0; border-radius: 8px; background: #f8fafc; }
.example-options { display: flex; align-items: center; gap: 8px; min-height: 44px; margin-bottom: 16px; font-size: 14px; }
@media (max-width: 760px) { .example-page { padding: 24px 16px 40px; } .example-comparison { grid-template-columns: minmax(0, 1fr); } }
`;
type ExampleView = 'full' | 'code' | 'screen';
function Preview({ code, children, view }: { code: string; children: ReactNode; view: ExampleView }) {
  const source = <pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre>;
  if (view === 'code') return source;
  if (view === 'screen') return <div className="example-preview">{children}</div>;
  return <div className="example-comparison">{source}<div className="example-preview">{children}</div></div>;
}
function ExampleGroup({ id, title, description, view, children }: { id: string; title: string; description: string; view: ExampleView; children: ReactNode }) {
  if (view === 'code') return <details className="example-panel" name="switch-code" open={id === 'switch-notice'}>
    <summary id={id}><h3>{title}</h3></summary><p className="example-description">{description}</p>{children}
  </details>;
  return <section className="example-panel" aria-labelledby={id}><h2 id={id}>{title}</h2><p className="example-description">{description}</p>{children}</section>;
}
function Example({ view = 'full' }: { view?: ExampleView }) {
  const [enabled, setEnabled] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fail, setFail] = useState(false);
  const [message, setMessage] = useState('尚未保存偏好');
  const [saveMessage, setSaveMessage] = useState('等待修改');
  useEffect(() => {
    if (view === 'screen' && window.parent !== window) window.parent.postMessage('block-ui:switch-preview-ready', '*');
  }, [view]);
  async function save(next: boolean) {
    setSaving(true); setSaveMessage('正在保存，保持上次确认值');
    await new Promise(resolve => setTimeout(resolve, 800));
    if (fail) setSaveMessage('保存失败，保持原设置');
    else { setSaved(next); setSaveMessage('设置已保存'); }
    setSaving(false);
  }
  const Container = view === 'code' ? 'section' : 'main', Title = view === 'code' ? 'h2' : 'h1';
  return <Container className={view === 'code' ? 'example-code' : `example-page${view === 'screen' ? ' example-screen' : ''}`} data-bu-theme="light" aria-label={view === 'code' ? 'Switch示例代码' : undefined}>
    <style>{pageStyles}</style>{view === 'full' && <a className="example-back" href="./index.html" target="_top">← 全部组件</a>}
    <header className="example-header">{view === 'full' && <p className="example-kicker">Switch · 表单</p>}<Title>{view === 'code' ? '调用代码' : '二态设置与保存确认'}</Title>{view === 'full' && <p className="example-description">开关使用固定名称，原生checked表示状态，业务确认由宿主处理。</p>}</header>
    <div className="example-panels">
      <ExampleGroup id="switch-notice" title="即时通知设置" description="受控checked跟随宿主；可见开启/关闭文字不会改变辅助名称。" view={view}>
        <Preview view={view} code={['const [enabled, setEnabled] = useState(false);', '<Switch label="接收报告通知" checked={enabled} showStateText', '  onChange={event => setEnabled(event.currentTarget.checked)} />'].join('\n')}>
          <Switch label="接收报告通知" checked={enabled} showStateText onChange={event => setEnabled(event.currentTarget.checked)} /><p data-testid="switch-example-enabled">{enabled ? '已开启报告通知' : '已关闭报告通知'}</p>
        </Preview>
      </ExampleGroup>
      <ExampleGroup id="switch-form" title="保存偏好表单" description="name/value按原生checkbox提交；未开启项省略，reset恢复defaultChecked。" view={view}>
        <Preview view={view} code={['<form onSubmit={event => {', '  event.preventDefault();', '  const values = new FormData(event.currentTarget).getAll("preferences");', '  setMessage("已保存偏好：" + (values.join("、") || "无"));', '}}>', '  <Switch label="每周摘要" name="preferences" value="weekly" defaultChecked />', '  <Switch label="异常提醒" name="preferences" value="alerts" />', '  <Button type="submit">保存偏好</Button>', '  <Button type="reset">恢复偏好</Button>', '</form>'].join('\n')}>
          <form onSubmit={event => { event.preventDefault(); const values = new FormData(event.currentTarget).getAll('preferences'); setMessage('已保存偏好：' + (values.join('、') || '无')); }} onReset={() => setMessage('已恢复默认偏好')}>
            <div style={{ display: 'grid', gap: 16, marginBottom: 16 }}><Switch label="每周摘要" name="preferences" value="weekly" defaultChecked /><Switch label="异常提醒" name="preferences" value="alerts" /></div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Button type="submit">保存偏好</Button><Button type="reset" variant="outline">恢复偏好</Button></div>
          </form><p className="example-result" role="status">{message}</p>
        </Preview>
      </ExampleGroup>
      <ExampleGroup id="switch-confirm" title="确认后更新设置" description="本地延时模拟保存。等待时禁用开关并保留原值；失败时不更新业务状态。" view={view}>
        <Preview view={view} code={['async function save(next: boolean) {', '  setSaving(true);', '  await new Promise(resolve => setTimeout(resolve, 800));', '  if (fail) setSaveMessage("保存失败，保持原设置");', '  else { setSaved(next); setSaveMessage("设置已保存"); }', '  setSaving(false);', '}', '<Switch label="自动归档报告" checked={saved} disabled={saving}', '  aria-busy={saving} showStateText', '  onChange={event => void save(event.currentTarget.checked)} />'].join('\n')}>
          <label className="example-options"><input type="checkbox" checked={fail} disabled={saving} onChange={event => setFail(event.currentTarget.checked)} />模拟保存失败</label><Switch label="自动归档报告" checked={saved} disabled={saving} aria-busy={saving} showStateText onChange={event => void save(event.currentTarget.checked)} /><p className="example-result" data-testid="switch-example-save">{saveMessage}</p>
        </Preview>
      </ExampleGroup>
      <ExampleGroup id="switch-theme" title="尺寸、状态与主题" description="轨道与圆点位置表达二态；方向、主题和实例变量可以局部覆盖。" view={view}>
        <Preview view={view} code={['<Switch label="锁定设置" checked disabled showStateText />', '<Switch label="英文反馈" showStateText stateText={{ on: "ON", off: "OFF" }} />', '<Switch label="反向设置" dir="rtl" />', '<Switch label="标签后置" labelPosition="end" />', '{(["sm", "md", "lg"] as const).map(controlSize =>', '  <Switch key={controlSize} label={"尺寸" + controlSize} controlSize={controlSize} />)}', '<div data-bu-theme="dark"><Switch label="深色设置" /></div>', '<Switch label="局部设置" defaultChecked style={{ "--bu-switch-on-bg": "#6d28d9" }} />'].join('\n')}>
          <div style={{ display: 'grid', gap: 16 }}><Switch label="锁定设置" checked disabled showStateText /><Switch label="英文反馈" showStateText stateText={{ on: 'ON', off: 'OFF' }} /><Switch label="反向设置" dir="rtl" /><Switch label="标签后置" labelPosition="end" />{(['sm', 'md', 'lg'] as const).map(controlSize => <Switch key={controlSize} label={'尺寸' + controlSize} controlSize={controlSize} />)}<Switch label="成功状态" tone="success" defaultChecked /><Switch label="警告状态" tone="warning" defaultChecked /><Switch label="危险状态" tone="danger" defaultChecked /><div data-bu-theme="dark" style={{ padding: 16, borderRadius: 8 }}><Switch label="深色设置" /></div><Switch label="局部设置" defaultChecked style={{ '--bu-switch-on-bg': '#6d28d9' }} /></div>
        </Preview>
      </ExampleGroup>
    </div>
  </Container>;
}
const devices = {
  pc: { label: 'PC', width: 1280, height: 900 },
  mobile: { label: '移动端', width: 390, height: 844 },
  pad: { label: 'PAD', width: 820, height: 1180 },
} as const;
const deviceStyles = `
.device-page { box-sizing: border-box; max-width: 1440px; margin: auto; padding: 16px 24px 40px; font: 16px/1.5 system-ui, sans-serif; }
.device-links, .device-toolbar, .device-buttons { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.device-links { justify-content: space-between; gap: 16px; } .device-links a { display: inline-flex; align-items: center; min-height: 44px; color: #475569; }
.device-heading { margin: 0; font-size: 24px; } .device-toolbar { position: sticky; top: 0; z-index: 1; gap: 16px; margin: 4px 0 8px; padding: 0 0 8px; background: #fff; }
.device-toolbar .bu-button { min-width: 64px; min-height: 44px; }
.device-description { margin: 16px 0; color: #475569; font-size: 14px; }
.device-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); align-items: start; gap: 24px; }
.device-previews { grid-column: 2; grid-row: 1; min-width: 0; display: grid; gap: 32px; }
.device-demo { min-width: 0; } .device-demo[hidden] { display: none; }
.device-caption { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; min-height: 32px; margin-bottom: 8px; }
.device-demo h2 { font-size: 20px; margin: 0; }
.device-caption .device-description { margin: 0; font-size: 12px; }
.example-code { grid-column: 1; grid-row: 1; min-width: 0; } .example-code .example-panel { padding: 16px; }
.example-code .example-panel h3 { margin: 0; font-size: 20px; } .example-code .example-header { margin: 0 0 8px; min-height: 32px; display: flex; align-items: center; } .example-code .example-header h2 { margin: 0; font-size: 20px; }
.example-code summary { min-height: 44px; cursor: pointer; align-content: center; }
.example-code summary h3 { display: inline; } .example-code summary:focus-visible { outline: 2px solid #2563eb; outline-offset: 4px; }
.device-workspace { min-width: 0; width: 100%; }
.device-shell { box-sizing: border-box; margin: auto; position: relative; padding: 12px; padding-top: 24px; border-radius: 24px; background: #1e293b; }
.device-shell[data-kind="mobile"] { border-radius: 32px; }
.device-shell[data-kind="pc"] { border-radius: 12px; }
.device-camera { position: absolute; top: 8px; left: calc(50% - 4px); width: 8px; height: 8px; border-radius: 50%; background: #64748b; }
.device-shell[data-kind="mobile"] .device-camera { width: 56px; height: 6px; left: calc(50% - 28px); }
.device-stage { position: relative; overflow: hidden; background: #fff; border-radius: 12px; }
.device-shell[data-kind="pc"] .device-stage { border-radius: 4px; }
.device-frame { position: absolute; inset: 0 auto auto 0; display: block; border: 0; transform-origin: top left; }
.monitor-stand { width: 80px; height: 32px; margin: auto; background: #cbd5e1; }
.monitor-base { width: 160px; height: 8px; margin: auto; border-radius: 8px; background: #94a3b8; }
.example-screen .example-panels { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.example-screen.example-page { padding: 16px; }
.example-screen .example-header { margin: 0 0 16px; }
.example-screen .example-header h1 { margin: 0; font-size: 24px; }
.example-screen .example-panel { padding: 16px; }
.example-screen .example-description { margin: 8px 0 16px; }
@media (min-width: 1100px) { .device-previews[data-device="pad"] { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; gap: 24px; } }
@media (max-width: 760px) { .device-page { padding: 16px; } .device-layout { grid-template-columns: minmax(0, 1fr); } .device-previews, .example-code { grid-column: 1; grid-row: auto; } .example-screen .example-panels { grid-template-columns: minmax(0, 1fr); } }
`;
function DeviceFrame({ id, kind, label, width, height, contentUrl, hidden = false }: { id: string; kind: keyof typeof devices; label: string; width: number; height: number; contentUrl: string; hidden?: boolean }) {
  const [availableWidth, setAvailableWidth] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const workspace = useRef<HTMLDivElement>(null), frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const element = workspace.current;
    if (!element) return;
    const observer = new ResizeObserver(entries => setAvailableWidth(entries[0]!.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const timeout = window.setTimeout(() => setStatus('error'), 10000);
    function ready(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow || event.data !== 'block-ui:switch-preview-ready') return;
      window.clearTimeout(timeout); setStatus('ready');
    }
    window.addEventListener('message', ready);
    return () => { window.clearTimeout(timeout); window.removeEventListener('message', ready); };
  }, [attempt]);
  const scale = availableWidth > 24 ? Math.min(1, (availableWidth - 24) / width) : 0;
  return <article className="device-demo" aria-label={`${label}预览`} hidden={hidden}>
    <header className="device-caption"><h2>{label}</h2><p className="device-description" aria-live="polite" data-testid={`${id}-size`}>{width} × {height} · 显示比例 {Math.round(scale * 100)}%</p></header>
    {status === 'loading' && <p role="status">正在加载Switch预览…</p>}
    {status === 'error' && <p role="alert">预览未能加载，请打开自适应页面或<Button variant="outline" onClick={() => { setStatus('loading'); setAttempt(value => value + 1); }}>重新加载</Button>。</p>}
    <div className="device-workspace" ref={workspace}>
      <div className="device-shell" data-kind={kind} style={{ width: width * scale + 24 }}>
        <span className="device-camera" aria-hidden="true" />
        <div className="device-stage" style={{ width: width * scale, height: height * scale }}>
          <iframe key={attempt} id={id} ref={frame} className="device-frame" title={`Switch ${label}交互例子`} src={contentUrl} style={{ width, height, transform: `scale(${scale})` }} onError={() => setStatus('error')} />
        </div>
      </div>
      {kind === 'pc' && <div aria-hidden="true"><div className="monitor-stand" /><div className="monitor-base" /></div>}
    </div>
  </article>;
}
function DevicePreview() {
  const [device, setDevice] = useState<keyof typeof devices>('pc');
  const [contentUrl] = useState(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('preview', 'screen'); url.hash = '';
    return url.href;
  });
  const originalUrl = new URL(contentUrl); originalUrl.searchParams.set('preview', 'content');
  const preset = devices[device];
  return <main className="device-page" data-bu-theme="light">
    <style>{pageStyles + deviceStyles}</style>
    <nav className="device-links" aria-label="Switch示例导航"><a href="./index.html">← 全部组件</a><a href={originalUrl.href}>打开自适应页面</a></nav>
    <div className="device-toolbar">
      <h1 className="device-heading">Switch · 设备预览</h1>
      <div className="device-buttons" role="group" aria-label="预览设备">{(Object.keys(devices) as (keyof typeof devices)[]).map(key => <Button key={key} variant={device === key ? 'solid' : 'outline'} aria-pressed={device === key} aria-controls="switch-previews" onClick={() => setDevice(key)}>{devices[key].label}</Button>)}</div>
    </div>
    <div className="device-layout">
      <section className="device-previews" id="switch-previews" aria-label="设备效果" data-device={device}>
        <DeviceFrame id="switch-device-frame" kind={device} label={device === 'pad' ? 'PAD竖屏' : preset.label} width={preset.width} height={preset.height} contentUrl={contentUrl} />
        <DeviceFrame id="switch-pad-landscape-frame" kind="pad" label="PAD横屏" width={1180} height={820} contentUrl={contentUrl} hidden={device !== 'pad'} />
      </section>
      <Example view="code" />
    </div>
  </main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Switch示例需要HTML中存在#root容器。');
const mode = new URLSearchParams(window.location.search).get('preview');
createRoot(root).render(mode === 'content' ? <Example /> : mode === 'screen' ? <><style>{deviceStyles}</style><Example view="screen" /></> : <DevicePreview />);
