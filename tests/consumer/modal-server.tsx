import { renderToString } from 'react-dom/server';
import { Drawer } from 'block-ui/drawer';
import { ConfirmDialog } from 'block-ui/confirm-dialog';
const markup = renderToString(<><Drawer title="侧栏" placement="bottom">正文</Drawer><ConfirmDialog title="确认" message="请核对" confirmLabel="确定" onConfirm={() => {}} error="可重试" /></>);
if (!markup.includes('bu-drawer') || !markup.includes('data-placement="bottom"') || !markup.includes('role="alert"')) throw new Error('模态组合 SSR 缺少布局或错误说明。');
let threw = false; try { renderToString(<ConfirmDialog title="确认" message=" " confirmLabel="确定" onConfirm={() => {}} />); } catch { threw = true; }
if (!threw) throw new Error('确认组件未拒绝空确认消息。');
console.log('模态组合 SSR：布局、错误及空消息边界通过。');
