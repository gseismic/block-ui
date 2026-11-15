import type { CSSProperties, HTMLAttributes } from 'react';

export type TextStyle = CSSProperties & { '--bu-text-fg'?: string | undefined };

/** 语义标签与视觉独立；截行只影响显示，不裁剪 children。 */
export type TextProps = Omit<HTMLAttributes<HTMLElement>, 'style' | 'dangerouslySetInnerHTML'> & {
  as?: 'span' | 'p' | undefined;
  size?: 'caption' | 'body' | 'lead' | undefined;
  tone?: 'default' | 'muted' | 'danger' | undefined;
  weight?: 'regular' | 'medium' | 'semibold' | 'bold' | undefined;
  wrap?: boolean | undefined;
  lineClamp?: number | undefined;
  style?: TextStyle | undefined;
};
