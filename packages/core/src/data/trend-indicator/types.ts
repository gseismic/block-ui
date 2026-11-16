import type { CSSProperties, HTMLAttributes } from 'react';
export type MarketColorConvention = 'inherit' | 'red-up' | 'green-up';
export type TrendIndicatorStyle = CSSProperties & Partial<Record<`--bu-trend-indicator-${'up' | 'down' | 'flat'}`, string>>;
export type TrendIndicatorProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'style' | 'dangerouslySetInnerHTML'> & {
  label?: string | undefined;
  locale?: string | undefined;
  precision?: number | undefined;
  showArrow?: boolean | undefined;
  showSign?: boolean | undefined;
  colorConvention?: MarketColorConvention | undefined;
  variant?: 'inline' | 'badge' | undefined;
  style?: TrendIndicatorStyle | undefined;
} & (
  | { direction: 'up' | 'down'; ratio?: number | undefined }
  | { direction: 'flat'; ratio?: 0 | undefined }
  | { direction: 'unknown'; ratio?: never }
);
