import { Spinner } from 'block-ui/spinner';
import { Skeleton } from 'block-ui/skeleton';
import { Progress } from 'block-ui/progress';
import { Alert } from 'block-ui/alert';
import { EmptyState } from 'block-ui/empty-state';
import { ErrorState } from 'block-ui/error-state';

export function FeedbackFixture() {
  return <section aria-label="反馈消费" style={{maxWidth:600}}>
    <Spinner label="正在载入消费样例" showLabel />
    <Skeleton lines={2} animated={false} />
    <Progress label="消费进度" value={0} showValue />
    <Alert severity="info" title="消费提示" announcement="polite">报告稍后就绪。</Alert>
    <EmptyState title="暂无消费记录" action={{key:'create',label:'创建消费记录'}} onAction={()=>{}} />
    <ErrorState title="消费暂不可用" message="请稍后再试" referenceId="CONSUMER-01" />
  </section>;
}
