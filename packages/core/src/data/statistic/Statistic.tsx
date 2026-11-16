import { forwardRef } from 'react';
import { NumberText } from '../number-text/index.js';
import { TrendIndicator } from '../trend-indicator/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import { checkLocale, checkPrecision } from '../../internal/utils/format-number.js';
import type { StatisticPart, StatisticProps } from './types.js';

export const Statistic = forwardRef<HTMLDivElement, StatisticProps>(function Statistic(
  { label, value, locale, unit, prefix, suffix, notation, grouping, accessibleText, emptyText, invalidText, precision, size = 'md', align = 'start',
    valueTone = 'default', deltaRatio, deltaLabel = '变化', showDelta = true, colorConvention,
    loading = false, loadingText = '载入中', partClassNames, partStyles, className, style, ...native }, ref,
) {
  checkLocale(locale); checkPrecision(precision);
  if (typeof label !== 'string' || !label.trim() || typeof loadingText !== 'string' || !loadingText.trim()) throw new TypeError('Statistic需要非空label和loadingText。');
  if (!['sm', 'md', 'lg'].includes(size) || !['start', 'center', 'end'].includes(align) || !['default', 'primary', 'muted'].includes(valueTone)) throw new TypeError('Statistic的尺寸、对齐或数值颜色无效。');
  if (deltaRatio !== undefined && deltaRatio !== null && !Number.isFinite(deltaRatio)) throw new RangeError('Statistic.deltaRatio必须是有限比例或null。');
  const part = (name: StatisticPart) => ({ className: classNames(`bu-statistic__${name}`, partClassNames?.[name]), style: partStyles?.[name] });
  return <div {...native} ref={ref} role={native.role ?? 'group'} aria-label={native['aria-label'] ?? label} aria-busy={loading || undefined}
    className={classNames('bu-statistic', className)} style={style} data-size={size} data-align={align} data-value-tone={valueTone}>
    <div {...part('label')}>{label}</div>
    <div {...part('value')}>{loading ? loadingText : <>
      {prefix !== undefined && prefix !== null && <span className="bu-statistic__prefix">{prefix}</span>}
      <NumberText value={value} locale={locale} unit={unit} notation={notation} grouping={grouping} fractionDigits={precision} accessibleText={accessibleText} emptyText={emptyText} invalidText={invalidText} />
      {suffix !== undefined && suffix !== null && <span className="bu-statistic__suffix">{suffix}</span>}
    </>}</div>
    {!loading && showDelta && deltaRatio !== undefined && <div {...part('delta')}>{deltaRatio === null
      ? <TrendIndicator direction="unknown" label={deltaLabel} locale={locale} colorConvention={colorConvention} />
      : deltaRatio === 0 ? <TrendIndicator direction="flat" ratio={0} label={deltaLabel} locale={locale} colorConvention={colorConvention} />
      : <TrendIndicator direction={deltaRatio > 0 ? 'up' : 'down'} ratio={deltaRatio} label={deltaLabel} locale={locale} colorConvention={colorConvention} />}</div>}
  </div>;
});
