import { useRef, useState, type CSSProperties } from 'react';
import { Link } from 'block-ui/link';

export function LinkFixture() {
  const ref = useRef<HTMLAnchorElement>(null);
  const [feedback, setFeedback] = useState('');
  return <section data-testid="link-fixture" aria-label="链接测试">
    <Link data-testid="link-native" ref={ref} href="#link-destination" title="报告摘要"
      onClick={event => setFeedback(`${event.currentTarget.tagName}:${event.currentTarget.hash}`)}>链接摘要</Link>
    <button onClick={() => ref.current?.focus()}>聚焦链接</button>
    <Link data-testid="link-cancel" href="#link-blocked" onClick={event => {
      event.preventDefault(); setFeedback(`已取消:${event.defaultPrevented}`);
    }}>宿主接管链接</Link>
    <output data-testid="link-feedback">{feedback}</output>
    <Link data-testid="link-blank" href="/index.html" target="_blank" rel={'opener nofollow\tNOOPENER sponsored nofollow'} showExternal>目录（新窗口）</Link>
    <Link data-testid="link-blank-default" href="/index.html" target="_blank">默认新窗口</Link>
    <Link data-testid="link-blank-case" href="/index.html" target="_BLANK" rel={'OPENER NoReferrer\nNoOpener'}>大小写新窗口</Link>
    <Link data-testid="link-named" href="/index.html" target="report-preview" rel="opener nofollow">命名窗口</Link>
    <Link data-testid="link-self" href="#link-destination" target="_self" rel="nofollow  opener">当前窗口</Link>
    <Link data-testid="link-download" href="data:text/plain;charset=utf-8,report-summary" download="summary.txt" type="text/plain">下载摘要</Link>
    <Link data-testid="link-rich" href="#link-destination" aria-current="location" className="consumer-link" showExternal>
      <svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4" /></svg><span>富内容摘要</span>
    </Link>
    <Link data-testid="link-always" href="#link-destination" underline="always">始终下划线</Link>
    <Link data-testid="link-none" href="#link-destination" underline="none">无下划线</Link>
    <div data-bu-theme="light">
      {(['neutral', 'primary', 'success', 'warning', 'danger'] as const).map(tone =>
        <Link key={tone} data-testid={`link-${tone}`} href="#link-destination" tone={tone}>{tone}</Link>)}
      <Link data-testid="link-custom" href="#link-destination" style={{ '--bu-link-fg': '#6d28d9', '--bu-link-hover-fg': '#5b21b6', '--bu-link-active-fg': '#4c1d95', '--bu-link-focus': '#7c3aed' }}>局部颜色</Link>
      <Link data-testid="link-direct-style" href="#link-destination" style={{ color: '#be123c', fontSize: 18 }}>标准 style</Link>
      <div style={{ '--bu-link-fg': '#ff0000', '--bu-link-hover-fg': '#ff0000' } as CSSProperties}>
        <Link data-testid="link-reset" href="#link-destination">独立实例</Link>
      </div>
    </div>
    <div data-bu-theme="dark"><Link data-testid="link-dark" href="#link-destination">深色链接</Link></div>
    <a data-testid="link-plain" href="#link-destination">原生链接</a>
    <div id="link-destination" tabIndex={-1}>链接目标</div>
  </section>;
}
