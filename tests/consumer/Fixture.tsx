import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Button } from 'block-ui/button';

export function Fixture() {
  const [ready, setReady] = useState(false);
  const [clicks, setClicks] = useState(0);
  const [submits, setSubmits] = useState(0);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => setReady(true), []);
  return <main data-ready={ready} style={{ padding: 24, fontFamily: 'sans-serif' }}>
    <form id="sample-form" onSubmit={event => { event.preventDefault(); setSubmits(value => value + 1); }}>
      <Button ref={ref} onClick={() => setClicks(value => value + 1)}>普通操作</Button>
      <Button disabled onClick={() => setClicks(value => value + 100)}>禁用操作</Button>
      <Button loading={busy} loadingLabel="处理中" onClick={() => setClicks(value => value + 1)}>异步操作</Button>
      <Button data-testid="stable-loading" loading={busy}>固定文案操作</Button>
    </form>
    <Button type="submit" form="sample-form">提交表单</Button>
    <button onClick={() => setBusy(value => !value)}>切换忙碌</button>
    <button onClick={() => ref.current?.focus()}>聚焦普通操作</button>
    <output data-testid="clicks">{clicks}</output><output data-testid="submits">{submits}</output>
    <section data-bu-theme="light" aria-label="浅色主题">
      <Button data-testid="default" variant="outline">默认外观</Button>
      <Button data-testid="custom" variant="outline" style={{ '--bu-button-fg': '#6d28d9', '--bu-button-radius': '14px', '--bu-button-hover-fg': '#5b21b6' }}>局部外观</Button>
      <Button data-testid="custom-disabled" disabled style={{ '--bu-button-fg': '#6d28d9' }}>局部禁用</Button>
      <Button data-testid="direct-style" variant="outline" style={{ color: '#6d28d9', borderRadius: 14 }}>普通 style</Button>
      <div style={{ '--bu-button-radius': '99px', '--bu-button-fg': '#ff0000' } as CSSProperties}>
        <Button data-testid="reset" variant="outline">实例隔离</Button>
      </div>
    </section>
    <section data-bu-theme="dark" aria-label="深色主题"><Button data-testid="dark" variant="outline">深色外观</Button></section>
    <Button data-testid="full-width" fullWidth>整行操作</Button>
    <Button data-testid="icon" icon={<svg width="12" height="12"><circle cx="6" cy="6" r="4" /></svg>}>含图标</Button>
    <button data-testid="native">原生按钮</button>
  </main>;
}
