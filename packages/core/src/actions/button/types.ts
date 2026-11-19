import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';
import type { ControlSize, SurfaceVariables, Tone } from '../../internal/types/appearance.js';

export type ButtonStyle = CSSProperties & SurfaceVariables<'button'>;

/** 键帽变体使用 block-ui/button/keycap.css。 */
export type ButtonVariant =
  | 'solid' | 'soft' | 'outline' | 'ghost'
  | 'keycap-classic' | 'keycap-retro' | 'keycap-rounded'
  | 'keycap-transparent' | 'keycap-rgb' | 'keycap-industrial';

/** 保留原生 button 行为；内容使用 children，业务执行交给 onClick。 */
export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'style' | 'dangerouslySetInnerHTML'> & {
  variant?: ButtonVariant | undefined;
  tone?: Tone | undefined;
  size?: ControlSize | undefined;
  fullWidth?: boolean | undefined;
  iconPosition?: 'start' | 'end' | undefined;
  icon?: ReactNode;
  loading?: boolean | undefined;
  loadingLabel?: string | undefined;
  style?: ButtonStyle | undefined;
};
