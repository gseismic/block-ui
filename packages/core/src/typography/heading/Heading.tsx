import { createElement, forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { HeadingProps } from './types.js';

export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(function Heading(
  { level, children, scale = 'section', weight = 'semibold', truncate = false, align = 'start', className, ...native }, ref,
) {
  if (!Number.isInteger(level) || level < 1 || level > 6) throw new RangeError('Heading.level 必须是 1–6 的整数。');
  const tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  return createElement(tag, { ...native, ref, className: classNames('bu-heading', className),
    'data-scale': scale, 'data-weight': weight, 'data-align': align, 'data-truncate': truncate ? '' : undefined,
  }, children);
});
