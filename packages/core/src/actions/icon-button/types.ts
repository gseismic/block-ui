import type { ReactNode } from 'react';
import type { ButtonProps, ButtonStyle } from '../button/index.js';

export type IconButtonStyle = ButtonStyle & { '--bu-icon-button-size'?: string | undefined };

/** 图形由宿主提供；aria-label 必填，原生属性/事件/ref 与 Button 一致。 */
export type IconButtonProps = Omit<ButtonProps,
  'children' | 'icon' | 'iconPosition' | 'fullWidth' | 'loadingLabel' | 'style' | 'aria-label'> & {
  'aria-label': string;
  icon: ReactNode;
  shape?: 'square' | 'circle' | undefined;
  style?: IconButtonStyle | undefined;
};
