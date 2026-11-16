import { createElement, forwardRef, useId } from 'react';
import { Button } from '../../actions/button/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { ErrorStateProps } from './types.js';

/** 重试可用性和结果由宿主决定，不自动联网或输出异常堆栈。 */
export const ErrorState = forwardRef<HTMLElement, ErrorStateProps>(function ErrorState(
  { title, message, referenceId, details, retryLabel = '重试', retrying = false, onRetry, headingLevel = 3, size = 'md',
    align = 'center', variant = 'panel', partStyles, partClassNames, className, ...native }, ref,
) {
  const id = useId();
  if ([title,message,retryLabel].some(value=>typeof value !== 'string' || !value.trim()) || referenceId !== undefined && (typeof referenceId !== 'string' || !referenceId.trim())) throw new TypeError('ErrorState 的标题、消息、操作及编号必须是非空字符串。');
  if (onRetry !== undefined && typeof onRetry !== 'function') throw new TypeError('ErrorState.onRetry 必须是函数。');
  if (!Number.isInteger(headingLevel) || headingLevel < 1 || headingLevel > 6) throw new RangeError('ErrorState.headingLevel 必须是1至6。');
  if (!['sm','md','lg'].includes(size) || !['start','center','end'].includes(align) || !['panel','inline'].includes(variant)) throw new TypeError('ErrorState 外观配置无效。');
  return <section {...native} ref={ref} aria-labelledby={native['aria-labelledby'] ?? id} aria-busy={retrying || native['aria-busy']}
    className={classNames('bu-error-state',className)} data-size={size} data-align={align} data-variant={variant}>
    {createElement(`h${headingLevel}`,{id,className:classNames('bu-error-state__title',partClassNames?.title),style:partStyles?.title},title)}
    <p className={classNames('bu-error-state__message',partClassNames?.message)} style={partStyles?.message}>{message}</p>
    {details !== undefined && details !== null && details !== false && <div className={classNames('bu-error-state__details',partClassNames?.details)} style={partStyles?.details}>{details}</div>}
    {referenceId !== undefined && <p className={classNames('bu-error-state__reference',partClassNames?.reference)} style={partStyles?.reference}>参考编号：{referenceId}</p>}
    {onRetry && <div className={classNames('bu-error-state__action',partClassNames?.action)} style={partStyles?.action}><Button type="button" size={size} variant="outline" loading={retrying} loadingLabel="正在重试"
      onClick={event=>{if(!retrying && !event.defaultPrevented)onRetry(event);}}>{retryLabel}</Button></div>}
  </section>;
});
