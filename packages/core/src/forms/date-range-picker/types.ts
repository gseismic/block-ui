import type { CSSProperties, FieldsetHTMLAttributes } from 'react';
import type { DatePickerProps, LocalDate } from '../date-picker/index.js';

export type DateRange = { start: LocalDate | null; end: LocalDate | null };
type ValueProps =
  | { value?: undefined; defaultValue?: DateRange | undefined }
  | ({ value: DateRange; defaultValue?: never } & ({ onValueChange: (range: DateRange) => void } | { readOnly: true } | { disabled: true }));
export type DateRangePickerProps = Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'value' | 'defaultValue' | 'children' | 'style' | 'dangerouslySetInnerHTML' | 'onChange'> & ValueProps & Pick<DatePickerProps, 'locale' | 'min' | 'max' | 'disabledDates' | 'referenceDate' | 'controlSize' | 'displayFormat' | 'weekStartsOn' | 'showWeekNumbers'> & {
  label: string;
  startLabel?: string | undefined;
  endLabel?: string | undefined;
  separator?: string | undefined;
  layout?: 'inline' | 'stacked' | undefined;
  readOnly?: boolean | undefined;
  required?: boolean | undefined;
  onValueChange?: ((range: DateRange) => void) | undefined;
  onCommit?: ((range: {start: LocalDate; end: LocalDate}) => void) | undefined;
  nameStart?: string | undefined;
  nameEnd?: string | undefined;
  style?: CSSProperties | undefined;
};
