import type { ChoiceCommonProps } from '../../internal/behavior/choice-types.js';
export type { ChoiceItem, ChoiceOpenReason } from '../../internal/behavior/choice-types.js';
type ValueProps =
  | { value?: undefined; defaultValue?: string | null | undefined }
  | ({ value: string | null; defaultValue?: never } & ({ onValueChange: (key: string | null) => void } | { disabled: true }));
export type ComboboxProps = ChoiceCommonProps & ValueProps & {
  onValueChange?: ((key: string | null) => void) | undefined;
  highlightMatch?: boolean | undefined;
};
