import { forwardRef } from 'react';
import { NumberText } from '../number-text/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { PriceTextProps } from './types.js';

export const PriceText = forwardRef<HTMLSpanElement, PriceTextProps>(function PriceText(
  { amount, currency, locale, currencyDisplay = 'symbol', fractionDigits, className, ...native }, ref,
) {
  if (typeof currency !== 'string' || !/^[A-Za-z]{3}$/.test(currency) || !['symbol', 'code'].includes(currencyDisplay)) throw new TypeError('PriceText需要三字母currency和symbol/code显示方式。');
  if (amount !== null && typeof amount !== 'string') throw new TypeError('PriceText.amount必须是十进制字符串或null。');
  const code = currency.toUpperCase(), known = Intl.supportedValuesOf('currency').includes(code);
  const digits = fractionDigits ?? (known ? new Intl.NumberFormat(locale, { style: 'currency', currency: code }).resolvedOptions().maximumFractionDigits : undefined);
  return <NumberText {...native} ref={ref} value={amount} locale={locale} fractionDigits={digits}
    currencyFormat={{ currency: code, display: known ? currencyDisplay : 'code' }} className={classNames('bu-price-text', className)} />;
});
