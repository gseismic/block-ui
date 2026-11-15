import type { ChangeEventHandler, CSSProperties, TextareaHTMLAttributes } from 'react';
import type { ControlSize, SurfaceVariables } from '../../internal/types/appearance.js';

export type TextareaStyle = CSSProperties & SurfaceVariables<'textarea'>;
type ValueProps =
  | { value?: undefined; defaultValue?: string | undefined }
  | ({ value: string; defaultValue?: never } & (
      | { onChange: ChangeEventHandler<HTMLTextAreaElement>; readOnly?: boolean | undefined }
      | { readOnly: true }
      | { disabled: true }
    ));
export type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'defaultValue' | 'style' | 'children' | 'dangerouslySetInnerHTML'> & ValueProps & {
  variant?: 'outlined' | 'filled' | 'unstyled' | undefined;
  controlSize?: ControlSize | undefined;
  fullWidth?: boolean | undefined;
  invalid?: boolean | undefined;
  resize?: 'vertical' | 'none' | 'both' | undefined;
  autosize?: boolean | undefined;
  minRows?: number | undefined;
  maxRows?: number | undefined;
  style?: TextareaStyle | undefined;
};
