import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export type CardPart = 'header' | 'body' | 'footer';
export type CardStyle = CSSProperties & Partial<Record<
  `--bu-card-${'fg' | 'bg' | 'border' | 'radius' | 'shadow' | 'padding'}`, string
>>;

/** 内容容器；操作由宿主传入，根 ref 指向原生 section。 */
export type CardProps = Omit<HTMLAttributes<HTMLElement>, 'title' | 'style' | 'dangerouslySetInnerHTML'> & {
  title?: string | undefined;
  description?: string | undefined;
  actions?: ReactNode;
  footer?: ReactNode;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  variant?: 'outlined' | 'filled' | 'elevated' | undefined;
  /** 每个内容区域的间距，非负有限 px；默认 16。 */
  padding?: number | undefined;
  partStyles?: Partial<Record<CardPart, CSSProperties>> | undefined;
  partClassNames?: Partial<Record<CardPart, string>> | undefined;
  style?: CardStyle | undefined;
};
