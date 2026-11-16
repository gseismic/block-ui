import type { CSSProperties, HTMLAttributes } from 'react';
import type { ControlSize } from '../../internal/types/appearance.js';

export type PaginationLabels = {
  previous: string;
  next: string;
  page: (page: number) => string;
  total: (total: number, start: number, end: number) => string;
  empty: string;
  outOfRange: (page: number, pageCount: number) => string;
  pageSize: string;
};
export type PaginationStyle = CSSProperties & Partial<Record<
  `--bu-pagination-${'gap' | 'fg' | 'active-bg' | 'active-fg'}`, string
>>;
type IntentProps = { onPageChange: (page: number) => void } | { disabled: true; onPageChange?: ((page: number) => void) | undefined };
type PageSizeProps =
  | { pageSizeOptions?: undefined; onPageSizeChange?: never }
  | ({ pageSizeOptions: readonly number[] } & (
      | { onPageSizeChange: (size: number) => void }
      | { disabled: true; onPageSizeChange?: ((size: number) => void) | undefined }
    ));
export type PaginationProps = Omit<HTMLAttributes<HTMLElement>, 'children' | 'style' | 'dangerouslySetInnerHTML'> & IntentProps & PageSizeProps & {
  page: number;
  pageSize: number;
  total: number;
  label?: string | undefined;
  labels?: Partial<PaginationLabels> | undefined;
  siblingCount?: number | undefined;
  showTotal?: boolean | undefined;
  variant?: 'numbered' | 'prev-next' | undefined;
  size?: ControlSize | undefined;
  disabled?: boolean | undefined;
  style?: PaginationStyle | undefined;
};
