import type { CSSProperties } from 'react';
import type { ImageProps } from '../image/index.js';

export type AvatarStyle = CSSProperties & Partial<Record<`--bu-avatar-${'bg' | 'fg'}`, string>>;
export type AvatarProps = Omit<ImageProps,
  'src' | 'alt' | 'width' | 'height' | 'aspectRatio' | 'fit' | 'fallback' | 'style' | 'role' | 'aria-label' | 'aria-labelledby' | 'aria-hidden'> & {
  name: string;
  src?: string | undefined;
  size?: number | undefined;
  shape?: 'circle' | 'square' | undefined;
  decorative?: boolean | undefined;
  style?: AvatarStyle | undefined;
  role?: never;
  'aria-label'?: never;
  'aria-labelledby'?: never;
  'aria-hidden'?: never;
};
