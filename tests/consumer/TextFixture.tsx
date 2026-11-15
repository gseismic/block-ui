import { useRef, useState, type CSSProperties } from 'react';
import { Text } from 'block-ui/text';
import { Link } from 'block-ui/link';

const summary = '本期报告保留完整原始内容，用户可以展开阅读并选择文字。'.repeat(8);
const identifier = 'report_2026_' + 'abcdefghijk'.repeat(10);
export function TextFixture() {
  const ref = useRef<HTMLElement>(null);
  const [paragraph, setParagraph] = useState(false);
  const [result, setResult] = useState('');
  const [expanded, setExpanded] = useState(false);
  return <section data-testid="text-fixture" aria-label="文本测试">
    <Text data-testid="text-native" ref={ref} as={paragraph ? 'p' : 'span'} className="consumer-text" id="text-summary" title="原生文字说明" tabIndex={-1}>本期<strong>重点</strong>：<Link href="#text-destination">查看明细</Link></Text>
    <button onClick={() => setResult(ref.current?.tagName ?? '')}>读取文字 ref</button>
    <button onClick={() => setParagraph(value => !value)}>切换文字语义</button>
    <output data-testid="text-result">{result}</output>
    <Text data-testid="text-zero">{0}</Text><Text data-testid="text-empty">{''}</Text><Text data-testid="text-null">{null}</Text>
    <Text data-testid="text-caption" size="caption" tone="muted">次要说明</Text>
    <Text data-testid="text-lead" size="lead" weight="semibold">重点文字</Text>
    <Text data-testid="text-bold" weight="bold" tone="danger">错误文字</Text>
    <Text data-testid="text-medium" weight="medium">中等字重</Text>
    <div style={{ width: 200 }} data-testid="text-wrapped-container"><Text data-testid="text-wrapped" as="p">{identifier}</Text></div>
    <div style={{ width: 200, overflowX: 'auto' }} data-testid="text-nowrap-container"><Text data-testid="text-nowrap" wrap={false}>{identifier}</Text></div>
    <Text data-testid="text-pre" as="p" style={{ whiteSpace: 'pre-wrap' }}>{'第一行\n第二行'}</Text>
    <div style={{ width: 200 }}>
      <Text data-testid="text-clamp" as="p" lineClamp={expanded ? undefined : 2}>{summary}</Text>
      <button onClick={() => setExpanded(value => !value)}>切换摘要展开</button>
      <Text data-testid="text-clamp-one" as="p" lineClamp={1} wrap={false}>{summary}</Text>
      {[0, -1, 1.5, NaN, Infinity].map((lineClamp, index) => <Text as="p" key={index} data-testid={`text-invalid-clamp-${index}`} lineClamp={lineClamp}>{summary}</Text>)}
    </div>
    <div data-bu-theme="light">
      <Text data-testid="text-custom" style={{ '--bu-text-fg': '#6d28d9' }}>局部颜色</Text>
      <Text data-testid="text-direct" tone="danger" style={{ color: '#15803d', fontSize: 21 }}>标准样式</Text>
      <div style={{ '--bu-text-fg': '#ff0000' } as CSSProperties}><Text data-testid="text-reset">实例隔离</Text></div>
    </div>
    <div data-bu-theme="dark"><Text data-testid="text-dark">深色正文</Text><Text data-testid="text-dark-muted" tone="muted">深色说明</Text><Text data-testid="text-dark-danger" tone="danger">深色错误</Text></div>
    <div data-bu-density="compact">
      <Text data-testid="text-compact">紧凑正文</Text>
      <div data-bu-theme="dark"><Text data-testid="text-compact-dark">紧凑深色</Text>
        <div data-bu-theme="light"><Text data-testid="text-compact-light">紧凑浅色</Text></div>
        <div data-bu-density="comfortable"><Text data-testid="text-comfortable">舒适正文</Text></div>
      </div>
    </div>
    <div style={{ '--bu-font-size-body': '19px', '--bu-font-size-caption': '13px', '--bu-font-size-lead': '22px', '--bu-font-line-height': '1.6' } as CSSProperties}>
      <div data-bu-theme="dark"><Text data-testid="text-region-body">区域正文</Text><Text data-testid="text-region-caption" size="caption">区域说明</Text><Text data-testid="text-region-lead" size="lead">区域引导</Text></div>
    </div>
    <p data-testid="text-plain" style={{ color: 'rgb(10, 20, 30)' }}>原生段落</p>
    <div id="text-destination" tabIndex={-1}>文字目标</div>
  </section>;
}
