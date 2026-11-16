import type { ChangeEventHandler, CSSProperties, InputHTMLAttributes } from 'react';
import type { ControlSize, SurfaceVariables } from '../../internal/types/appearance.js';

/** 四位年 YYYY-MM-DD；真正日期（含闰年）由组件运行时校验。 */
export type LocalDate = `${number}-${number}-${number}`;
export type DateInputStyle = CSSProperties & SurfaceVariables<'date-input'>;
type NativeDateProps = Omit<InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'style' | 'children' | 'dangerouslySetInnerHTML' | 'checked' | 'defaultChecked'>;
type ValueProps =
  | { value?: undefined; defaultValue?: LocalDate | '' | undefined }
  | ({ value: LocalDate | ''; defaultValue?: never } & (
      | { onChange: ChangeEventHandler<HTMLInputElement>; readOnly?: boolean | undefined }
      | { readOnly: true }
      | { disabled: true }
    ));

export type DateInputProps = NativeDateProps & ValueProps & {
  min?: LocalDate | undefined;
  max?: LocalDate | undefined;
  step?: number | 'any' | undefined;
  variant?: 'outlined' | 'filled' | 'unstyled' | undefined;
  controlSize?: ControlSize | undefined;
  fullWidth?: boolean | undefined;
  invalid?: boolean | undefined;
  style?: DateInputStyle | undefined;
};
