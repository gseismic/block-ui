import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export type DividerStyle = CSSProperties & Partial<Record<
  `--bu-divider-${'color' | 'label-color' | 'thickness'}`, string
>>;
export type DividerProps = Omit<HTMLAttributes<HTMLElement>, 'children' | 'role' | 'tabIndex' | 'aria-orientation' | 'style' | 'dangerouslySetInnerHTML'> & {
  label?: ReactNode;
  orientation?: 'horizontal' | 'vertical' | undefined;
  tone?: 'muted' | 'default' | undefined;
  inset?: number | undefined;
  labelPosition?: 'start' | 'center' | 'end' | undefined;
  style?: DividerStyle | undefined;
  children?: never;
  role?: never;
  tabIndex?: never;
  'aria-orientation'?: never;
};
