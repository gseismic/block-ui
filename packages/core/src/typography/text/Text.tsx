import { createElement, forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { TextProps } from './types.js';

export const Text = forwardRef<HTMLElement, TextProps>(function Text(
  { as = 'span', children, size = 'body', tone = 'default', weight = 'regular', wrap = true,
    lineClamp, className, style, ...native }, ref,
) {
  const clamp = typeof lineClamp === 'number' && Number.isInteger(lineClamp) && lineClamp > 0 ? lineClamp : undefined;
  return createElement(as, { ...native, ref, className: classNames('bu-text', className),
    'data-size': size, 'data-tone': tone, 'data-weight': weight,
    'data-wrap': wrap ? undefined : 'false', 'data-line-clamp': clamp,
    style: { ...(clamp !== undefined ? { WebkitLineClamp: clamp } : {}), ...style },
  }, children);
});
