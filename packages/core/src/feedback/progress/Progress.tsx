import { forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { ProgressProps } from './types.js';

/** 未知进度不伪造百分比，显示与原始aria数值保持分离。 */
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  { label, value, max = 100, valueText, variant = 'linear', size = 'md', tone = 'primary', showValue = false, className, ...native }, ref,
) {
  if (typeof label !== 'string' || !label.trim() || valueText !== undefined && (typeof valueText !== 'string' || !valueText.trim())) throw new TypeError('Progress 名称和替代文案必须是非空字符串。');
  if (!Number.isFinite(max) || max <= 0 || value !== null && (!Number.isFinite(value) || value < 0 || value > max)) throw new RangeError('Progress 需要有限max>0，以及0至max的数值或null。');
  if (!['linear','circular'].includes(variant) || !['sm','md','lg'].includes(size) || !['neutral','primary','success','warning','danger'].includes(tone)) throw new TypeError('Progress 的外观配置无效。');
  const percent = value === null ? null : value / max * 100;
  const visible = valueText ?? (percent === null ? '进行中' : `${Math.floor(percent)}%`);
  return <div {...native} ref={ref} role="progressbar" aria-label={native['aria-label'] ?? label} aria-valuemin={0} aria-valuemax={max}
    aria-valuenow={value ?? undefined} aria-valuetext={valueText ?? (value === null ? '进度尚未确定' : undefined)}
    className={classNames('bu-progress',className)} data-variant={variant} data-size={size} data-tone={tone} data-indeterminate={value === null ? '' : undefined}>
    {variant === 'linear' ? <div className="bu-progress__track" aria-hidden="true"><span className="bu-progress__fill" style={{width:percent === null ? '35%' : `${percent}%`}} /></div>
      : <svg className="bu-progress__ring" viewBox="0 0 100 100" aria-hidden="true"><circle className="bu-progress__circle-track" cx="50" cy="50" r="42" /><circle className="bu-progress__indicator" cx="50" cy="50" r="42" pathLength="100" strokeDasharray={percent === null ? '25 75' : '100'} strokeDashoffset={percent === null ? 0 : 100-percent} /></svg>}
    {showValue && <span className="bu-progress__value" aria-hidden="true">{visible}</span>}
  </div>;
});
