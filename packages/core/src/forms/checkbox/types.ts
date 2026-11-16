import type { ChangeEventHandler, CSSProperties, InputHTMLAttributes } from 'react';
import type { ControlSize, Tone } from '../../internal/types/appearance.js';

export type CheckboxStyle = CSSProperties & Partial<Record<'--bu-checkbox-accent' | '--bu-checkbox-label' | '--bu-checkbox-focus', string>>;
type CheckedProps =
  | { checked?: undefined; defaultChecked?: boolean | undefined }
  | ({ checked: boolean; defaultChecked?: never } & (
      | { onChange: ChangeEventHandler<HTMLInputElement> }
      | { disabled: true }
    ));
export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>,
  'type' | 'children' | 'dangerouslySetInnerHTML' | 'checked' | 'defaultChecked' | 'value' | 'defaultValue' | 'size' | 'style' | 'readOnly' | 'aria-checked'> & CheckedProps & {
  label: string;
  'aria-checked'?: never;
  value?: string | undefined;
  indeterminate?: boolean | undefined;
  tone?: Tone | undefined;
  controlSize?: ControlSize | undefined;
  labelPosition?: 'start' | 'end' | undefined;
  style?: CheckboxStyle | undefined;
  inputStyle?: CSSProperties | undefined;
};
