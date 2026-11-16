import type { CSSProperties, FieldsetHTMLAttributes } from 'react';
import type { ControlSize } from '../../internal/types/appearance.js';

export type RadioGroupItem = { key: string; label: string; disabled?: boolean | undefined };
export type RadioGroupStyle = CSSProperties & Partial<Record<
  `--bu-radio-group-${'gap' | 'accent' | 'fg' | 'bg' | 'border' | 'radius' | 'focus' | 'selected-bg'}`, string
>>;
type ValueProps =
  | { value?: undefined; defaultValue?: string | null | undefined }
  | ({ value: string | null; defaultValue?: never } & (
      | { onValueChange: (key: string) => void }
      | { disabled: true }
    ));
export type RadioGroupProps = Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'children' | 'style' | 'name' | 'dangerouslySetInnerHTML'> & ValueProps & {
  label: string;
  items: readonly RadioGroupItem[];
  name?: string | undefined;
  required?: boolean | undefined;
  onValueChange?: ((key: string) => void) | undefined;
  orientation?: 'vertical' | 'horizontal' | undefined;
  variant?: 'radio' | 'cards' | undefined;
  gap?: number | undefined;
  controlSize?: ControlSize | undefined;
  style?: RadioGroupStyle | undefined;
};
