import { useRef, useState } from 'react';
import { Image } from 'block-ui/image';

const good = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160"><rect width="320" height="160" fill="#dbeafe"/><circle cx="250" cy="40" r="22" fill="#93c5fd"/><path d="M0 160 110 60 190 130 250 80 320 160Z" fill="#2563eb"/></svg>');
const bad = 'data:image/png;base64,AA==';

export function ImageFixture() {
  const ref = useRef<HTMLImageElement>(null);
  const [source, setSource] = useState(bad);
  const [candidates, setCandidates] = useState<string>();
  const [message, setMessage] = useState('');
  const [responsive, setResponsive] = useState(false);
  return <section aria-label="图片测试">
    <Image src={good} alt="报告封面" id="image-native" width={160} height={80} loading="eager" decoding="async" title="封面说明" className="consumer-image" data-testid="image-native" />
    <Image src={bad} alt="缓存前已失败" loading="eager" width={160} height={80} data-testid="image-cached-error" />
    <Image src={source} srcSet={candidates} alt="切换封面" ref={ref} width={160} height={80} loading="eager" fallback="可重新选择图片"
      data-testid="image-changing" onLoad={event => setMessage(`load:${event.currentTarget.tagName}:${event.currentTarget.naturalWidth}`)}
      onError={event => setMessage(`error:${event.currentTarget.tagName}`)} />
    <button onClick={() => { setSource(good); setCandidates(undefined); }}>恢复封面</button>
    <button onClick={() => { setSource(bad); setCandidates(undefined); }}>破坏封面</button>
    <button onClick={() => { setSource('/slow-image.png'); setCandidates(undefined); }}>延迟封面</button>
    <button onClick={() => { setSource(bad); setCandidates(`${good} 1x`); }}>候选图恢复</button>
    <button onClick={() => setMessage(`${ref.current?.tagName}:${ref.current?.getAttribute('alt')}`)}>读取图片节点</button>
    <output data-testid="image-event">{message}</output>
    <Image src="" alt="未选择图片" width={160} height={80} data-testid="image-empty" />
    <Image src={bad} alt="零占位" width={160} height={80} loading="eager" fallback={0} data-testid="image-zero" />
    <Image src={bad} alt="" width={80} height={80} loading="eager" fallback="装饰占位" data-testid="image-decorative-error" />
    <Image src={good} alt="" width={80} height={40} loading="eager" data-testid="image-decorative" />
    <Image src={bad} alt="原始替代文字" aria-label="调用方图片名称" loading="eager" width={160} height={80} data-testid="image-aria" />
    <span id="image-label">外部图片名称</span><Image src={bad} alt="原始说明" aria-labelledby="image-label" loading="eager" width={160} height={80} />
    <Image src={good} alt="正方形裁切" width={200} aspectRatio={1} loading="eager" data-testid="image-ratio" />
    <Image src={good} alt="自然比例" loading="eager" data-testid="image-intrinsic" />
    <Image src={good} alt="非法尺寸回退" width={-1} height={NaN} aspectRatio={0} loading="eager" data-testid="image-invalid" />
    <Image src={good} alt="局部样式" width={160} height={80} aspectRatio={2} loading="eager" data-testid="image-custom"
      style={{ width: 120, height: 120, aspectRatio: 1, '--bu-image-radius': '20px', '--bu-image-bg': '#dcfce7' }} imageStyle={{ objectFit: 'contain', objectPosition: '10% 20%' }} />
    <div style={{ '--bu-image-radius': '99px', '--bu-image-bg': 'red' } as import('react').CSSProperties}><Image src={good} alt="实例重置" width={80} height={40} loading="eager" data-testid="image-reset" /></div>
    <div data-bu-theme="dark"><Image src="" alt="深色占位" width={160} height={80} data-testid="image-dark" /></div>
    <div style={{ width: 120 }}><Image src={good} alt="窄区图片" width={500} height={80} loading="eager" data-testid="image-narrow" /></div>
    <button onClick={() => setResponsive(true)}>启用原生候选</button>
    <Image src={responsive ? '/image-candidate-small.png' : ''}
      srcSet={responsive ? '/image-candidate-small.png 320w, /image-candidate-large.svg 640w' : undefined}
      sizes="(max-width: 500px) 160px, 640px" alt="响应式候选" width={160} height={80} loading="eager" data-testid="image-responsive" />
  </section>;
}
