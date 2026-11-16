import { ToastRegion } from 'block-ui/toast-region';
<ToastRegion items={[{ key: 'a', message: '报告已保存', severity: 'success' }]} onDismiss={(key, reason) => { const value: string = key + reason; void value; }} />;
// @ts-expect-error 宿主必须接管关闭意图
<ToastRegion items={[]} />;
// @ts-expect-error 严重性沿用 Alert 的四值
<ToastRegion items={[{ key: 'a', message: '消息', severity: 'danger' }]} onDismiss={() => {}} />;
