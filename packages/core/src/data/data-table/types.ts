import type { ReactNode } from 'react';
import type { TableColumn, TableProps } from '../table/index.js';
import type { CollectionKeySource } from '../../internal/types/collection.js';

export type DataTableSort = { columnKey: string; direction: 'asc' | 'desc' };
export type DataTableColumn<Row> = TableColumn<Row> & { sortable?: boolean | undefined; sortLabel?: string | undefined };
type SortProps =
  | { sort?: undefined; defaultSort?: readonly DataTableSort[] | undefined }
  | ({ sort: readonly DataTableSort[]; defaultSort?: never } & ({ onSortChange: (sort: DataTableSort[]) => void } | { disabled: true }));
type SelectionProps =
  | { selectedKeys?: undefined; defaultSelectedKeys?: readonly string[] | undefined }
  | ({ selectedKeys: readonly string[]; defaultSelectedKeys?: never } & ({ onSelectionChange: (keys: string[]) => void } | { disabled: true }));
export type DataTableProps<Row extends object> = Omit<TableProps<Row>, 'columns' | 'renderHeader' | 'getKey'> & CollectionKeySource<Row> & SortProps & SelectionProps & {
  columns: readonly DataTableColumn<Row>[];
  sortMode?: 'manual' | undefined;
  multiSort?: boolean | undefined;
  onSortChange?: ((sort: DataTableSort[]) => void) | undefined;
  selectionMode?: 'none' | 'single' | 'multiple' | undefined;
  selectionScope?: 'preserve' | 'page' | undefined;
  onSelectionChange?: ((keys: string[]) => void) | undefined;
  isRowSelectable?: ((row: Row) => boolean) | undefined;
  getRowLabel?: ((row: Row) => string) | undefined;
  disabled?: boolean | undefined;
  loadState?: 'idle' | 'loading' | 'error' | undefined;
  errorContent?: ReactNode;
};
