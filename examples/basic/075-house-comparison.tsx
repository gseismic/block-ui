// 独立示例才创建根节点。聊天宿主在消息区域挂载 <HouseComparison homes={homes} /> 即可。
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HouseComparison } from './shared/HouseComparison.js';
import { homes } from './shared/homes.js';
import './shared/chat-demo.css';

const widths = [['自适应', 1040], ['平板', 720], ['手机', 360]] as const;
const examples = [['数据集合', 'data-table-views'], ['数值分析', 'numeric-views'], ['图文集合', 'gallery-views']];

function ChatExample() {
  const [width, setWidth] = useState<number>(widths[0][1]);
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
      <article aria-label="Agent 回复">
        <div className="chat-identity">
          <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="10" fill="#175f54" />
            <path fill="white" d="M6 17Q15 16 16 6Q17 16 26 17Q17 18 16 27Q15 18 6 17Z"/>
            <path fill="#b8f3cd" d="M20 9Q23 9 24 5Q25 9 28 9Q25 10 24 13Q23 10 20 9Z"/>
          </svg>
          <strong>Agent</strong>
          <span>本地交互示例</span>
        </div>
        <div className="chat-embed"><HouseComparison homes={homes} /></div>
      </article>
    </main>
    <nav className="chat-examples" aria-label="多视图示例">
      {examples.map(([label, slug]) => <a key={slug} href={location.protocol === 'file:' ? `./${slug}.html` : `/${slug}`}>{label} ↗</a>)}
    </nav>
  </div>;
}

createRoot(document.getElementById('root')!).render(<ChatExample />);
