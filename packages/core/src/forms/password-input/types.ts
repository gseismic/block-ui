import type { CSSProperties, Ref } from 'react';
import type { InputProps, InputStyle } from '../input/index.js';
import type { IconButtonStyle } from '../../actions/icon-button/index.js';

type OmitInput<T> = T extends unknown ? Omit<T, 'type' | 'style' | 'className' | 'fullWidth' | 'dangerouslySetInnerHTML'> : never;
type VisibilityProps =
  | { visible?: undefined; defaultVisible?: boolean | undefined; onVisibleChange?: ((visible: boolean) => void) | undefined }
  | ({ visible: boolean; defaultVisible?: never } & (
      | { onVisibleChange: (visible: boolean) => void }
      | { disabled: true; onVisibleChange?: ((visible: boolean) => void) | undefined }
    ));

export type PasswordInputPart = 'input' | 'reveal';
export type PasswordInputStyle = CSSProperties & { '--bu-password-input-gap'?: string | undefined };

/** 值与原生属性指输入；className/style/ref 指布局根，inputRef 指实际输入。 */
export type PasswordInputProps = OmitInput<InputProps> & VisibilityProps & {
  revealLabel?: string | undefined;
  revealPlacement?: 'start' | 'end' | undefined;
  fullWidth?: boolean | undefined;
  inputRef?: Ref<HTMLInputElement> | undefined;
  className?: string | undefined;
  style?: PasswordInputStyle | undefined;
  partClassNames?: Partial<Record<PasswordInputPart, string>> | undefined;
  partStyles?: { input?: InputStyle; reveal?: IconButtonStyle } | undefined;
};
