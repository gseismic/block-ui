import type { ReactNode } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import { collectionKeys } from '../../internal/utils/collection-keys.js';
import type { TableColumn, TablePart, TableProps } from './types.js';

function cellContent<Row extends object>(row: Row, column: TableColumn<Row>, index: number, empty: ReactNode): ReactNode {
  if (column.renderCell) return column.renderCell(row, index);
  if (column.field === undefined) return null;
  const value = row[column.field];
  if (value === null || value === undefined) return empty;
  if (typeof value === 'string' || typeof value === 'bigint') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'boolean') return String(value);
  throw new TypeError(`Table列“${column.key}”包含非基础值，请使用renderCell明确绘制。`);
}

/** 原生展示表格，排序、选择和数据请求交给宿主或组合层。 */
export function Table<Row extends object>({ rows, columns, getKey, caption, renderHeader, getRowProps,
  emptyCell = '—', emptyContent, density, striped = false, border = 'horizontal', stickyHeader = false,
  scrollable = true, scrollLabel = '表格滚动区域', scrollRef, scrollStyle, ref, style, className, partClassNames, partStyles, ...native }: TableProps<Row>) {
  const rowKeys = collectionKeys(rows, getKey, 'Table.rows'), columnKeys = collectionKeys(columns, undefined, 'Table.columns');
  if (!columns.length) throw new TypeError('Table.columns至少需要一列。');
  if (!['none', 'horizontal', 'all'].includes(border) || (density !== undefined && !['compact', 'comfortable'].includes(density))) throw new TypeError('Table的边框或密度无效。');
  if (scrollable && (typeof scrollLabel !== 'string' || !scrollLabel.trim())) throw new TypeError('Table.scrollLabel必须是非空字符串。');
  for (const column of columns) if (column.align !== undefined && !['start', 'center', 'end'].includes(column.align)) throw new TypeError('Table列对齐方式无效。');
  const part = (name: TablePart) => ({ className: classNames(`bu-table__${name}`, partClassNames?.[name]), style: partStyles?.[name] });
  return <div ref={scrollRef} className={classNames('bu-table-scroll', partClassNames?.scroll)} data-scrollable={scrollable || undefined}
    role={scrollable ? 'region' : undefined} aria-label={scrollable ? scrollLabel : undefined} tabIndex={scrollable ? 0 : undefined} style={{ ...partStyles?.scroll, ...scrollStyle }}>
    <table {...native} ref={ref} className={classNames('bu-table', className)} data-bu-density={density} data-striped={striped || undefined}
      data-border={border} data-sticky-header={stickyHeader || undefined} style={style}>
      {caption !== undefined && <caption {...part('caption')}>{caption}</caption>}
      <colgroup>{columns.map((column, index) => <col key={columnKeys[index]} style={{ width: column.width }} />)}</colgroup>
      <thead {...part('header')}><tr>{columns.map((column, index) => <th {...column.headerProps} key={columnKeys[index]} scope="col"
        className={classNames('bu-table__cell', partClassNames?.cell, column.headerProps?.className)} data-wrap={column.wrap ?? true}
        style={{ textAlign: column.align ?? 'start', ...partStyles?.cell, ...column.headerProps?.style }}>{renderHeader ? renderHeader(column, index) : column.title}</th>)}</tr></thead>
      <tbody {...part('body')}>{rows.map((row, rowIndex) => {
        const rowProps = getRowProps?.(row, rowIndex);
        return <tr {...rowProps} key={rowKeys[rowIndex]} className={classNames('bu-table__row', partClassNames?.row, rowProps?.className)} style={{ ...partStyles?.row, ...rowProps?.style }}>
          {columns.map((column, index) => {
            const Cell = column.rowHeader ? 'th' : 'td';
            return <Cell {...part('cell')} key={columnKeys[index]} scope={column.rowHeader ? 'row' : undefined} data-wrap={column.wrap ?? true}
              style={{ textAlign: column.align ?? 'start', ...partStyles?.cell }}>{cellContent(row, column, rowIndex, emptyCell)}</Cell>;
          })}
        </tr>;
      })}{!rows.length && emptyContent !== undefined && <tr><td {...part('cell')} colSpan={columns.length}>{emptyContent}</td></tr>}</tbody>
    </table>
  </div>;
}
