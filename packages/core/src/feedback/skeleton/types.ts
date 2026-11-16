import type { CSSProperties, HTMLAttributes } from 'react';
export type SkeletonStyle = CSSProperties & Partial<Record<`--bu-skeleton-${'bg' | 'radius' | 'gap' | 'line-height'}`, string>>;
export type SkeletonProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'style' | 'role' | 'aria-hidden' | 'tabIndex' | 'dangerouslySetInnerHTML'> & {
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  animated?: boolean | undefined;
  style?: SkeletonStyle | undefined;
} & (
  | { shape?: 'text' | undefined; lines?: number | undefined }
  | { shape: 'rect' | 'circle'; lines?: never }
);
