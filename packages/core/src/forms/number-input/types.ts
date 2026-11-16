import type { CSSProperties, InputHTMLAttributes, Ref } from 'react';
import type { InputProps, InputStyle } from '../input/index.js';
import type { ButtonStyle } from '../../actions/button/index.js';

/** 普通十进制记法；最多1000字符，运行时拒绝指数、NaN及Infinity。 */
export type DecimalString = string;
export type NumberInputInvalidReason = 'syntax' | 'required' | 'min' | 'max' | 'step';
export type NumberInputStyle = CSSProperties & { '--bu-number-input-gap'?: string | undefined };
export type NumberInputPart = 'input' | 'decrement' | 'increment';
type NativeProps = Omit<InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step' | 'inputMode' | 'children' | 'dangerouslySetInnerHTML' | 'style' | 'checked' | 'defaultChecked'>;
type ValueProps =
  | { value?: undefined; defaultValue?: DecimalString | null | undefined }
  | ({ value: DecimalString | null; defaultValue?: never } & (
      | { onValueChange: (value: DecimalString | null) => void }
      | { readOnly: true }
      | { disabled: true }
    ));

export type NumberInputProps = NativeProps & ValueProps & {
  onValueChange?: ((value: DecimalString | null) => void) | undefined;
  onDraftChange?: ((text: string) => void) | undefined;
  onInvalidDraft?: ((text: string, reason: NumberInputInvalidReason) => void) | undefined;
  min?: DecimalString | undefined;
  max?: DecimalString | undefined;
  step?: DecimalString | undefined;
  showSteppers?: boolean | undefined;
  decrementLabel?: string | undefined;
  incrementLabel?: string | undefined;
  grouping?: boolean | undefined;
  fractionDigits?: number | undefined;
  controlSize?: InputProps['controlSize'];
  variant?: InputProps['variant'];
  invalid?: boolean | undefined;
  fullWidth?: boolean | undefined;
  inputRef?: Ref<HTMLInputElement> | undefined;
  style?: NumberInputStyle | undefined;
  partClassNames?: Partial<Record<NumberInputPart, string>> | undefined;
  partStyles?: { input?: InputStyle; decrement?: ButtonStyle; increment?: ButtonStyle } | undefined;
};
