import { createElement, forwardRef, useId } from 'react';
import { Button } from '../../actions/button/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { EmptyStateProps } from './types.js';

/** 只展示空结果与明确的业务动作，不推断筛选、加载或路由状态。 */
export const EmptyState = forwardRef<HTMLElement, EmptyStateProps>(function EmptyState(
  { title, description, illustration, action, onAction, headingLevel = 3, size = 'md', align = 'center', tone = 'neutral',
    partStyles, partClassNames, className, ...native }, ref,
) {
  const id = useId();
  if (typeof title !== 'string' || !title.trim() || description !== undefined && typeof description !== 'string') throw new TypeError('EmptyState 需要非空标题与字符串说明。');
  if (!Number.isInteger(headingLevel) || headingLevel < 1 || headingLevel > 6) throw new RangeError('EmptyState.headingLevel 必须是1至6。');
  if (!['sm','md','lg'].includes(size) || !['start','center','end'].includes(align) || !['neutral','primary','success','warning','danger'].includes(tone)) throw new TypeError('EmptyState 外观配置无效。');
  if (action !== undefined && (!action || typeof action.key !== 'string' || typeof action.label !== 'string' || !action.label.trim() || typeof onAction !== 'function')) throw new TypeError('EmptyState.action 需要字符串key、非空label及onAction。');
  return <section {...native} ref={ref} aria-labelledby={native['aria-labelledby'] ?? id} className={classNames('bu-empty-state',className)} data-size={size} data-align={align} data-tone={tone}>
    {illustration !== undefined && illustration !== null && illustration !== false && <div className={classNames('bu-empty-state__illustration',partClassNames?.illustration)} style={partStyles?.illustration} aria-hidden="true">{illustration}</div>}
    {createElement(`h${headingLevel}`,{id,className:classNames('bu-empty-state__title',partClassNames?.title),style:partStyles?.title},title)}
    {description !== undefined && <p className={classNames('bu-empty-state__description',partClassNames?.description)} style={partStyles?.description}>{description}</p>}
    {action && <div className={classNames('bu-empty-state__action',partClassNames?.action)} style={partStyles?.action}><Button type="button" size={size} tone={tone} disabled={action.disabled}
      onClick={event=>{if(!event.defaultPrevented)onAction?.(action.key,event);}}>{action.label}</Button></div>}
  </section>;
});
