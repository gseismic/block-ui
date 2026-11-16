/**
 * 用途：通知设置、原生偏好表单、宿主异步确认/失败与外观主题，四组代码/UI，适应PC、移动端与PAD（含横竖屏）。
 * 运行：仓库根 pnpm examples:build 后双击 examples/html/switch.html；或 pnpm demo 打开 /switch。
 * 前置：项目声明的Node/pnpm/React环境，无账号、后端或网络；保存为本地延时模拟。
 * 预期：固定名称与原生二态；表单提交/重置；保存确认前保持原设置，失败不改值。
 */
import { useState, type ReactNode } from 'react';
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
.example-options { display: block; margin-bottom: 16px; font-size: 14px; } .example-options input { margin-right: 8px; }
@media (max-width: 760px) { .example-page { padding: 24px 16px 40px; } .example-comparison { grid-template-columns: minmax(0, 1fr); } }
`;
function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre><div className="example-preview">{children}</div></div>;
}
function Example() {
  const [enabled, setEnabled] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fail, setFail] = useState(false);
  const [message, setMessage] = useState('尚未保存偏好');
  const [saveMessage, setSaveMessage] = useState('等待修改');
  async function save(next: boolean) {
    setSaving(true); setSaveMessage('正在保存，保持上次确认值');
    await new Promise(resolve => setTimeout(resolve, 800));
    if (fail) setSaveMessage('保存失败，保持原设置');
    else { setSaved(next); setSaveMessage('设置已保存'); }
    setSaving(false);
  }
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header"><p className="example-kicker">Switch · 表单</p><h1>二态设置与保存确认</h1><p className="example-description">每组左代码右UI。开关使用固定名称，原生checked表示状态，业务确认由宿主处理。</p></header>
    <div className="example-panels">
      <section className="example-panel" aria-labelledby="switch-notice"><h2 id="switch-notice">即时通知设置</h2><p className="example-description">受控checked跟随宿主；可见开启/关闭文字不会改变辅助名称。</p>
        <Preview code={['const [enabled, setEnabled] = useState(false);', '<Switch label="接收报告通知" checked={enabled} showStateText', '  onChange={event => setEnabled(event.currentTarget.checked)} />'].join('\n')}>
          <Switch label="接收报告通知" checked={enabled} showStateText onChange={event => setEnabled(event.currentTarget.checked)} /><p data-testid="switch-example-enabled">{enabled ? '已开启报告通知' : '已关闭报告通知'}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="switch-form"><h2 id="switch-form">保存偏好表单</h2><p className="example-description">name/value按原生checkbox提交；未开启项省略，reset恢复defaultChecked。</p>
        <Preview code={['<form onSubmit={event => {', '  event.preventDefault();', '  const values = new FormData(event.currentTarget).getAll("preferences");', '  setMessage("已保存偏好：" + (values.join("、") || "无"));', '}}>', '  <Switch label="每周摘要" name="preferences" value="weekly" defaultChecked />', '  <Switch label="异常提醒" name="preferences" value="alerts" />', '  <Button type="submit">保存偏好</Button>', '  <Button type="reset">恢复偏好</Button>', '</form>'].join('\n')}>
          <form onSubmit={event => { event.preventDefault(); const values = new FormData(event.currentTarget).getAll('preferences'); setMessage('已保存偏好：' + (values.join('、') || '无')); }} onReset={() => setMessage('已恢复默认偏好')}>
            <div style={{ display: 'grid', gap: 16, marginBottom: 16 }}><Switch label="每周摘要" name="preferences" value="weekly" defaultChecked /><Switch label="异常提醒" name="preferences" value="alerts" /></div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Button type="submit">保存偏好</Button><Button type="reset" variant="outline">恢复偏好</Button></div>
          </form><p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="switch-confirm"><h2 id="switch-confirm">确认后更新设置</h2><p className="example-description">本地延时模拟保存。等待时禁用开关并保留原值；失败时不更新业务状态。</p>
        <Preview code={['async function save(next: boolean) {', '  setSaving(true);', '  await new Promise(resolve => setTimeout(resolve, 800));', '  if (fail) setSaveMessage("保存失败，保持原设置");', '  else { setSaved(next); setSaveMessage("设置已保存"); }', '  setSaving(false);', '}', '<Switch label="自动归档报告" checked={saved} disabled={saving}', '  aria-busy={saving} showStateText', '  onChange={event => void save(event.currentTarget.checked)} />'].join('\n')}>
          <label className="example-options"><input type="checkbox" checked={fail} disabled={saving} onChange={event => setFail(event.currentTarget.checked)} />模拟保存失败</label><Switch label="自动归档报告" checked={saved} disabled={saving} aria-busy={saving} showStateText onChange={event => void save(event.currentTarget.checked)} /><p className="example-result" data-testid="switch-example-save">{saveMessage}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="switch-theme"><h2 id="switch-theme">尺寸、状态与主题</h2><p className="example-description">轨道与圆点位置表达二态；方向、主题和实例变量可以局部覆盖。</p>
        <Preview code={['<Switch label="锁定设置" checked disabled showStateText />', '<Switch label="英文反馈" showStateText stateText={{ on: "ON", off: "OFF" }} />', '<Switch label="反向设置" dir="rtl" />', '<Switch label="标签后置" labelPosition="end" />', '{(["sm", "md", "lg"] as const).map(controlSize =>', '  <Switch key={controlSize} label={"尺寸" + controlSize} controlSize={controlSize} />)}', '<div data-bu-theme="dark"><Switch label="深色设置" /></div>', '<Switch label="局部设置" defaultChecked style={{ "--bu-switch-on-bg": "#6d28d9" }} />'].join('\n')}>
          <div style={{ display: 'grid', gap: 16 }}><Switch label="锁定设置" checked disabled showStateText /><Switch label="英文反馈" showStateText stateText={{ on: 'ON', off: 'OFF' }} /><Switch label="反向设置" dir="rtl" /><Switch label="标签后置" labelPosition="end" />{(['sm', 'md', 'lg'] as const).map(controlSize => <Switch key={controlSize} label={'尺寸' + controlSize} controlSize={controlSize} />)}<Switch label="成功状态" tone="success" defaultChecked /><Switch label="警告状态" tone="warning" defaultChecked /><Switch label="危险状态" tone="danger" defaultChecked /><div data-bu-theme="dark" style={{ padding: 16, borderRadius: 8 }}><Switch label="深色设置" /></div><Switch label="局部设置" defaultChecked style={{ '--bu-switch-on-bg': '#6d28d9' }} /></div>
        </Preview>
      </section>
    </div>
  </main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Switch示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
