import type { CSSProperties } from 'react';
import type { NumberTextProps } from '../number-text/index.js';
export type PriceTextStyle = CSSProperties & { '--bu-price-text-fg'?: string | undefined };
export type PriceTextProps = Omit<NumberTextProps, 'value' | 'unit' | 'notation' | 'currencyFormat' | 'style'> & {
  amount: string | null;
  currency: string;
  currencyDisplay?: 'symbol' | 'code' | undefined;
  style?: PriceTextStyle | undefined;
};
