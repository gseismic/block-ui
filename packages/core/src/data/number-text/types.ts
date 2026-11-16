import type { CSSProperties, HTMLAttributes } from 'react';
import type { CurrencyFormat, NumberSignDisplay } from '../../internal/utils/format-number.js';
export type { CurrencyFormat, NumberSignDisplay } from '../../internal/utils/format-number.js';
export type NumberTextStyle = CSSProperties & { '--bu-number-text-fg'?: string | undefined };
export type NumberTextProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'style' | 'dangerouslySetInnerHTML'> & {
  value: string | number | null;
  locale: string;
  unit?: string | undefined;
  fractionDigits?: number | undefined;
  grouping?: boolean | undefined;
  notation?: 'standard' | 'compact' | undefined;
  signDisplay?: NumberSignDisplay | undefined;
  currencyFormat?: CurrencyFormat | undefined;
  emptyText?: string | undefined;
  invalidText?: string | undefined;
  accessibleText?: string | undefined;
  tabular?: boolean | undefined;
  style?: NumberTextStyle | undefined;
};
