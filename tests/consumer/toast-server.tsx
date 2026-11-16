import { renderToString } from 'react-dom/server';
import { ToastRegion } from 'block-ui/toast-region';
const markup = renderToString(<ToastRegion items={[{ key: 'a', message: '已保存', severity: 'success' }, { key: 'b', message: '请核对', severity: 'error' }]} maxVisible={1} onDismiss={() => {}} />);
if (!markup.includes('aria-live="polite"') || !markup.includes('aria-live="assertive"') || !markup.replaceAll('<!-- -->', '').includes('另有 1 条通知') || markup.includes('请核对')) throw new Error('ToastRegion SSR 队列或 live region 不正确。');
let threw = false; try { renderToString(<ToastRegion items={[{ key: 'a', message: '消息', severity: 'info', durationMs: -1 }]} onDismiss={() => {}} />); } catch { threw = true; }
if (!threw) throw new Error('ToastRegion 未拒绝非法时长。');
console.log('ToastRegion SSR：队列/live region/时长边界通过。');
