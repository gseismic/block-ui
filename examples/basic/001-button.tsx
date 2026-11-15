// 用途：普通网页的刷新操作，默认主题与局部外观共存。
// 仓库运行：pnpm demo，然后打开 http://127.0.0.1:4173/button。
// 离线 HTML：pnpm examples:build 后双击 examples/html/button.html。
// 独立运行：安装本库打包文件、React/ReactDOM，在 TSX 项目提供 #root 并以此文件为入口。
// 预期：点击增加刷新次数；紫色例外不改变旁边的默认按钮；无需后端或 Provider。
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button } from 'block-ui/button';
import 'block-ui/button/style.css';

function Example() {
  const [count, setCount] = useState(0);
  const refreshReport = () => setCount(value => value + 1);
  return <main style={{ maxWidth: 560, margin: '64px auto', padding: 24, fontFamily: 'system-ui' }}>
    <h1>报告操作</h1>
    <p>两个按钮共享默认样式，也允许单独指定外观。</p>
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <Button onClick={refreshReport}>刷新报告</Button>
      <Button variant="outline" style={{ color: '#6d28d9', borderRadius: 14 }} onClick={refreshReport}>自定义外观</Button>
    </div>
    <p role="status">已请求刷新 {count} 次</p>
  </main>;
}
const container = document.getElementById('root');
if (!container) throw new Error('示例需要一个 id="root" 的容器');
createRoot(container).render(<Example />);
