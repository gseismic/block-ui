/**
 * 用途：订阅表单、受控通知、报告全选/半选与状态主题，四组独立代码/UI。
 * 运行：仓库根 pnpm examples:build 后双击 examples/html/checkbox.html；或 pnpm demo 打开 /checkbox。
 * 前置：项目声明的Node/pnpm/React环境，无账号、后端或网络；只使用公开入口。
 * 预期：订阅以FormData保存，Space切换，半选同步真实DOM属性，列表由宿主更新。
 */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Checkbox } from 'block-ui/checkbox';
import { Button } from 'block-ui/button';
import 'block-ui/checkbox/style.css';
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
  const [notice, setNotice] = useState(false);
  const [chosen, setChosen] = useState([true, false, false]);
  const [message, setMessage] = useState('尚未保存订阅');
  const count = chosen.filter(Boolean).length;
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header"><p className="example-kicker">Checkbox · 表单</p><h1>复选与原生半选</h1><p className="example-description">每组左代码右UI。保留原生表单、键盘和可见标签，业务数据由宿主管理。</p></header>
    <div className="example-panels">
      <section className="example-panel" aria-labelledby="checkbox-subscribe"><h2 id="checkbox-subscribe">保存报告订阅</h2><p className="example-description">同名字段用FormData.getAll读取；未选与禁用项不会提交。</p>
        <Preview code={['<form onSubmit={event => {', '  event.preventDefault();', '  const values = new FormData(event.currentTarget).getAll("topics");', '  setMessage("已保存订阅：" + (values.join("、") || "无"));', '}}>', '  <Checkbox label="每周摘要" name="topics" value="weekly" defaultChecked />', '  <Checkbox label="异常提醒" name="topics" value="alerts" />', '  <Button type="submit">保存订阅</Button>', '  <Button type="reset">恢复订阅</Button>', '</form>'].join('\n')}>
          <form onSubmit={event => { event.preventDefault(); const values = new FormData(event.currentTarget).getAll('topics'); setMessage('已保存订阅：' + (values.join('、') || '无')); }} onReset={() => setMessage('已恢复默认订阅')}>
            <div style={{ display: 'grid', gap: 12, marginBottom: 16 }}><Checkbox label="每周摘要" name="topics" value="weekly" defaultChecked /><Checkbox label="异常提醒" name="topics" value="alerts" /></div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Button type="submit">保存订阅</Button><Button type="reset" variant="outline">恢复订阅</Button></div>
          </form><p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="checkbox-notice"><h2 id="checkbox-notice">受控通知设置</h2><p className="example-description">onChange读取原生checked，调用方决定是否更新。</p>
        <Preview code={['const [notice, setNotice] = useState(false);', '<Checkbox label="接收报告通知" checked={notice}', '  onChange={event => setNotice(event.currentTarget.checked)} />', '<p>{notice ? "通知已开启" : "通知已关闭"}</p>'].join('\n')}>
          <Checkbox label="接收报告通知" checked={notice} onChange={event => setNotice(event.currentTarget.checked)} /><p data-testid="checkbox-example-notice">{notice ? '通知已开启' : '通知已关闭'}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="checkbox-select"><h2 id="checkbox-select">选择需要导出的报告</h2><p className="example-description">部分选择用真实indeterminate表示；全选和子项数据都在宿主。</p>
        <Preview code={['const [chosen, setChosen] = useState([true, false, false]);', 'const count = chosen.filter(Boolean).length;', '<Checkbox label="选择全部报告" checked={count === chosen.length}', '  indeterminate={count > 0 && count < chosen.length}', '  onChange={event => setChosen(chosen.map(() => event.currentTarget.checked))} />', '{chosen.map((checked, index) => <Checkbox key={index}', '  label={"报告" + (index + 1)} checked={checked}', '  onChange={event => {', '    const next = event.currentTarget.checked;', '    setChosen(values => values.map((value, i) => i === index ? next : value));', '  }} />)}'].join('\n')}>
          <div style={{ display: 'grid', gap: 12 }}><Checkbox label="选择全部报告" checked={count === chosen.length} indeterminate={count > 0 && count < chosen.length} onChange={event => { const checked = event.currentTarget.checked; setChosen(chosen.map(() => checked)); }} />{chosen.map((checked, index) => <Checkbox key={index} label={'报告' + (index + 1)} checked={checked} onChange={event => { const next = event.currentTarget.checked; setChosen(values => values.map((value, i) => i === index ? next : value)); }} />)}</div><p data-testid="checkbox-example-count">已选择{count}份报告</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="checkbox-style"><h2 id="checkbox-style">状态、方向与主题</h2><p className="example-description">使用原生accent-color绘制，禁用与fieldset保留浏览器行为，长文可换行。</p>
        <Preview code={['<Checkbox label="锁定订阅" defaultChecked disabled />', '<Checkbox label="待复核" indeterminate />', '<Checkbox label="必填确认" required />', '<Checkbox label="前置说明" labelPosition="start" />', '<Checkbox label="反向阅读" dir="rtl" />', '<Checkbox label="通过" tone="success" controlSize="lg" defaultChecked />', '<div data-bu-theme="dark"><Checkbox label="深色订阅" /></div>', '<Checkbox label="局部例外" style={{ "--bu-checkbox-accent": "#6d28d9" }} />'].join('\n')}>
          <div style={{ display: 'grid', gap: 16 }}><Checkbox label="锁定订阅" defaultChecked disabled /><Checkbox label="待复核" indeterminate /><Checkbox label="必填确认" required /><Checkbox label="前置说明" labelPosition="start" /><Checkbox label="反向阅读" dir="rtl" /><Checkbox label="通过" tone="success" controlSize="lg" defaultChecked /><div data-bu-theme="dark" style={{ padding: 16, borderRadius: 8 }}><Checkbox label="深色订阅" /></div><Checkbox label="局部例外" style={{ '--bu-checkbox-accent': '#6d28d9' }} /></div>
        </Preview>
      </section>
    </div>
  </main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Checkbox示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
