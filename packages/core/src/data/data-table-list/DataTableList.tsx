import type { HTMLAttributes, ReactNode } from 'react';
import type { DataTableData, DataTableDataRow } from '../../internal/utils/data-table-data.js';
import { classNames } from '../../internal/utils/class-names.js';

export type DataTableListProps<Row extends { readonly key: string } = DataTableDataRow> =
  DataTableData<Row> & Omit<HTMLAttributes<HTMLElement>, 'children' | 'dangerouslySetInnerHTML'> & {
    emptyCell?: ReactNode;
    emptyContent?: ReactNode;
  };

/** 连续阅读时突出首列，所有字段仍保留可见的列名。 */
export function DataTableList<Row extends { readonly key: string }>({
  rows, columns, caption, emptyCell = '—', emptyContent = '没有符合条件的记录。', className, ...native
}: DataTableListProps<Row>) {
  return <figure {...native} className={classNames('bu-data-table-list', className)}>
    {caption !== undefined && <figcaption>{caption}</figcaption>}
    {rows.length === 0 ? <div>{emptyContent}</div> :
      <ul role="list">{rows.map(row => <li key={row.key}>
        <dl>{columns.map(({ key, field, title }) => {
          const value = Object.hasOwn(row, field) ? row[field] : undefined;
          return <div key={key}><dt>{title}</dt><dd>{value == null ? emptyCell : String(value)}</dd></div>;
        })}</dl>
      </li>)}</ul>}
  </figure>;
}
