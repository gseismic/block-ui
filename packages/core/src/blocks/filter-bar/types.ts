import type { CSSProperties, HTMLAttributes, MouseEvent, ReactNode } from 'react';
import type { SearchFieldProps } from '../../forms/search-field/index.js';
import type { ButtonProps } from '../../actions/button/index.js';

export type ActiveFilter = { key: string; label: string; displayValue: string };
export type FilterBarStyle = CSSProperties & Partial<Record<`--bu-filter-bar-${'gap' | 'fg' | 'bg' | 'padding'}`, string>>;
type Part = 'search' | 'filters' | 'activeFilters' | 'actions';
export type FilterBarProps = Omit<HTMLAttributes<HTMLElement>, 'children' | 'style' | 'onSearch' | 'dangerouslySetInnerHTML'> & {
  query: string;
  onQueryChange: (query: string) => void;
  onSearch: (query: string) => void;
  activeFilters?: readonly ActiveFilter[] | undefined;
  onRemoveFilter?: ((key: string, event: MouseEvent<HTMLButtonElement>) => void) | undefined;
  onClear?: ((event: MouseEvent<HTMLButtonElement>) => void) | undefined;
  label?: string | undefined;
  searchLabel?: string | undefined;
  clearLabel?: string | undefined;
  filters?: ReactNode;
  actions?: ReactNode;
  layout?: 'inline' | 'wrap' | undefined;
  showActiveTags?: boolean | undefined;
  clearVariant?: ButtonProps['variant'];
  loading?: boolean | undefined;
  disabled?: boolean | undefined;
  searchProps?: Omit<SearchFieldProps, 'value' | 'defaultValue' | 'onValueChange' | 'onSearch' | 'loading' | 'disabled' | 'inputRef'> | undefined;
  style?: FilterBarStyle | undefined;
  partStyles?: Partial<Record<Part, CSSProperties>> | undefined;
  partClassNames?: Partial<Record<Part, string>> | undefined;
};
