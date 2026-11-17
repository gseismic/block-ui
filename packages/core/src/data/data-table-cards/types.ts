import type { HTMLAttributes, ReactNode, Ref } from 'react';
import type { DataTableData, DataTableDataRow } from '../../internal/utils/data-table-data.js';

export type DataTableCardsProps<Row extends { readonly key: string } = DataTableDataRow> =
  DataTableData<Row> & Omit<HTMLAttributes<HTMLElement>, 'children' | 'dangerouslySetInnerHTML'> & {
    emptyCell?: ReactNode;
    emptyContent?: ReactNode;
    ref?: Ref<HTMLElement> | undefined;
  };
