import type { ChangeEventHandler, CSSProperties, InputHTMLAttributes } from 'react';
import type { ControlSize, SurfaceVariables } from '../../internal/types/appearance.js';

export type InputStyle = CSSProperties & SurfaceVariables<'input'>;
type NativeInputProps = Omit<InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'type' | 'style' | 'children' | 'checked' | 'defaultChecked'>;
type ValueProps =
  | { value?: undefined; defaultValue?: string | undefined }
  | ({ value: string; defaultValue?: never } & (
      | { onChange: ChangeEventHandler<HTMLInputElement>; readOnly?: boolean | undefined }
      | { readOnly: true }
      | { disabled: true }
    ));

/** 原生字符串输入；value/defaultValue 单一来源，受控可编辑输入要求 onChange。 */
export type InputProps = NativeInputProps & ValueProps & {
  type?: 'text' | 'email' | 'tel' | 'url' | 'search' | 'password' | undefined;
  variant?: 'outlined' | 'filled' | 'unstyled' | undefined;
  controlSize?: ControlSize | undefined;
  fullWidth?: boolean | undefined;
  invalid?: boolean | undefined;
  style?: InputStyle | undefined;
};
