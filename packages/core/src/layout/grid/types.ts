import type { CSSProperties, HTMLAttributes } from 'react';
import type { ResponsiveValue } from '../../internal/types/responsive.js';
export type { Breakpoint, ResponsiveValue } from '../../internal/types/responsive.js';

export type GridStyle = CSSProperties;
type GridBaseProps = Omit<HTMLAttributes<HTMLDivElement>, 'style' | 'dangerouslySetInnerHTML'> & {
  gap?: ResponsiveValue<number> | undefined;
  style?: GridStyle | undefined;
};
export type GridProps = GridBaseProps & (
  | { columns?: ResponsiveValue<number> | undefined; minItemWidth?: never }
  | { minItemWidth: number; columns?: never }
);
