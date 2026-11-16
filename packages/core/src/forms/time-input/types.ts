import type { ChangeEventHandler, CSSProperties, InputHTMLAttributes } from 'react';
import type { ControlSize, SurfaceVariables } from '../../internal/types/appearance.js';
export type LocalTime = `${number}:${number}` | `${number}:${number}:${number}`;
export type TimeInputStyle = CSSProperties & SurfaceVariables<'time-input'>;
type NativeProps = Omit<InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'style' | 'children' | 'dangerouslySetInnerHTML' | 'checked' | 'defaultChecked'>;
type ValueProps =
  | { value?: undefined; defaultValue?: LocalTime | '' | undefined }
  | ({ value: LocalTime | ''; defaultValue?: never } & (
      | { onChange: ChangeEventHandler<HTMLInputElement> }
      | { readOnly: true }
      | { disabled: true }
    ));
export type TimeInputProps = NativeProps & ValueProps & {
  min?: LocalTime | undefined;
  max?: LocalTime | undefined;
  stepSeconds?: number | undefined;
  allowOvernight?: boolean | undefined;
  variant?: 'outlined' | 'filled' | 'unstyled' | undefined;
  controlSize?: ControlSize | undefined;
  fullWidth?: boolean | undefined;
  invalid?: boolean | undefined;
  style?: TimeInputStyle | undefined;
};
