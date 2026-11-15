import { Children, forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { BadgeProps } from './types.js';

/** 仅截断视觉计数，完整数字仍作为真实文本供辅助技术和宿主按钮读取。 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { text, count, maxCount = 99, showZero = false, tone = 'neutral', variant = 'soft', size = 'sm', className, style, ...native }, ref,
) {
  if (text !== undefined && count !== undefined) throw new TypeError('Badge.text 与 Badge.count 不能同时提供。');
  if (count !== undefined && (!Number.isSafeInteger(count) || count < 0 || (count === 0 && !showZero))) return null;
  if (count === undefined && !Children.toArray(text).some(node => typeof node !== 'string' || node.trim().length > 0)) return null;
  const limit = Number.isSafeInteger(maxCount) && maxCount >= 0 ? maxCount : 99;
  const capped = count !== undefined && count > limit;
  const content = count === undefined ? text : capped ? `${limit}+` : String(count);
  return <span {...native} ref={ref} className={classNames('bu-badge', className)} style={style}
    data-tone={tone} data-variant={variant} data-size={size} data-numeric={count !== undefined ? '' : undefined}
    title={native.title ?? (capped ? String(count) : undefined)}>
    <span className="bu-badge__content" aria-hidden={capped ? true : undefined}>{content}</span>
    {capped && <span className="bu-badge__full-count">{String(count)}</span>}
  </span>;
});
