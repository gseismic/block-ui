import { Children, createElement, forwardRef, useId } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { DividerProps } from './types.js';

/** 静态分隔线，带字时显式关联可访问名称；不实现可拖动控件。 */
export const Divider = forwardRef<HTMLElement, DividerProps>(function Divider(
  { label, orientation = 'horizontal', tone = 'muted', inset, labelPosition = 'center', className, style, ...native }, ref,
) {
  const id = useId();
  const hasLabel = Children.toArray(label).some(node => typeof node !== 'string' || node.trim().length > 0);
  const horizontalRule = orientation !== 'vertical' && !hasLabel;
  const spacing = typeof inset === 'number' && Number.isFinite(inset) && inset >= 0 ? `${inset}px` : undefined;
  const props = {
    ...native, ref, className: classNames('bu-divider', className),
    role: horizontalRule ? undefined : 'separator',
    'aria-orientation': horizontalRule ? undefined : orientation,
    'aria-labelledby': native['aria-labelledby'] ?? (native['aria-label'] === undefined && hasLabel ? id : undefined),
    'data-label': hasLabel ? '' : undefined, 'data-orientation': orientation,
    'data-tone': tone, 'data-label-position': labelPosition,
    style: { ...(spacing === undefined ? {} : { '--_bu-divider-inset': spacing }), ...style },
  };
  return horizontalRule ? createElement('hr', props)
    : createElement('div', props, hasLabel ? <span className="bu-divider__label" id={id}>{label}</span> : null);
});
