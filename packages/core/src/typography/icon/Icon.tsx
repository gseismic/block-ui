import { forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { IconProps } from './types.js';

/** 不解析或改写图形；只管理外层尺寸与单一可访问名称。 */
export const Icon = forwardRef<HTMLSpanElement, IconProps>(function Icon(
  { children, label, size = 16, color, strokeWidth, className, style, ...native }, ref,
) {
  const name = label?.trim() || undefined;
  const pixels = Number.isFinite(size) && size > 0 ? size : 16;
  const hasStroke = strokeWidth !== undefined && Number.isFinite(strokeWidth) && strokeWidth >= 0;
  return <span {...native} ref={ref} className={classNames('bu-icon', className)}
    role={name ? 'img' : undefined} aria-label={name} aria-hidden={name ? undefined : true}
    data-stroke-width={hasStroke ? '' : undefined}
    style={{ '--bu-icon-size': `${pixels}px`, ...(color !== undefined ? { color } : {}),
      ...(hasStroke ? { '--bu-icon-stroke-width': String(strokeWidth) } : {}), ...style }}>
    <span className="bu-icon__graphic" aria-hidden="true">{children}</span>
  </span>;
});
