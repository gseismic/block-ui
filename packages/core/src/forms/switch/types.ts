import type { ChangeEventHandler, CSSProperties, InputHTMLAttributes } from 'react';
import type { ControlSize, Tone } from '../../internal/types/appearance.js';

export type SwitchStyle = CSSProperties & Partial<Record<
  `--bu-switch-${'off-bg' | 'on-bg' | 'border' | 'thumb' | 'label' | 'focus' | 'radius'}`, string
>>;
type CheckedProps =
  | { checked?: undefined; defaultChecked?: boolean | undefined }
  | ({ checked: boolean; defaultChecked?: never } & (
      | { onChange: ChangeEventHandler<HTMLInputElement> }
      | { disabled: true }
    ));
export type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>,
  'type' | 'role' | 'checked' | 'defaultChecked' | 'value' | 'defaultValue' | 'style' | 'size' | 'children' | 'dangerouslySetInnerHTML' | 'readOnly' | 'aria-checked'> & CheckedProps & {
  label: string;
  value?: string | undefined;
  tone?: Tone | undefined;
  controlSize?: ControlSize | undefined;
  labelPosition?: 'start' | 'end' | undefined;
  showStateText?: boolean | undefined;
  stateText?: { on: string; off: string } | undefined;
  style?: SwitchStyle | undefined;
  'aria-checked'?: never;
};
