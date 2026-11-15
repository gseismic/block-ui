import { useRef, useState, type CSSProperties } from 'react';
import { IconButton } from 'block-ui/icon-button';

const graphic = <svg width="20" height="20" viewBox="0 0 20 20" role="img"><title>图形内部名称</title><path d="M10 3v14M3 10h14" stroke="currentColor" /></svg>;

export function IconButtonFixture() {
  const [count, setCount] = useState(0);
  const [submits, setSubmits] = useState(0);
  const [busy, setBusy] = useState(true);
  const ref = useRef<HTMLButtonElement>(null);
  const act = () => setCount(n => n + 1);
  return <section aria-label="图标按钮验证">
    <form id="icon-native-form" onSubmit={event => { event.preventDefault(); setSubmits(n => n + 1); }}>
      <IconButton aria-label="图标动作" icon={graphic} ref={ref} onClick={act} />
      <IconButton aria-label="图标提交" icon={graphic} type="submit" />
    </form>
    <button onClick={() => ref.current?.focus()}>聚焦图标动作</button>
    <button onClick={() => setBusy(value => !value)}>切换图标忙碌</button>
    <IconButton aria-label="忙碌图标" icon={graphic} loading={busy} onClick={act} shape="circle" data-testid="icon-busy" />
    <IconButton aria-label="禁用图标" icon={graphic} disabled onClick={act} shape="circle" data-testid="icon-disabled" />
    <IconButton aria-label="方形图标" icon={graphic} data-testid="icon-square" />
    <IconButton aria-label="圆形图标" icon={graphic} shape="circle" data-testid="icon-circle" />
    {(['sm', 'md', 'lg'] as const).map(size => <IconButton key={size} aria-label={`${size} 图标`} size={size} icon={graphic} data-testid={`icon-size-${size}`} />)}
    <IconButton aria-label="局部图标" icon={graphic} shape="circle" style={{ '--bu-button-radius': '14px', '--bu-button-fg': '#6d28d9', '--bu-icon-button-size': '60px' }} data-testid="icon-custom" />
    <div style={{ '--bu-icon-button-size': '80px' } as CSSProperties}><IconButton aria-label="隔离图标" icon={graphic} data-testid="icon-reset" /></div>
    <div data-bu-density="compact"><div data-bu-theme="dark"><IconButton aria-label="紧凑主题图标" icon={graphic} tone="primary" data-testid="icon-compact" /></div></div>
    <div data-bu-theme="light"><IconButton aria-label="浅色图标" icon={graphic} tone="primary" data-testid="icon-light" /></div>
    <div data-bu-theme="dark"><IconButton aria-label="深色图标" icon={graphic} tone="primary" data-testid="icon-dark" /></div>
    <div dir="rtl"><IconButton aria-label="RTL 忙碌图标" icon={graphic} loading shape="circle" data-testid="icon-rtl" /></div>
    <span data-testid="icon-count">{count}</span><span data-testid="icon-submits">{submits}</span>
  </section>;
}
