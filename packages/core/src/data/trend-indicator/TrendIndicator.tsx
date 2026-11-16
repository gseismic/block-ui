import { forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import { checkLocale, checkPrecision } from '../../internal/utils/format-number.js';
import type { TrendIndicatorProps } from './types.js';

export const TrendIndicator = forwardRef<HTMLSpanElement, TrendIndicatorProps>(function TrendIndicator(
  { direction, ratio, label, locale = 'zh-CN', precision = 2, showArrow = true, showSign = true,
    colorConvention = 'inherit', variant = 'inline', className, ...native }, ref,
) {
  checkLocale(locale); checkPrecision(precision);
  if (!['up', 'down', 'flat', 'unknown'].includes(direction) || !['inherit', 'red-up', 'green-up'].includes(colorConvention) || !['inline', 'badge'].includes(variant)) throw new TypeError('TrendIndicator的方向或样式无效。');
  if (label !== undefined && (typeof label !== 'string' || !label.trim())) throw new TypeError('TrendIndicator.label必须是非空字符串。');
  if (direction === 'unknown' && ratio !== undefined) throw new TypeError('TrendIndicator未知方向不能同时提供ratio。');
  if (ratio !== undefined && (!Number.isFinite(ratio) || (direction === 'up' && ratio < 0) || (direction === 'down' && ratio > 0) || (direction === 'flat' && ratio !== 0))) throw new RangeError('TrendIndicator.ratio必须有限且与明确方向一致。');
  const descriptions = { up: '上升', down: '下降', flat: '持平', unknown: '变化未知' }, arrows = { up: '↑', down: '↓', flat: '→', unknown: '' };
  const value = ratio === undefined ? direction === 'unknown' ? '—' : '' : new Intl.NumberFormat(locale, { style: 'percent', minimumFractionDigits: precision, maximumFractionDigits: precision, signDisplay: showSign ? 'exceptZero' : 'never' }).format(ratio);
  return <span {...native} ref={ref} className={classNames('bu-trend-indicator', className)} data-direction={direction} data-color-convention={colorConvention} data-variant={variant}>
    {showArrow && arrows[direction] && <span aria-hidden="true">{arrows[direction]} </span>}{label && `${label} `}{descriptions[direction]}{value && ` ${value}`}
  </span>;
});
