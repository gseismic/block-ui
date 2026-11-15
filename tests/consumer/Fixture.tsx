import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';

function ControlPair({ id }: { id: string }) {
  return <div data-testid={id}><Button>保存</Button><Input aria-label={id} /></div>;
}

export function Fixture() {
  const [ready, setReady] = useState(false);
  const [clicks, setClicks] = useState(0);
  const [submits, setSubmits] = useState(0);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query,setQuery] = useState('初始查询');
  const [values,setValues] = useState('');
  const [composition,setComposition] = useState('');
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
    <form id="input-form" onSubmit={event=>{event.preventDefault();setValues(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))));}}>
      <label htmlFor="query">受控查询</label>
      <Input id="query" name="query" ref={inputRef} value={query} onChange={event=>setQuery(event.currentTarget.value)}
        onCompositionStart={()=>setComposition(value=>`${value}start;`)} onCompositionEnd={()=>setComposition(value=>`${value}end;`)} />
      <label htmlFor="title">非受控标题</label><Input id="title" name="title" defaultValue="默认标题" />
      <Input aria-label="只读字段" name="fixed" value="固定值" readOnly />
      <Input aria-label="禁用字段" name="ignored" value="忽略值" disabled />
      <Button type="submit">提交输入</Button><Button type="reset">重置输入</Button>
    </form>
    <button onClick={()=>inputRef.current?.focus()}>聚焦查询</button>
    <output data-testid="values">{values}</output><output data-testid="composition">{composition}</output>
    <Input aria-label="原生尺寸" size={10} controlSize="sm" fullWidth={false} />
    <Input aria-label="无效输入" invalid aria-describedby="input-error" /><p id="input-error">请输入有效内容</p>
    <Input aria-label="原生无效语义" aria-invalid="grammar" />
    <Input aria-label="局部输入" style={{'--bu-input-radius':'14px','--bu-input-fg':'#6d28d9'}} />
    <section data-bu-theme="dark"><Input aria-label="深色输入" /></section>
    <form onSubmit={event=>event.preventDefault()}><label htmlFor="email">校验邮箱</label><Input id="email" type="email" required /><Button type="submit">检查邮箱</Button></form>
    <section data-bu-density="compact">
      <ControlPair id="compact-base" />
      <div data-bu-theme="dark">
        <ControlPair id="compact-dark" />
        <div data-bu-theme="light"><ControlPair id="compact-light" /></div>
        <div data-bu-density="comfortable"><ControlPair id="comfortable" /></div>
      </div>
    </section>
    <section data-bu-style="soft"><div data-bu-theme="dark"><ControlPair id="soft-dark" /></div></section>
    <section style={{ '--bu-control-height': '36px', '--bu-control-padding': '6px', '--bu-radius-md': '10px', '--bu-space-2': '6px' } as CSSProperties}>
      <div data-bu-theme="dark"><ControlPair id="custom-dark" /></div>
    </section>
    <section>
      <Button data-testid="loading-ltr" loading>保存</Button>
      <Button data-testid="loading-rtl" dir="rtl" loading>保存</Button>
      <div dir="rtl"><Button data-testid="loading-inherited-rtl" loading>保存</Button></div>
    </section>
    <section>
      <Button data-testid="icon-absent">保存</Button>
      {[false, true, null, undefined, '', 0].map((icon, index) => <Button key={index} data-testid={`conditional-icon-${index}`} icon={icon}>保存</Button>)}
    </section>
  </main>;
}
