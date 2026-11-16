import type { CSSProperties, HTMLAttributes } from 'react';
import type { ControlSize, Tone } from '../../internal/types/appearance.js';
export type ProgressStyle = CSSProperties & Partial<Record<`--bu-progress-${'color' | 'track' | 'radius'}`, string>>;
export type ProgressProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'style' | 'role' | 'aria-valuemin' | 'aria-valuemax' | 'aria-valuenow' | 'aria-valuetext' | 'dangerouslySetInnerHTML'> & {
  label: string;
  value: number | null;
  max?: number | undefined;
  valueText?: string | undefined;
  variant?: 'linear' | 'circular' | undefined;
  size?: ControlSize | undefined;
  tone?: Tone | undefined;
  showValue?: boolean | undefined;
  style?: ProgressStyle | undefined;
};
