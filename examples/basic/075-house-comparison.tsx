// 独立示例才创建根节点。实际聊天宿主通过 onRequestAnalysis 接收主动提交的选择。
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HouseComparison, type HouseAnalysisRequest } from './shared/HouseComparison.js';
import { analyzeHomes } from './shared/house-analysis.js';
import { homes } from './shared/homes.js';
import './shared/chat-demo.css';

const widths = [['自适应', 1040], ['平板', 720], ['手机', 360]] as const;
const examples = [['数据集合', 'data-table-views'], ['数值分析', 'numeric-views'], ['图文集合', 'gallery-views']];
type Analysis = ReturnType<typeof analyzeHomes>;

function AgentIdentity({ label }: { label: string }) {
  return <div className="chat-identity">
    <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="10" fill="#175f54" />
      <path fill="white" d="M6 17Q15 16 16 6Q17 16 26 17Q17 18 16 27Q15 18 6 17Z"/>
      <path fill="#b8f3cd" d="M20 9Q23 9 24 5Q25 9 28 9Q25 10 24 13Q23 10 20 9Z"/>
    </svg>
    <strong>Agent</strong>
    <span>{label}</span>
  </div>;
}

function AnalysisTurn({ analysis }: { analysis: Analysis }) {
  const { request, names, conclusion, reference, alternatives } = analysis;
  const { filters, weights } = request;
  return <>
    <p className="chat-request">
      请比较{names.join('、')}。
      <span><span>预算 ≤ {filters.budget} 万</span> · <span>面积 ≥ {filters.area} ㎡</span> · <span>通勤 ≤ {filters.commute} 分钟</span></span>
      <span>权重　价格 {weights.price} · 交通 {weights.transit} · 环境 {weights.environment}</span>
    </p>
    <article aria-label="模拟 Agent 分析">
      <AgentIdentity label="本地模拟分析" />
      <h3>{conclusion}</h3>
      {analysis.explanation && <p>{analysis.explanation}</p>}
      <p>与{reference}相比</p>
      <ul>
        {alternatives.map(row => <li key={row.key}>
          <strong>{row.name}（{row.score.toFixed(1)} 分）</strong>{row.difference}。
        </li>)}
      </ul>
      <details>
        <summary>查看提交数据</summary>
        <pre>{JSON.stringify(request, null, 2)}</pre>
      </details>
      <a href="#comparison">返回房源调整 ↑</a>
    </article>
  </>;
}

function ChatExample() {
  const [width, setWidth] = useState<number>(widths[0][1]);
  const [turns, setTurns] = useState<Analysis[]>([]);
  const latest = useRef<HTMLElement>(null);

  function requestAnalysis(request: HouseAnalysisRequest) {
    const result = analyzeHomes(homes, request);
    setTurns(previous => [...previous, result]);
  }

  useEffect(() => {
    latest.current?.focus({ preventScroll: true });
    latest.current?.scrollIntoView({ block: 'start' });
  }, [turns]);

  return <div className="chat-demo">
    <header className="chat-bar">
      <a href="./index.html"><span aria-hidden="true">←</span> 全部组件</a>
      <div role="group" aria-label="消息宽度">
        {widths.map(([label, size]) => <button key={size} type="button" aria-pressed={width === size}
          onClick={() => setWidth(size)}>{label}</button>)}
      </div>
    </header>
    <main className="chat-thread" style={{ maxWidth: width }}>
      <p className="chat-request">帮我比较这五套房子，综合考虑价格、面积、通勤和周边环境。</p>
      <article aria-label="Agent 回复" id="comparison" tabIndex={-1}>
        <AgentIdentity label="本地交互示例" />
        <div className="chat-embed"><HouseComparison homes={homes} onRequestAnalysis={requestAnalysis} /></div>
      </article>
      {turns.map((analysis, index) => <section className="chat-turn" key={index}
        aria-label={`第 ${index + 1} 轮房源分析`} tabIndex={-1} ref={index === turns.length - 1 ? latest : null}>
        <AnalysisTurn analysis={analysis} />
      </section>)}
    </main>
    <nav className="chat-examples" aria-label="多视图示例">
      {examples.map(([label, slug]) => <a key={slug} href={location.protocol === 'file:' ? `./${slug}.html` : `/${slug}`}>{label} ↗</a>)}
    </nav>
  </div>;
}

createRoot(document.getElementById('root')!).render(<ChatExample />);
