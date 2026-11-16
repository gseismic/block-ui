import { renderToString } from 'react-dom/server';
import { Spinner, type SpinnerProps } from 'block-ui/spinner';
import { Skeleton, type SkeletonProps } from 'block-ui/skeleton';
import { Progress } from 'block-ui/progress';
import { Alert, type AlertProps } from 'block-ui/alert';
import { EmptyState, type EmptyStateProps } from 'block-ui/empty-state';
import { ErrorState } from 'block-ui/error-state';

const invalid=[
  ()=><Spinner label="" />,()=> <Spinner label="忙碌" size={0} />,
  ()=><Spinner {...{decorative:true,label:'重复'} as unknown as SpinnerProps} />,
  ()=><Skeleton lines={101} />,
  ()=><Skeleton {...{shape:'rect',lines:1} as unknown as SkeletonProps} />,
  ()=><Skeleton shape="circle" width={20} height={30} />,
  ()=><Progress label="进度" value={-1} />,()=> <Progress label="进度" value={Infinity} />,()=> <Progress label="进度" value={0} max={0} />,
  ()=><Alert {...{severity:'other',children:'消息'} as unknown as AlertProps} />,
  ()=><Alert {...{severity:'info',closable:true,children:'消息'} as unknown as AlertProps} />,
  ()=><Alert severity="info">{null}</Alert>,
  ()=><EmptyState {...{title:'空态',action:{key:'a',label:'操作'}} as unknown as EmptyStateProps} />,
  ()=><ErrorState title="错误" message=" " />,
];
for(const [index,render] of invalid.entries()){
  let threw=false;try{renderToString(render());}catch{threw=true;}if(!threw)throw new Error('反馈组件未拒绝非法接口：'+index);
}
const zero=renderToString(<Progress label="进度" value={0} showValue />),unknown=renderToString(<Progress label="未知" value={null} showValue />);
if(!zero.includes('aria-valuenow="0"')||!zero.includes('0%')||unknown.includes('aria-valuenow')||!unknown.includes('进行中'))throw new Error('Progress零/未知语义错误');
const near=renderToString(<Progress label="接近完成" value={99.5} showValue />);
if(!near.includes('99%')||near.includes('100%'))throw new Error('Progress未完成时显示100%');
if(renderToString(<Skeleton lines={3} />)!==renderToString(<Skeleton lines={3} />))throw new Error('Skeleton SSR不确定');
const circle=renderToString(<Skeleton shape="circle" height={48} />);if(!circle.includes('width:48px')||!circle.includes('aspect-ratio:1'))throw new Error('Skeleton圆形直径丢失');
const decorated=renderToString(<Spinner decorative />);if(!decorated.includes('aria-hidden="true"')||decorated.includes('role="status"'))throw new Error('Spinner装饰语义错误');
if(!renderToString(<Alert severity="error">错误</Alert>).includes('role="region"')||!renderToString(<Alert severity="error" announcement="assertive">错误</Alert>).includes('role="alert"'))throw new Error('Alert视觉严重性错误触发播报');
if(renderToString(<ErrorState title="错误" message="不可重试" />).includes('<button'))throw new Error('ErrorState无效重试入口');
console.log('反馈SSR：14项非法接口及零/未知/确定性/播报/动作基本检查通过。');
