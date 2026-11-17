import type { CSSProperties, InputHTMLAttributes } from 'react';
import type { ControlSize } from '../../internal/types/appearance.js';
import type { LocalDate } from '../../internal/utils/local-date.js';
import type { PopoverPlacement } from '../../overlay/popover/index.js';
export type { LocalDate } from '../../internal/utils/local-date.js';

export type DisabledDates = readonly LocalDate[] | ((date: LocalDate) => boolean);
export type DatePickerStyle = CSSProperties & Partial<Record<`--bu-date-picker-${'gap' | 'calendar-bg' | 'selected-bg'}`, string>>;
type ValueProps =
  | { value?: undefined; defaultValue?: LocalDate | null | undefined }
  | ({ value: LocalDate | null; defaultValue?: never } & ({ onValueChange: (value: LocalDate | null) => void } | { readOnly: true } | { disabled: true }));
export type DatePickerProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'style' | 'children' | 'onChange' | 'dangerouslySetInnerHTML' | 'size' | 'checked' | 'defaultChecked'> & ValueProps & {
  label: string;
  locale: string;
  onValueChange?: ((value: LocalDate | null) => void) | undefined;
  onInvalidDraft?: ((draft: string) => void) | undefined;
  min?: LocalDate | undefined;
  max?: LocalDate | undefined;
  disabledDates?: DisabledDates | undefined;
  referenceDate?: LocalDate | undefined;
  displayFormat?: 'locale' | 'iso' | undefined;
  weekStartsOn?: number | undefined;
  showWeekNumbers?: boolean | undefined;
  controlSize?: ControlSize | undefined;
  placement?: PopoverPlacement | undefined;
  invalid?: boolean | undefined;
  style?: DatePickerStyle | undefined;
};
