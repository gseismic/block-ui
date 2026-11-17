import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from 'react';
import type { DataTableProps } from '../../data/data-table/index.js';
import type { PageHeaderProps } from '../../navigation/page-header/index.js';
import type { PaginationProps } from '../../navigation/pagination/index.js';
import type { EmptyStateProps } from '../../feedback/empty-state/index.js';
import type { ErrorStateProps } from '../../feedback/error-state/index.js';

type TableBehavior<Props> = Props extends unknown ? Pick<Props, Extract<keyof Props,
  'rows' | 'columns' | 'getKey' | 'sort' | 'defaultSort' | 'onSortChange' | 'sortMode' | 'multiSort' |
  'selectedKeys' | 'defaultSelectedKeys' | 'onSelectionChange' | 'selectionMode' | 'selectionScope' | 'isRowSelectable' | 'getRowLabel' | 'disabled'>> : never;
type PageIntent = { onPageChange: (page: number) => void } | { disabled: true; onPageChange?: ((page: number) => void) | undefined };
type PageSizeIntent = { pageSizeOptions?: undefined; onPageSizeChange?: never } |
  ({ pageSizeOptions: readonly number[] } & ({ onPageSizeChange: (size: number) => void } | { disabled: true; onPageSizeChange?: ((size: number) => void) | undefined }));
type EmptyIntent = { emptyAction?: undefined; onEmptyAction?: EmptyStateProps['onAction'] } |
  { emptyAction: NonNullable<EmptyStateProps['action']>; onEmptyAction: NonNullable<EmptyStateProps['onAction']> };
type Part = 'header' | 'filters' | 'content' | 'pagination';
export type DataListPanelStyle = CSSProperties & Partial<Record<`--bu-data-list-panel-${'fg' | 'bg' | 'border' | 'radius' | 'gap' | 'padding'}`, string>>;
export type DataListPanelProps<Row extends object> = Omit<HTMLAttributes<HTMLElement>, 'children' | 'title' | 'style' | 'dangerouslySetInnerHTML'> & TableBehavior<DataTableProps<Row>> & PageIntent & PageSizeIntent & EmptyIntent & {
  title: string;
  subtitle?: string | undefined;
  headingLevel?: PageHeaderProps['headingLevel'];
  page: number;
  pageSize: number;
  total: number;
  disabled?: boolean | undefined;
  filters?: ReactNode;
  actions?: ReactNode;
  loadState?: 'idle' | 'loading' | 'error' | undefined;
  isRefreshing?: boolean | undefined;
  onRetry?: ErrorStateProps['onRetry'];
  errorMessage?: string | undefined;
  emptyTitle?: string | undefined;
  emptyDescription?: string | undefined;
  bordered?: boolean | undefined;
  toolbarPosition?: 'top' | 'bottom' | undefined;
  paginationPosition?: 'top' | 'bottom' | undefined;
  tableProps?: Pick<DataTableProps<Row>, 'caption' | 'getRowProps' | 'emptyCell' | 'density' | 'striped' | 'border' | 'stickyHeader' |
    'scrollable' | 'scrollLabel' | 'scrollRef' | 'scrollStyle' | 'ref' | 'style' | 'className' | 'partStyles' | 'partClassNames' | 'id' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'> | undefined;
  paginationProps?: Pick<PaginationProps, 'label' | 'labels' | 'siblingCount' | 'showTotal' | 'variant' | 'size' | 'className' | 'style'> | undefined;
  ref?: Ref<HTMLElement> | undefined;
  style?: DataListPanelStyle | undefined;
  partStyles?: Partial<Record<Part, CSSProperties>> | undefined;
  partClassNames?: Partial<Record<Part, string>> | undefined;
};
