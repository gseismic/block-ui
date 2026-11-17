import { classNames } from '../../internal/utils/class-names.js';
import type { DataTableCardsProps } from './types.js';

/** 按照数据协议的行、列顺序逐条呈现记录。 */
export function DataTableCards<Row extends { readonly key: string }>({
  caption, rows, columns, emptyCell = '—', emptyContent = '没有符合条件的记录。', className, ref, ...native
}: DataTableCardsProps<Row>) {
  return <figure {...native} ref={ref} className={classNames('bu-data-table-cards', className)}>
    {caption !== undefined && <figcaption className="bu-data-table-cards__caption">{caption}</figcaption>}
    {rows.length ? <ul className="bu-data-table-cards__items" role="list">
      {rows.map(row => <li key={row.key} className="bu-data-table-cards__item">
        <dl className="bu-data-table-cards__fields">
          {columns.map(column => {
            const value = Object.hasOwn(row, column.field) ? row[column.field] : undefined;
            return <div key={column.key} className="bu-data-table-cards__field">
              <dt>{column.title}</dt>
              <dd>{value == null ? emptyCell : String(value)}</dd>
            </div>;
          })}
        </dl>
      </li>)}
    </ul> : <div className="bu-data-table-cards__empty">{emptyContent}</div>}
  </figure>;
}
