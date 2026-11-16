import type { CSSProperties, HTMLAttributes } from 'react';
import type { Tone } from '../../internal/types/appearance.js';
export type SpinnerStyle = CSSProperties & Partial<Record<'--bu-spinner-color' | '--bu-spinner-size', string>>;
export type SpinnerProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'style' | 'role' | 'aria-hidden' | 'dangerouslySetInnerHTML'> & {
  size?: number | undefined;
  tone?: Tone | undefined;
  style?: SpinnerStyle | undefined;
} & (
  | { decorative: true; label?: never; showLabel?: never }
  | { decorative?: false | undefined; label: string; showLabel?: boolean | undefined }
);
