import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export type IconStyle = CSSProperties & {
  '--bu-icon-size'?: string | undefined;
  '--bu-icon-stroke-width'?: string | undefined;
};

/** children 应为非交互图形；label 省略时整个图形为装饰。 */
export type IconProps = Omit<HTMLAttributes<HTMLSpanElement>,
  'children' | 'style' | 'role' | 'aria-label' | 'aria-labelledby' | 'aria-hidden' | 'tabIndex' | 'dangerouslySetInnerHTML'> & {
  children: ReactNode;
  // JSX 会放过未知的连字符属性；显式 never 约束单一命名入口。
  'aria-label'?: never;
  'aria-labelledby'?: never;
  'aria-hidden'?: never;
  label?: string | undefined;
  size?: number | undefined;
  color?: string | undefined;
  strokeWidth?: number | undefined;
  style?: IconStyle | undefined;
};
