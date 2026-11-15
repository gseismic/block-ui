import type { CSSProperties, HTMLAttributes } from 'react';
import type { ResponsiveValue } from '../../internal/types/responsive.js';
export type { Breakpoint, ResponsiveValue } from '../../internal/types/responsive.js';

export type StackDirection = 'row' | 'column';
export type StackAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
export type StackJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
export type StackStyle = CSSProperties;
export type StackProps = Omit<HTMLAttributes<HTMLElement>, 'style' | 'align' | 'dangerouslySetInnerHTML'> & {
  as?: 'div' | 'section' | 'article' | 'nav' | 'aside' | 'header' | 'footer' | 'main' | 'ul' | 'ol' | undefined;
  direction?: ResponsiveValue<StackDirection> | undefined;
  gap?: ResponsiveValue<number> | undefined;
  align?: ResponsiveValue<StackAlign> | undefined;
  justify?: ResponsiveValue<StackJustify> | undefined;
  wrap?: ResponsiveValue<boolean> | undefined;
  style?: StackStyle | undefined;
};
