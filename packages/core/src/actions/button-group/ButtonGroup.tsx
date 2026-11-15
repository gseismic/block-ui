import { forwardRef } from 'react';
import { Button } from '../button/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { ButtonGroupProps } from './types.js';

/** 只派发意图；普通动作集合不引入 toolbar 或独立焦点状态。 */
export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { label, actions, onAction, pendingKey, disabled = false, orientation = 'horizontal',
    wrap = true, attached = false, gap, size, className, style, ...native }, ref,
) {
  const spacing = gap !== undefined && Number.isFinite(gap) && gap >= 0 ? `${gap}px` : undefined;
  return <div {...native} ref={ref} role="group" aria-label={label}
    aria-disabled={disabled || native['aria-disabled']}
    className={classNames('bu-button-group', className)} data-orientation={orientation}
    data-wrap={!attached && wrap} data-attached={attached || undefined}
    style={{ ...(spacing === undefined ? {} : { '--bu-button-group-gap': spacing }), ...style }}
    onFocus={event => {
      native.onFocus?.(event);
      if (event.defaultPrevented || (!attached && wrap)) return;
      const button = event.target.closest('button');
      if (button?.parentElement === event.currentTarget) {
        button.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      }
    }}>
    {actions.map(({ key, label: content, ...button }) => <Button {...button}
      key={`${typeof key}:${key}`} size={size} disabled={disabled || button.disabled}
      loading={pendingKey === key} onClick={event => onAction?.(key, event)}>{content}</Button>)}
  </div>;
});
