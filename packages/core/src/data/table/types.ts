import type { CSSProperties, HTMLAttributes, ReactNode, Ref, TableHTMLAttributes, ThHTMLAttributes } from 'react';
import type { CollectionKeySource } from '../../internal/types/collection.js';

export type TableColumn<Row> = {
  key: string;
  title: ReactNode;
  field?: keyof Row | undefined;
  renderCell?: ((row: Row, index: number) => ReactNode) | undefined;
  width?: CSSProperties['width'];
  align?: 'start' | 'center' | 'end' | undefined;
  wrap?: boolean | undefined;
  rowHeader?: boolean | undefined;
  headerProps?: Omit<ThHTMLAttributes<HTMLTableCellElement>, 'children' | 'dangerouslySetInnerHTML' | 'scope' | 'colSpan' | 'rowSpan'> | undefined;
};
export type TablePart = 'caption' | 'header' | 'body' | 'row' | 'cell' | 'scroll';
export type TableStyle = CSSProperties & Partial<Record<`--bu-table-${'fg' | 'bg' | 'border' | 'header-bg' | 'stripe-bg' | 'cell-padding'}`, string>>;
export type TableProps<Row extends object> = Omit<TableHTMLAttributes<HTMLTableElement>, 'children' | 'style' | 'border' | 'dangerouslySetInnerHTML'> & CollectionKeySource<Row> & {
  rows: readonly Row[];
  columns: readonly TableColumn<Row>[];
  caption?: ReactNode;
  renderHeader?: ((column: TableColumn<Row>, index: number) => ReactNode) | undefined;
  getRowProps?: ((row: Row, index: number) => Omit<HTMLAttributes<HTMLTableRowElement>, 'children' | 'dangerouslySetInnerHTML'>) | undefined;
  emptyCell?: ReactNode;
  emptyContent?: ReactNode;
  density?: 'compact' | 'comfortable' | undefined;
  striped?: boolean | undefined;
  border?: 'none' | 'horizontal' | 'all' | undefined;
  stickyHeader?: boolean | undefined;
  scrollable?: boolean | undefined;
  scrollLabel?: string | undefined;
  scrollRef?: Ref<HTMLDivElement> | undefined;
  scrollStyle?: CSSProperties | undefined;
  ref?: Ref<HTMLTableElement> | undefined;
  style?: TableStyle | undefined;
  partClassNames?: Partial<Record<TablePart, string>> | undefined;
  partStyles?: Partial<Record<TablePart, CSSProperties>> | undefined;
};
