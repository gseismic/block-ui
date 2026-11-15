// 用途：成员资料、姓名缩写/失败恢复、尺寸形状、主题和宿主按钮的四组独立代码/UI。
// 仓库：pnpm install、pnpm demo后打开/avatar；离线：pnpm examples:build后打开examples/html/avatar.html。
// 独立：安装本库打包文件及React/ReactDOM，以本TSX为入口，HTML提供#root，现代浏览器需有内建Intl.Segmenter。
// 预期：照片失败回到姓名缩写；Unicode字素不切断；只导入Avatar CSS即带Image样式，无网络依赖。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Avatar } from 'block-ui/avatar';
import { Button } from 'block-ui/button';
import 'block-ui/avatar/style.css';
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
const portrait = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#dbeafe"/><circle cx="32" cy="23" r="13" fill="#1d4ed8"/><path d="M8 64a24 24 0 0 1 48 0" fill="#1d4ed8"/></svg>');
const unavailable = 'data:image/png;base64,AA==';
function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre><div className="example-preview">{children}</div></div>;
}
function Example() {
  const [source, setSource] = useState(unavailable);
  const [message, setMessage] = useState('尚未查看成员');
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header"><p className="example-kicker">Avatar · 内容</p><h1>头像与姓名缩写</h1><p className="example-description">左侧关键JSX，右侧实际头像。完整姓名用于可访问名称，缩写只负责视觉回退。</p></header>
    <div className="example-panels">
      <section className="example-panel" aria-labelledby="avatar-profile"><h2 id="avatar-profile">成员资料</h2><p className="example-description">旁边已经显示完整姓名，使用decorative避免重复；点击行为交给宿主按钮。</p>
        <Preview code={['<Avatar name="Ada Lovelace" src={portrait} decorative />', '<span>Ada Lovelace</span>', "<Button onClick={() => setMessage('已查看 Ada Lovelace')}>查看成员资料</Button>", '<p role="status">{message}</p>'].join('\n')}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}><Avatar name="Ada Lovelace" src={portrait} decorative /><span>Ada Lovelace</span></div>
          <Button onClick={() => setMessage('已查看 Ada Lovelace')}>查看成员资料</Button><p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="avatar-fallback"><h2 id="avatar-fallback">缩写与失败恢复</h2><p className="example-description">中文、组合字符和Emoji按完整字素取缩写；更换失败图片地址即可恢复照片。</p>
        <Preview code={['<Avatar name="张小明" />', '<Avatar name="Élodie Durand" />', '<Avatar name="👩‍💻 Alex" />', '<Avatar name="Grace Hopper" src={source} size={48}', '  onLoad={() => setMessage("头像已恢复")} />', '<Button onClick={() => setSource(portrait)}>恢复头像</Button>'].join('\n')}>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}><Avatar name="张小明" /><Avatar name="Élodie Durand" /><Avatar name="👩‍💻 Alex" /><Avatar name="Grace Hopper" src={source} size={48} onLoad={() => setMessage('头像已恢复')} /></div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Button onClick={() => setSource(portrait)}>恢复头像</Button><Button variant="outline" onClick={() => setSource(unavailable)}>模拟头像失败</Button></div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="avatar-size"><h2 id="avatar-size">尺寸与形状</h2><p className="example-description">默认32px圆形，可指定24/32/40/48等任意正尺寸；square继承语义圆角。</p>
        <Preview code={['{[24, 32, 40, 48].map(size =>', '  <Avatar key={size} name="尺寸成员" size={size} />)}', '<Avatar name="方形成员" size={48} shape="square" />'].join('\n')}>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>{[24, 32, 40, 48].map(size => <Avatar key={size} name="尺寸成员" size={size} data-testid={'avatar-example-' + size} />)}<Avatar name="方形成员" size={48} shape="square" /></div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="avatar-custom"><h2 id="avatar-custom">主题、局部样式与操作</h2><p className="example-description">颜色仅影响当前实例；装饰头像可放入宿主按钮，按钮保留原生键盘操作。</p>
        <Preview code={['<div data-bu-theme="dark"><Avatar name="深色成员" /></div>', '<Avatar name="局部成员" size={48} style={{', '  "--bu-avatar-bg": "#6d28d9", "--bu-avatar-fg": "#fff",', '  borderRadius: 12,', '}} />', '<Button icon={<Avatar name="团队" decorative size={24} />}', '  onClick={() => setMessage("已打开团队")}>打开团队</Button>'].join('\n')}>
          <div style={{ display: 'grid', gap: 16 }}><div data-bu-theme="dark" style={{ padding: 16, borderRadius: 8 }}><Avatar name="深色成员" /></div><Avatar name="局部成员" size={48} style={{ '--bu-avatar-bg': '#6d28d9', '--bu-avatar-fg': '#fff', borderRadius: 12 }} /><Button icon={<Avatar name="团队" decorative size={24} />} onClick={() => setMessage('已打开团队')}>打开团队</Button></div>
        </Preview>
      </section>
    </div>
  </main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Avatar示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
