import type { CSSProperties, InputHTMLAttributes, Ref } from 'react';
import type { ControlSize } from '../types/appearance.js';
import type { OpenStateProps } from './use-open-state.js';
import type { LayerPlacement } from './use-anchored-layer.js';

export type ChoiceItem = { key: string; label: string; disabled?: boolean | undefined; description?: string | undefined };
export type ChoiceOpenReason = 'input' | 'selection' | 'reset' | 'trigger' | 'escape' | 'outside' | 'focus-out' | 'content';
type QueryProps =
  | { query?: undefined; defaultQuery?: string | undefined }
  | ({ query: string; defaultQuery?: never } & ({ onQueryChange: (query: string) => void } | { disabled: true }));
export type ChoiceCommonProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'children' | 'dangerouslySetInnerHTML' | 'type' | 'checked' | 'defaultChecked' | 'value' | 'defaultValue' | 'onChange' | 'size' | 'style' | 'readOnly' | 'role' | 'aria-expanded' | 'aria-controls' | 'aria-autocomplete' | 'aria-haspopup' | 'aria-activedescendant'> & QueryProps & OpenStateProps<ChoiceOpenReason> & {
  label: string;
  items: readonly ChoiceItem[];
  onQueryChange?: ((query: string) => void) | undefined;
  filter?: 'contains' | 'none' | undefined;
  loadState?: 'idle' | 'loading' | 'error' | undefined;
  emptyText?: string | undefined;
  errorText?: string | undefined;
  allowClear?: boolean | undefined;
  maxMenuHeight?: number | undefined;
  placement?: LayerPlacement | undefined;
  controlSize?: ControlSize | undefined;
  ref?: Ref<HTMLInputElement> | undefined;
  style?: CSSProperties | undefined;
};
