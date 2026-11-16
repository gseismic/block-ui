import type { ChoiceCommonProps } from '../../internal/behavior/choice-types.js';
export type { ChoiceItem, ChoiceOpenReason } from '../../internal/behavior/choice-types.js';
type SelectionProps =
  | { selectedKeys?: undefined; defaultSelectedKeys?: readonly string[] | undefined }
  | ({ selectedKeys: readonly string[]; defaultSelectedKeys?: never } & ({ onSelectionChange: (keys: string[]) => void } | { disabled: true }));
export type MultiSelectProps = ChoiceCommonProps & SelectionProps & {
  onSelectionChange?: ((keys: string[]) => void) | undefined;
  maxVisibleTags?: number | undefined;
};
