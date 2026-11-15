// 用途：筛选条件移除/焦点、受控选择、选择与移除组合/禁用、主题样式四组独立代码/UI。
// 仓库：pnpm install、pnpm demo后打开/tag；离线：pnpm examples:build后打开examples/html/tag.html。
// 独立：安装本库打包文件及React/ReactDOM，以本TSX为入口，HTML提供#root。
// 预期：两个能力使用同级原生按钮，删除后由宿主管理焦点，不读取React私有key，无网络依赖。
import { useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Tag, type TagKey } from 'block-ui/tag';
import { Button } from 'block-ui/button';
import 'block-ui/tag/style.css';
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
const defaults = [{ key: 0, text: '北京' }, { key: 'type', text: '季度报告' }, { key: 'status', text: '已发布' }];
function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre><div className="example-preview">{children}</div></div>;
}
function Example() {
  const [items, setItems] = useState(defaults);
  const [selected, setSelected] = useState(false);
  const [combined, setCombined] = useState(true);
  const [message, setMessage] = useState('尚未调整条件');
  const restore = useRef<HTMLButtonElement>(null);
  function remove(key: TagKey | undefined) {
    const item = items.find(item => item.key === key);
    setItems(values => values.filter(item => item.key !== key));
    setMessage('已移除：' + (item?.text ?? '未知条件'));
    restore.current?.focus();
  }
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header"><p className="example-kicker">Tag · 内容</p><h1>标签选择与移除</h1><p className="example-description">每组左代码右UI。选择和移除是独立能力，标签不会自行更新业务数据。</p></header>
    <div className="example-panels">
      <section className="example-panel" aria-labelledby="tag-conditions"><h2 id="tag-conditions">移除筛选条件</h2><p className="example-description">itemKey显式传入；宿主删除数据后把焦点放到稳定的恢复按钮。</p>
        <Preview code={['const restore = useRef<HTMLButtonElement>(null);', 'function remove(key: TagKey | undefined) {', '  setItems(values => values.filter(item => item.key !== key));', '  restore.current?.focus();', '}', '{items.map(item => <Tag key={item.key} itemKey={item.key}', '  removable onRemove={remove}>{item.text}</Tag>)}', '<Button ref={restore} onClick={() => setItems(defaults)}>恢复筛选条件</Button>'].join('\n')}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>{items.map(item => <Tag key={item.key} itemKey={item.key} removable onRemove={remove}>{item.text}</Tag>)}</div>
          <Button ref={restore} variant="outline" onClick={() => { setItems(defaults); setMessage('已恢复筛选条件'); }}>恢复筛选条件</Button><p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="tag-select"><h2 id="tag-select">受控筛选</h2><p className="example-description">selected由调用方更新；Space或Enter保留原生按钮行为，静态标签不进入Tab。</p>
        <Preview code={['const [selected, setSelected] = useState(false);', '<Tag selected={selected} onClick={() => setSelected(value => !value)}', '  tone="primary">仅看已发布</Tag>', '<Tag>静态分类</Tag>'].join('\n')}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}><Tag selected={selected} onClick={() => setSelected(value => !value)} tone="primary">仅看已发布</Tag><Tag>静态分类</Tag></div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="tag-combined"><h2 id="tag-combined">选择、移除与禁用</h2><p className="example-description">内容与关闭按钮同级；移除不会触发选择。禁用状态使用真实disabled按钮。</p>
        <Preview code={['<Tag selected={combined} onClick={() => setCombined(value => !value)}', '  removable itemKey="favorite" onRemove={() => setMessage("已请求移除收藏条件")}>', '  收藏条件', '</Tag>', '<Tag selected removable disabled>锁定条件</Tag>', '<Tag removable onRemove={() => setMessage("已请求移除富文本条件")}>富<strong>文本</strong></Tag>'].join('\n')}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}><Tag selected={combined} onClick={() => setCombined(value => !value)} removable itemKey="favorite" onRemove={() => setMessage('已请求移除收藏条件')}>收藏条件</Tag><Tag selected removable disabled>锁定条件</Tag><Tag removable onRemove={() => setMessage('已请求移除富文本条件')}>富<strong>文本</strong></Tag></div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="tag-custom"><h2 id="tag-custom">外观、尺寸与主题</h2><p className="example-description">标准style和局部变量覆盖当前实例，语义主题可作用到区域。</p>
        <Preview code={['<Tag tone="success">已通过</Tag>', '<Tag tone="warning" variant="outline">需复核</Tag>', '<Tag tone="danger" variant="solid">已拒绝</Tag>', '{(["sm", "md", "lg"] as const).map(size => <Tag key={size} size={size}>尺寸</Tag>)}', '<div data-bu-theme="dark"><Tag tone="success">深色通过</Tag></div>', '<Tag style={{ "--bu-tag-bg": "#6d28d9", "--bu-tag-fg": "#fff",', '  borderRadius: 6 }}>局部例外</Tag>'].join('\n')}>
          <div style={{ display: 'grid', gap: 16 }}><div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><Tag>草稿</Tag><Tag tone="primary">待处理</Tag><Tag tone="success">已通过</Tag><Tag tone="warning" variant="outline">需复核</Tag><Tag tone="danger" variant="solid">已拒绝</Tag></div><div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>{(['sm', 'md', 'lg'] as const).map(size => <Tag key={size} size={size}>尺寸</Tag>)}</div><div data-bu-theme="dark" style={{ padding: 16, borderRadius: 8 }}><Tag tone="success">深色通过</Tag></div><Tag data-testid="tag-example-custom" style={{ '--bu-tag-bg': '#6d28d9', '--bu-tag-fg': '#fff', borderRadius: 6 }}>局部例外</Tag></div>
        </Preview>
      </section>
    </div>
  </main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Tag示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
