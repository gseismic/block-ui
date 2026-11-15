import { useRef, useState } from 'react';
import { Stack, type StackProps } from 'block-ui/stack';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';
import { Link } from 'block-ui/link';

export function StackFixture() {
  const ref = useRef<HTMLElement>(null);
  const [event, setEvent] = useState('');
  const invalid = { direction: 'constructor', align: 'toString', justify: 'constructor', wrap: 'false' } as unknown as StackProps;
  return <section data-testid="stack-fixture" aria-label="布局测试">
    <Stack data-testid="stack-default"><span>默认甲</span><span>默认乙</span></Stack>
    <Stack as="section" aria-label="原生布局" ref={ref} className="consumer-stack" tabIndex={-1}
      onClick={event => setEvent(event.currentTarget.tagName)}>
      <Button>布局内操作</Button>
    </Stack>
    <button onClick={() => ref.current?.focus()}>聚焦原生布局</button>
    <output data-testid="stack-event">{event}</output>
    <Stack data-testid="stack-responsive" direction={{ md: 'row' }} gap={{ base: 0, sm: 8, md: NaN, lg: 24 }}
      align={{ base: 'start', md: 'center', lg: 'end' }} justify={{ base: 'start', md: 'between', lg: 'end' }}
      wrap={{ base: false, sm: true, lg: false }}>
      <Input aria-label="布局草稿" defaultValue="初始草稿" fullWidth={false} />
      <Button>布局后续操作</Button>
    </Stack>
    <Stack data-testid="stack-parent" direction="row" gap={32} align="end" justify="between" wrap>
      <Stack data-testid="stack-nested"><span>嵌套甲</span><span>嵌套乙</span></Stack>
      <span>相邻内容</span>
    </Stack>
    <Stack data-testid="stack-style" direction={{ base: 'column', lg: 'column' }} gap={32} style={{ gap: 3, flexDirection: 'row' }}><span>标准样式甲</span><span>标准样式乙</span></Stack>
    <Stack data-testid="stack-empty-responsive" direction={{}} gap={{ md: undefined }}><span>默认配置</span></Stack>
    <Stack data-testid="stack-invalid-gap" gap={-1}><span>无效间距</span></Stack>
    <Stack data-testid="stack-infinite-gap" gap={Infinity}><span>无穷间距</span></Stack>
    <Stack data-testid="stack-invalid-enum" {...invalid}><span>无效枚举</span></Stack>
    <Stack data-testid="stack-zero-gap" gap={0} wrap={false}><span>零甲</span><span>零乙</span></Stack>
    <Stack data-testid="stack-native-controls" direction="row" gap={8} style={{ width: 260 }}>
      <Input aria-label="收缩输入" defaultValue="原生控件" />
      <Button data-testid="stack-preserved-button">执行</Button>
    </Stack>
    <Button data-testid="stack-button-baseline">执行</Button>
    <Stack data-testid="stack-coarse" direction="row" gap={4} wrap style={{ width: 100 }}>
      {['甲', '乙', '丙'].map(label => <Button key={label} size="sm" style={{ paddingInline: 0 }}>{label}</Button>)}
    </Stack>
    <Stack as="ul" aria-label="布局列表" gap={8}>
      <li><Link href="#stack-end">布局摘要</Link></li><li><Link href="#stack-end">布局明细</Link></li>
    </Stack>
    <Stack as="nav" aria-label="布局导航" direction="row" gap={12}><Link href="#stack-end">布局目标</Link></Stack>
    <Stack data-testid="stack-rtl" direction="row" dir="rtl" gap={8}><span>先</span><span>后</span></Stack>
    <Stack data-testid="stack-long" direction="row" style={{ width: 200 }}><span>{'long-unbroken-report-identifier'.repeat(8)}</span></Stack>
    <div id="stack-end" tabIndex={-1}>布局链接目标</div>
  </section>;
}
