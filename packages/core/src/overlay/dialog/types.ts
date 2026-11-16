import type { CSSProperties, HTMLAttributes, ReactNode, Ref, RefObject } from 'react';
import type { OpenStateProps } from '../../internal/behavior/use-open-state.js';

export type DialogOpenReason = 'escape' | 'outside' | 'close-button' | 'native';
export type DialogPart = 'panel' | 'header' | 'body' | 'footer' | 'overlay';
export type DialogStyle = CSSProperties & Partial<Record<`--bu-dialog-${'bg' | 'fg' | 'border' | 'radius' | 'width' | 'overlay'}`, string>>;
export type DialogProps = Omit<HTMLAttributes<HTMLDialogElement>, 'title' | 'children' | 'style' | 'dangerouslySetInnerHTML' | 'onChange' | 'onCancel' | 'onClose'> & OpenStateProps<DialogOpenReason> & {
  title: string;
  description?: string | undefined;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'full' | undefined;
  width?: number | string | undefined;
  closeLabel?: string | undefined;
  showCloseButton?: boolean | undefined;
  closeOnEscape?: boolean | undefined;
  closeOnOutside?: boolean | undefined;
  initialFocusRef?: RefObject<HTMLElement | null> | undefined;
  ref?: Ref<HTMLDialogElement> | undefined;
  style?: DialogStyle | undefined;
  partClassNames?: Partial<Record<Exclude<DialogPart, 'overlay'>, string>> | undefined;
  partStyles?: (Partial<Record<Exclude<DialogPart, 'overlay'>, CSSProperties>> & { overlay?: Pick<CSSProperties, 'backgroundColor'> | undefined }) | undefined;
};
