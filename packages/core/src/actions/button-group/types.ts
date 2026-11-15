import type { CSSProperties, HTMLAttributes, MouseEvent, ReactNode } from 'react';
import type { ButtonProps } from '../button/index.js';

export type ButtonGroupKey = string | number;
export type ButtonGroupAction = Omit<ButtonProps, 'children' | 'onClick' | 'loading' | 'fullWidth' | 'size'> & {
  key: ButtonGroupKey;
  label: ReactNode;
};
export type ButtonGroupStyle = CSSProperties & Partial<Record<
  '--bu-button-group-gap' | '--bu-button-group-radius', string
>>;

/** 普通 group，保留原生 Tab；动作由 key 与原生按钮事件交给宿主。 */
export type ButtonGroupProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'role' | 'style' | 'aria-label' | 'dangerouslySetInnerHTML'> & {
  label: string;
  actions: readonly ButtonGroupAction[];
  onAction?: ((key: ButtonGroupKey, event: MouseEvent<HTMLButtonElement>) => void) | undefined;
  pendingKey?: ButtonGroupKey | null | undefined;
  disabled?: boolean | undefined;
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** 仅用于松散组；连体组保持一行并局部滚动。 */
  wrap?: boolean | undefined;
  attached?: boolean | undefined;
  gap?: number | undefined;
  size?: ButtonProps['size'];
  style?: ButtonGroupStyle | undefined;
};
