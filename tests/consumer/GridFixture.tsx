import { useRef, useState } from 'react';
import { Grid, type GridProps } from 'block-ui/grid';
import { Button } from 'block-ui/button';
import { Input } from 'block-ui/input';

export function GridFixture() {
  const ref = useRef<HTMLDivElement>(null);
  const [event, setEvent] = useState('');
  const [auto, setAuto] = useState(false);
  const mode: GridProps = auto ? { minItemWidth: 160 } : { columns: 2 };
  return <section aria-label="网格测试">
    <Grid data-testid="grid-default"><span>默认甲</span><span>默认乙</span>{0}</Grid>
    <Grid ref={ref} aria-label="原生网格" className="consumer-grid" tabIndex={-1}
      onClick={event => setEvent(event.currentTarget.tagName)}><Button>网格内操作</Button></Grid>
    <button onClick={() => ref.current?.focus()}>聚焦原生网格</button><output data-testid="grid-event">{event}</output>
    <Grid data-testid="grid-responsive" columns={{ base: 1, sm: 2, md: NaN, lg: 3 }} gap={{ base: 0, sm: 8, md: -1, lg: 24 }}>
      <Input aria-label="网格草稿" defaultValue="初始草稿" /><Button>网格后续操作</Button><span>第三项</span>
    </Grid>
    <Grid columns={3} gap={32}><Grid data-testid="grid-nested"><span>内甲</span><span>内乙</span></Grid><span>外甲</span><span>外乙</span></Grid>
    <Grid data-testid="grid-style" columns={{ base: 3, lg: 4 }} gap={32} style={{ gridTemplateColumns: '1fr 2fr', gap: 3 }}><span>一份</span><span>两份</span></Grid>
    {[0, -1, 1.5, NaN, Infinity].map((value, index) => <Grid key={index} data-testid={`grid-invalid-columns-${index}`} columns={value}><span>甲</span><span>乙</span></Grid>)}
    {[0, -1, NaN, Infinity].map((value, index) => <Grid key={index} data-testid={`grid-invalid-min-${index}`} minItemWidth={value}><span>甲</span><span>乙</span></Grid>)}
    <Grid data-testid="grid-empty" columns={{}} gap={{ md: undefined }}><span>空配置</span></Grid>
    <Grid data-testid="grid-auto" minItemWidth={180} style={{ width: 600 }}>{[1, 2, 3, 4, 5].map(item => <span key={item}>{item}</span>)}</Grid>
    <Grid data-testid="grid-auto-single" minItemWidth={180} style={{ width: 600 }}><span>单项填满</span></Grid>
    <Grid data-testid="grid-auto-narrow" minItemWidth={700} style={{ width: 240 }}><span>{'long-identifier'.repeat(20)}</span><span>下一行</span></Grid>
    <Grid data-testid="grid-long" columns={2} gap={8} style={{ width: 200 }}><span>{'unbroken-report'.repeat(20)}</span><span>相邻内容</span></Grid>
    <Grid data-testid="grid-rtl" columns={2} gap={8} dir="rtl"><button>先</button><button>后</button></Grid>
    <Grid data-testid="grid-coarse" columns={2} gap={8} style={{ width: 100 }}>
      <Button size="sm" style={{ paddingInline: 0 }}>甲</Button><Button size="sm" style={{ paddingInline: 0 }}>乙</Button>
    </Grid>
    <label><input type="checkbox" checked={auto} onChange={event => setAuto(event.currentTarget.checked)} />自动网格</label>
    <Grid data-testid="grid-mode" {...mode} style={{ width: 400 }}><Input aria-label="模式草稿" defaultValue="切换前" /><Button>模式后续操作</Button></Grid>
  </section>;
}
