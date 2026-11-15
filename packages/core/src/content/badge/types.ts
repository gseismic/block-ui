import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import type { ControlSize, Tone } from '../../internal/types/appearance.js';
export type { Tone } from '../../internal/types/appearance.js';

export type BadgeStyle = CSSProperties & Partial<Record<`--bu-badge-${'fg' | 'bg' | 'border' | 'radius'}`, string>>;
export type BadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'style' | 'dangerouslySetInnerHTML'> & {
  tone?: Tone | undefined;
  variant?: 'soft' | 'solid' | 'outline' | undefined;
  size?: ControlSize | undefined;
  maxCount?: number | undefined;
  showZero?: boolean | undefined;
  style?: BadgeStyle | undefined;
} & (
  | { text?: ReactNode; count?: undefined }
  | { count?: number | undefined; text?: undefined }
);
