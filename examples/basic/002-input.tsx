// 用途：普通网页的原生表单，展示受控与非受控输入。
// 仓库运行：pnpm demo，打开 http://127.0.0.1:4173/input。
// 离线 HTML：pnpm examples:build 后双击 examples/html/input.html。
// 独立运行：安装本库打包文件、React/ReactDOM，TSX 项目以本文件为入口并提供 #root。
// 预期：输入报告名称与收件邮箱，提交后显示 FormData；没有网络请求或 Markdown 依赖。
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Input } from 'block-ui/input';
import { Button } from 'block-ui/button';
import 'block-ui/input/style.css';
import 'block-ui/button/style.css';

function Example() {
  const [title,setTitle] = useState('月度报告');
  const [message,setMessage] = useState('');
  return <main style={{maxWidth:480,margin:'64px auto',padding:24,fontFamily:'system-ui'}}>
    <h1>准备报告</h1>
    <form style={{display:'grid',gap:12}} onSubmit={event=>{
      event.preventDefault();
      const data=new FormData(event.currentTarget);
      setMessage(`已提交：${data.get('title')}，收件人 ${data.get('email')}`);
    }}>
      <label htmlFor="report-title">报告名称</label>
      <Input id="report-title" name="title" required value={title} onChange={event=>setTitle(event.currentTarget.value)} />
      <label htmlFor="report-email">收件邮箱</label>
      <Input id="report-email" name="email" type="email" autoComplete="email" placeholder="name@example.com" required />
      <Button type="submit">生成报告</Button>
    </form>
    <p role="status">{message}</p>
  </main>;
}
const container=document.getElementById('root');
if(!container)throw new Error('示例需要一个 id="root" 的容器');
createRoot(container).render(<Example />);
