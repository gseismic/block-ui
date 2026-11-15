import { useRef, useState, type CSSProperties } from 'react';
import { Heading } from 'block-ui/heading';
import { Link } from 'block-ui/link';

const longTitle = '2026 年度经营报告与客户增长、收入结构、成本分析和后续行动的详细说明'.repeat(3);
export function HeadingFixture() {
  const ref = useRef<HTMLHeadingElement>(null);
  const [expanded, setExpanded] = useState(false);
  return <section data-testid="heading-fixture" aria-label="标题测试">
    {([1, 2, 3, 4, 5, 6] as const).map(level => <Heading key={level} level={level} data-testid={`heading-level-${level}`}>语义标题 {level}</Heading>)}
    <Heading level={3} scale="page" data-testid="heading-page">三级页面字号</Heading>
    <Heading level={2} ref={ref} className="consumer-heading" data-testid="heading-ref" tabIndex={-1} id="heading-target" title="原生说明">标题<strong>重点</strong>与<Link href="#heading-end">明细链接</Link></Heading>
    <button onClick={() => ref.current?.focus()}>聚焦原生标题</button>
    <Heading level={4} data-testid="heading-empty">{''}</Heading>
    <Heading level={4} data-testid="heading-zero">{0}</Heading>
    <Heading level={4} data-testid="heading-regular" weight="regular" align="center">普通居中</Heading>
    <Heading level={4} data-testid="heading-medium" weight="medium" align="end">中等末端</Heading>
    <Heading level={4} data-testid="heading-bold" weight="bold" dir="rtl">粗体逻辑起点</Heading>
    <div style={{ width: 200 }}>
      <Heading level={4} data-testid="heading-truncate" truncate={!expanded}>{longTitle}</Heading>
      <button onClick={() => setExpanded(value => !value)}>切换标题展开</button>
    </div>
    <div style={{ width: 200, whiteSpace: 'nowrap' }}><Heading level={4} data-testid="heading-wrap">{longTitle}</Heading></div>
    <Heading level={4} data-testid="heading-custom" style={{ '--bu-heading-fg': '#6d28d9' }}>局部颜色标题</Heading>
    <Heading level={4} data-testid="heading-direct" style={{ color: '#15803d', fontSize: 31, fontWeight: 400 }}>标准样式标题</Heading>
    <div style={{ '--bu-heading-fg': '#ff0000' } as CSSProperties}><Heading level={4} data-testid="heading-reset">隔离标题</Heading></div>
    <div data-bu-theme="dark"><Heading level={4} data-testid="heading-dark">深色标题</Heading></div>
    <div style={{ '--bu-font-size-heading': '22px', '--bu-font-size-title': '34px' } as CSSProperties}>
      <div data-bu-theme="dark"><Heading level={4} data-testid="heading-region">区域章节</Heading><Heading level={4} scale="page" data-testid="heading-region-page">区域页面</Heading></div>
    </div>
    <div data-bu-density="compact"><Heading level={4} data-testid="heading-density">标题不跟随正文密度缩小</Heading></div>
    <h5 data-testid="heading-plain">原生对照标题</h5>
    <div id="heading-end" tabIndex={-1}>标题链接目标</div>
  </section>;
}
