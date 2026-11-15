import type { CSSProperties, InputHTMLAttributes, Ref } from 'react';
import type { ButtonProps, ButtonStyle } from '../../actions/button/index.js';
import type { InputProps, InputStyle } from '../input/index.js';

type NativeSearchProps = Omit<InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'onChange' | 'onSearch' | 'type' | 'children' | 'style' | 'dangerouslySetInnerHTML'>;
type ValueProps =
  | { value?: undefined; defaultValue?: string | undefined }
  | ({ value: string; defaultValue?: never } & (
      | { onValueChange: (value: string) => void }
      | { readOnly: true }
      | { disabled: true }
    ));

export type SearchFieldPart = 'input' | 'submit' | 'clear';
export type SearchFieldStyle = CSSProperties & { '--bu-search-field-gap'?: string | undefined };

/** 原生属性指向输入框；className/style/ref 指向非 form 的布局根。 */
export type SearchFieldProps = NativeSearchProps & ValueProps & {
  onSearch: (query: string) => void;
  onValueChange?: ((value: string) => void) | undefined;
  submitLabel?: string | undefined;
  clearLabel?: string | undefined;
  allowClear?: boolean | undefined;
  disabled?: boolean | undefined;
  loading?: boolean | undefined;
  controlSize?: InputProps['controlSize'];
  variant?: InputProps['variant'];
  buttonVariant?: ButtonProps['variant'];
  fullWidth?: boolean | undefined;
  inputRef?: Ref<HTMLInputElement> | undefined;
  partClassNames?: Partial<Record<SearchFieldPart, string>> | undefined;
  partStyles?: { input?: InputStyle; submit?: ButtonStyle; clear?: ButtonStyle } | undefined;
  style?: SearchFieldStyle | undefined;
};
