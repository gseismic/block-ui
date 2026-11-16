import { forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import { numericPresentation } from '../../internal/utils/format-number.js';
import type { NumberTextProps } from './types.js';

export const NumberText = forwardRef<HTMLSpanElement, NumberTextProps>(function NumberText(
  { value, locale, unit, fractionDigits, grouping, notation, signDisplay, currencyFormat, emptyText = '—', invalidText = '无效数值',
    accessibleText, tabular = true, className, style, title, ...native }, ref,
) {
  const result = numericPresentation(value, { locale, fractionDigits, grouping, notation, signDisplay, currencyFormat });
  if ((unit !== undefined && typeof unit !== 'string') || (accessibleText !== undefined && (typeof accessibleText !== 'string' || !accessibleText.trim()))) throw new TypeError('NumberText的unit或accessibleText无效。');
  const suffix = result.kind === 'value' && unit ? ` ${unit}` : '', visible = (result.kind === 'value' ? result.text : result.kind === 'empty' ? emptyText : invalidText) + suffix;
  const full = accessibleText ?? (result.kind === 'value' ? result.fullText + suffix : visible);
  const alternative = accessibleText !== undefined || (notation === 'compact' && full !== visible);
  return <span {...native} ref={ref} className={classNames('bu-number-text', className)} style={style} data-value-state={result.kind}
    data-tabular={tabular || undefined} title={title ?? (alternative ? full : undefined)}>
    {alternative ? <><span aria-hidden="true">{visible}</span><span className="bu-number-text__accessible">{full}</span></> : visible}
  </span>;
});
