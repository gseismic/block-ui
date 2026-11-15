import type { CSSProperties, HTMLAttributes } from 'react';

export type HeadingStyle = CSSProperties & { '--bu-heading-fg'?: string | undefined };

/** level 决定原生标签，scale 只决定视觉字号。 */
export type HeadingProps = Omit<HTMLAttributes<HTMLHeadingElement>, 'style' | 'align' | 'dangerouslySetInnerHTML'> & {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  scale?: 'section' | 'page' | undefined;
  weight?: 'regular' | 'medium' | 'semibold' | 'bold' | undefined;
  truncate?: boolean | undefined;
  align?: 'start' | 'center' | 'end' | undefined;
  style?: HeadingStyle | undefined;
};
