import type { ChangeEventHandler, CSSProperties, SelectHTMLAttributes } from 'react';
import type { ControlSize, SurfaceVariables } from '../../internal/types/appearance.js';

export type SelectItem = { key: string; label: string; disabled?: boolean | undefined };
export type SelectStyle = CSSProperties & SurfaceVariables<'select'>;
type ValueProps =
  | { value?: undefined; defaultValue?: string | undefined }
  | ({ value: string; defaultValue?: never } & (
      | { onChange: ChangeEventHandler<HTMLSelectElement> }
      | { disabled: true }
    ));

/** 原生单选；空字符串保留为空项，size仍表示可见选项数。 */
export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>,
  'value' | 'defaultValue' | 'children' | 'dangerouslySetInnerHTML' | 'multiple' | 'style'> & ValueProps & {
  items: readonly SelectItem[];
  placeholder?: string | undefined;
  multiple?: never;
  variant?: 'outlined' | 'filled' | undefined;
  controlSize?: ControlSize | undefined;
  fullWidth?: boolean | undefined;
  invalid?: boolean | undefined;
  style?: SelectStyle | undefined;
};
