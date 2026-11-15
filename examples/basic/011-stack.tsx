// 用途：内容分组、响应式筛选、换行、原生导航与嵌套覆盖的代码/UI 对照。
// 仓库运行：根目录 pnpm install、pnpm demo，打开打印地址下的 /stack。
// 离线运行：pnpm examples:build 后双击 examples/html/stack.html。
// 独立运行：安装本库打包文件、React/ReactDOM，提供 #root 并以本 TSX 为入口。
// 预期：缩放仅改变CSS布局，输入和DOM顺序保留；布局不负责业务动作，无网络服务依赖。
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Stack } from 'block-ui/stack';
import { Heading } from 'block-ui/heading';
import { Text } from 'block-ui/text';
import { Input } from 'block-ui/input';
import { Button } from 'block-ui/button';
import { Link } from 'block-ui/link';
import 'block-ui/stack/style.css';
import 'block-ui/heading/style.css';
import 'block-ui/text/style.css';
import 'block-ui/input/style.css';
import 'block-ui/button/style.css';
import 'block-ui/link/style.css';
import 'block-ui/theme.css';

const pageStyles = `
  body { margin: 0; background: #f8fafc; }
  .example-page { box-sizing: border-box; max-width: 1120px; margin: auto; padding: 40px 24px 64px; font: 16px/1.5 system-ui, sans-serif; background: transparent; }
  .example-back { display: inline-flex; align-items: center; min-height: 44px; color: #475569; font-size: 14px; text-underline-offset: 4px; }
  .example-header { margin: 24px 0 32px; }
  .example-header h1 { margin: 8px 0; font-size: 32px; line-height: 1.25; }
  .example-kicker { color: #475569; font-size: 12px; }
  .example-description { margin: 8px 0 24px; color: #475569; font-size: 14px; }
  .example-grid, .example-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; }
  .example-panel { min-width: 0; padding: 24px; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; }
  .example-panel h2:not(.bu-heading) { margin: 0; font-size: 24px; }
  .example-comparison { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: start; }
  .example-source { box-sizing: border-box; min-width: 0; max-width: 100%; margin: 0; padding: 16px; overflow: auto; border: 1px solid #e2e8f0; border-radius: 8px; color: #e2e8f0; background: #0f172a; font: 14px/1.6 ui-monospace, monospace; tab-size: 2; }
  .example-source:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
  .example-preview { min-width: 0; overflow-wrap: anywhere; }
  .example-result { margin: 16px 0 0; padding: 12px 16px; color: #334155; background: #f1f5f9; border-radius: 8px; font-size: 14px; }
  .example-box { padding: 12px; border: 1px solid #e2e8f0; border-radius: 8px; background: #f8fafc; }
  .example-chip { box-sizing: border-box; width: 112px; padding: 16px 8px; border-radius: 8px; background: #f1f5f9; text-align: center; font-size: 14px; }
  @media (max-width: 760px) {
    .example-page { padding: 24px 16px 40px; }
    .example-comparison { grid-template-columns: minmax(0, 1fr); }
  }
`;

function Preview({ code, children }: { code: string; children: ReactNode }) {
  return <div className="example-comparison">
    <pre className="example-source" tabIndex={0} aria-label="JSX 代码"><code>{code}</code></pre>
    <div className="example-preview">{children}</div>
  </div>;
}

function Example() {
  const [message, setMessage] = useState('尚未执行操作');
  const [query, setQuery] = useState('月度');
  return <main className="example-page" data-bu-theme="light">
    <style>{pageStyles}</style>
    <a className="example-back" href="./index.html">← 全部组件</a>
    <header className="example-header">
      <p className="example-kicker">Stack · 布局</p>
      <h1>分组布局与响应式排列</h1>
      <p className="example-description">左侧关键 JSX，右侧实际布局。缩放使用 CSS 断点，业务动作和内容由调用方提供。</p>
    </header>
    <div className="example-grid">
      <section className="example-panel" aria-labelledby="stack-basic">
        <h2 id="stack-basic">内容分组</h2>
        <p className="example-description">默认纵排和16px间距；子组件保留各自语义和交互。</p>
        <Preview code={`<Stack>
  <Heading level={3}>季度报告</Heading>
  <Text as="p" id="stack-details">收入稳步增长，客户留存持续改善。</Text>
  <Button onClick={() => setMessage('已打开季度报告')}>打开报告</Button>
</Stack>
<p role="status">{message}</p>`}>
          <Stack>
            <Heading level={3}>季度报告</Heading>
            <Text as="p" id="stack-details" tabIndex={-1}>收入稳步增长，客户留存持续改善。</Text>
            <Button onClick={() => setMessage('已打开季度报告')}>打开报告</Button>
          </Stack>
          <p className="example-result" role="status">{message}</p>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="stack-responsive">
        <h2 id="stack-responsive">响应式筛选行</h2>
        <p className="example-description">小屏纵排，768px起横排。调整窗口不会清空输入，筛选反馈显示在第一组。</p>
        <Preview code={`const [query, setQuery] = useState('月度');
<Stack direction={{ base: 'column', md: 'row' }}
  align={{ base: 'stretch', md: 'center' }}
  gap={{ base: 8, md: 16, lg: 24 }}>
  <Input aria-label="筛选报告" value={query}
    onChange={event => setQuery(event.currentTarget.value)} />
  <Button onClick={() => setMessage('已筛选：' + query)}>筛选</Button>
</Stack>`}>
          <Stack data-testid="stack-example-responsive" direction={{ base: 'column', md: 'row' }} align={{ base: 'stretch', md: 'center' }} gap={{ base: 8, md: 16, lg: 24 }}>
            <Input aria-label="筛选报告" value={query} onChange={event => setQuery(event.currentTarget.value)} />
            <Button onClick={() => setMessage('已筛选：' + query)}>筛选</Button>
          </Stack>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="stack-wrapping">
        <h2 id="stack-wrapping">换行与对齐</h2>
        <p className="example-description">空间不足时按原始顺序换行，不隐藏内容或更改阅读顺序。</p>
        <Preview code={`<Stack direction="row" gap={8} wrap justify="between" align="center">
  {['阅读资料', '核对数据', '导出报告'].map(task =>
    <div key={task} style={{ width: 112, padding: 16 }}>{task}</div>)}
</Stack>`}>
          <Stack data-testid="stack-example-wrap" direction="row" gap={8} wrap justify="between" align="center">
            {['阅读资料', '核对数据', '导出报告'].map(task => <div className="example-chip" key={task}>{task}</div>)}
          </Stack>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="stack-semantics">
        <h2 id="stack-semantics">原生导航语义</h2>
        <p className="example-description">布局使用 nav，链接保留浏览器行为；Stack 不增加键盘操作协议。</p>
        <Preview code={`<Stack as="nav" aria-label="报告章节" direction="row" gap={12} wrap>
  <Link href="#stack-details">报告摘要</Link>
  <Link href="#stack-details">关键数据</Link>
</Stack>`}>
          <Stack as="nav" aria-label="报告章节" direction="row" gap={12} wrap>
            <Link href="#stack-details">报告摘要</Link><Link href="#stack-details">关键数据</Link>
          </Stack>
        </Preview>
      </section>
      <section className="example-panel" aria-labelledby="stack-custom">
        <h2 id="stack-custom">嵌套和局部覆盖</h2>
        <p className="example-description">子 Stack 保留自己的默认值；标准 style 可以覆盖实例布局。</p>
        <Preview code={`<Stack direction="row" gap={24}>
  <Stack><Text>默认间距甲</Text><Text>默认间距乙</Text></Stack>
  <Stack gap={0}><Text>零间距甲</Text><Text>零间距乙</Text></Stack>
</Stack>
<Stack direction="column" gap={32} style={{ flexDirection: 'row', gap: 4 }}>
  <Text>局部甲</Text><Text>局部乙</Text>
</Stack>`}>
          <div className="example-stack">
            <Stack direction="row" gap={24} data-testid="stack-example-nested">
              <Stack className="example-box"><Text>默认间距甲</Text><Text>默认间距乙</Text></Stack>
              <Stack className="example-box" gap={0}><Text>零间距甲</Text><Text>零间距乙</Text></Stack>
            </Stack>
            <Stack className="example-box" data-testid="stack-example-style" direction="column" gap={32} style={{ flexDirection: 'row', gap: 4 }}><Text>局部甲</Text><Text>局部乙</Text></Stack>
          </div>
        </Preview>
      </section>
    </div>
  </main>;
}

const root = document.getElementById('root');
if (!root) throw new Error('Stack 示例需要 HTML 中存在 #root 容器。');
createRoot(root).render(<Example />);
