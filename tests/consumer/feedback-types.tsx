import { createRef } from 'react';
import { Spinner } from 'block-ui/spinner';
import { Skeleton } from 'block-ui/skeleton';
import { Progress } from 'block-ui/progress';
import { Alert } from 'block-ui/alert';
import { EmptyState } from 'block-ui/empty-state';
import { ErrorState } from 'block-ui/error-state';

<Spinner decorative ref={createRef<HTMLSpanElement>()} />;
<Skeleton shape="circle" height={48} />;
<Progress label="进度" value={null} style={{'--bu-progress-track':'#ddd'}} />;
<Alert severity="error" announcement="assertive" closable onClose={event=>event.preventDefault()}>请复核</Alert>;
<EmptyState title="暂无结果" action={{key:'clear',label:'清除'}} onAction={(key,event)=>{const text:string=key;event.preventDefault();void text;}} />;
<ErrorState title="错误" message="消息" details={0} onRetry={event=>event.preventDefault()} />;
// @ts-expect-error 装饰模式不混入状态名称
<Spinner decorative label="重复名称" />;
// @ts-expect-error 非text形状不接受lines
<Skeleton shape="rect" lines={3} />;
// @ts-expect-error 明确区分未知null和缺少值
<Progress label="进度" />;
// @ts-expect-error 关闭能力必须有宿主回调
<Alert severity="info" closable>提示</Alert>;
// @ts-expect-error 动作必须有明确宿主回调
<EmptyState title="暂无结果" action={{key:'create',label:'创建'}} />;
// @ts-expect-error 不自动把Error堆栈当作用户消息
<ErrorState title="错误" message={new Error('内部堆栈')} />;
