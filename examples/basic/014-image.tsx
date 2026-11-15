// 用途：内容图、比例裁切、加载失败恢复、装饰和样式覆盖四组独立例子。
// 仓库：pnpm install、pnpm demo 后打开 /image；离线：pnpm examples:build 后打开 examples/html/image.html。
// 独立：安装本库打包文件与React/ReactDOM，以本TSX为入口，HTML提供#root。
// 预期：替代文本保留，失败可由宿主更换src恢复；本地SVG数据无网络依赖，不自动重试。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Image } from 'block-ui/image';
import { Button } from 'block-ui/button';
import 'block-ui/image/style.css';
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
const illustration = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160"><rect width="320" height="160" fill="#dbeafe"/><circle cx="250" cy="40" r="22" fill="#93c5fd"/><path d="M0 160 110 60 190 130 250 80 320 160Z" fill="#2563eb"/></svg>');
const unavailable = 'data:image/png;base64,AA==';
function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison"><pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre><div className="example-preview">{children}</div></div>;
}
function Example() {
  const [source, setSource] = useState(unavailable);
  const [message, setMessage] = useState('尚未阅读图注');
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style><a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header"><p className="example-kicker">Image · 内容</p><h1>图片与失败恢复</h1><p className="example-description">代码与实际图片对照。替代文本、加载策略与原生事件直接传给img；className/style控制图片框架。</p></header>
    <div className="example-panels">
      <section className="example-panel" aria-labelledby="image-content"><h2 id="image-content">报告插图</h2><p className="example-description">width/height预留空间，默认延迟加载。图注和阅读操作由宿主提供。</p>
        <Preview code={['<Image src={illustration} alt="报告插图：蓝色山形"', '  width={320} height={160} />', "<Button onClick={() => setMessage('已阅读报告插图说明')}>阅读图注</Button>", '<p role="status">{message}</p>'].join('\n')}>
          <figure style={{ margin: 0 }}><Image src={illustration} alt="报告插图：蓝色山形" width={320} height={160} /><figcaption style={{ margin: '8px 0 16px', fontSize: 14 }}>本期报告的示意插图。</figcaption></figure>
          <Button onClick={() => setMessage('已阅读报告插图说明')}>阅读图注</Button><p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="image-fit"><h2 id="image-fit">比例与裁切方式</h2><p className="example-description">正方形框分别裁切或完整展示；原始图片仍为2:1，容器不会随加载跳变。</p>
        <Preview code={['<Image src={illustration} alt="裁切插图"', '  width={160} aspectRatio={1} fit="cover" />', '<Image src={illustration} alt="完整插图"', '  width={160} aspectRatio={1} fit="contain" />'].join('\n')}>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}><Image src={illustration} alt="裁切插图" width={160} aspectRatio={1} fit="cover" data-testid="image-example-cover" /><Image src={illustration} alt="完整插图" width={160} aspectRatio={1} fit="contain" data-testid="image-example-contain" /></div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="image-recovery"><h2 id="image-recovery">失败占位与恢复</h2><p className="example-description">初始图片无法解码，显示占位；更换地址后重新加载，反馈显示在第一组。</p>
        <Preview code={['const [source, setSource] = useState(unavailable);', '<Image src={source} alt="可恢复插图" width={240} height={120}', '  fallback="插图暂不可用" onLoad={() => setMessage("图片已恢复")} />', '<Button onClick={() => setSource(illustration)}>恢复图片</Button>', '<Button onClick={() => setSource(unavailable)}>模拟失败</Button>'].join('\n')}>
          <Image src={source} alt="可恢复插图" width={240} height={120} fallback="插图暂不可用" onLoad={() => setMessage('图片已恢复')} />
          <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}><Button onClick={() => setSource(illustration)}>恢复图片</Button><Button variant="outline" onClick={() => setSource(unavailable)}>模拟失败</Button></div>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="image-custom"><h2 id="image-custom">装饰与局部样式</h2><p className="example-description">重复装饰图使用空alt；圆角、背景和原生对象位置可按实例覆盖。</p>
        <Preview code={['<Image src={illustration} alt="" width={160} height={80} />', '<div data-bu-theme="dark">', '  <Image src="" alt="深色占位" width={180} height={80} />', '</div>', '<Image src={illustration} alt="局部插图" width={180} height={100}', '  style={{ "--bu-image-radius": "20px", "--bu-image-bg": "#dcfce7" }}', '  imageStyle={{ objectFit: "contain", objectPosition: "left" }} />'].join('\n')}>
          <div style={{ display: 'grid', gap: 16 }}><Image src={illustration} alt="" width={160} height={80} /><div data-bu-theme="dark" style={{ padding: 12, borderRadius: 8 }}><Image src="" alt="深色占位" width={180} height={80} /></div><Image src={illustration} alt="局部插图" width={180} height={100} style={{ '--bu-image-radius': '20px', '--bu-image-bg': '#dcfce7' }} imageStyle={{ objectFit: 'contain', objectPosition: 'left' }} /></div>
        </Preview>
      </section>
    </div>
  </main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Image示例需要HTML中存在#root容器。');
createRoot(root).render(<Example />);
