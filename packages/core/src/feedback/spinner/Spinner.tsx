import { forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { SpinnerProps } from './types.js';

/** 忙碌符号不控制业务任务；已有父级播报时使用装饰模式。 */
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { label, decorative = false, showLabel = false, size = 16, tone = 'primary', style, className, ...native }, ref,
) {
  if (!Number.isFinite(size) || size <= 0) throw new RangeError('Spinner.size 必须是有限正数。');
  if (!['neutral','primary','success','warning','danger'].includes(tone)) throw new TypeError('Spinner.tone 无效。');
  if (decorative ? label !== undefined || showLabel : typeof label !== 'string' || !label.trim()) throw new TypeError('Spinner 需要非空 label，装饰模式不接受名称或可见文字。');
  return <span {...native} ref={ref} className={classNames('bu-spinner',className)} data-tone={tone}
    role={decorative ? undefined : 'status'} aria-hidden={decorative || undefined} aria-label={decorative ? undefined : native['aria-label'] ?? label}
    style={{'--bu-spinner-size':`${size}px`,...style}}>
    <span className="bu-spinner__ring" aria-hidden="true" />
    {!decorative && <span className={showLabel ? 'bu-spinner__label' : 'bu-spinner__sr'}>{label}</span>}
  </span>;
});
