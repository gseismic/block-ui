import { useState } from 'react';
import { Table, type TableProps, type TableColumn } from '../table/index.js';
import { Checkbox } from '../../forms/checkbox/index.js';
import { Button } from '../../actions/button/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import { assertStringKeys, collectionKeys } from '../../internal/utils/collection-keys.js';
import type { DataTableColumn, DataTableProps, DataTableSort } from './types.js';

/** 表头和选择只报告意图；数据顺序、请求和分页仍由宿主决定。 */
export function DataTable<Row extends object>({ rows, columns, getKey, sort, defaultSort, onSortChange, sortMode = 'manual', multiSort = false,
  selectedKeys, defaultSelectedKeys, onSelectionChange, selectionMode = 'none', selectionScope = 'preserve', isRowSelectable, getRowLabel,
  disabled = false, loadState = 'idle', errorContent = '载入失败，请重试。', emptyContent = '没有符合条件的记录。', getRowProps, className, ...table }: DataTableProps<Row>) {
  const keys = collectionKeys(rows, getKey, 'DataTable.rows');
  const [internalSort, setSort] = useState<readonly DataTableSort[]>(defaultSort ?? []), [internalSelection, setSelection] = useState<readonly string[]>(defaultSelectedKeys ?? []);
  const ordering = sort ?? internalSort, selected = selectedKeys ?? internalSelection;
  if (sort !== undefined && defaultSort !== undefined || selectedKeys !== undefined && defaultSelectedKeys !== undefined) throw new TypeError('DataTable 不能混合受控和默认状态。');
  if (!disabled && (sort !== undefined && !onSortChange || selectedKeys !== undefined && !onSelectionChange)) throw new TypeError('DataTable 受控状态需要对应回调或 disabled。');
  if (sortMode !== 'manual' || !['none', 'single', 'multiple'].includes(selectionMode) || !['preserve', 'page'].includes(selectionScope) || !['idle', 'loading', 'error'].includes(loadState)) throw new TypeError('DataTable 模式无效。');
  assertStringKeys(selected, 'DataTable.selectedKeys');
  if (selectionMode === 'single' && selected.length > 1) throw new RangeError('DataTable 单选最多一个 key。');
  const sortKeys = new Set<string>();
  for (const item of ordering) {
    if (sortKeys.has(item.columnKey) || !columns.some(column => column.key === item.columnKey && column.sortable) || !['asc', 'desc'].includes(item.direction)) throw new TypeError('DataTable 排序列、方向或重复项无效。');
    sortKeys.add(item.columnKey);
  }
  if (!multiSort && ordering.length > 1) throw new RangeError('多列排序需显式设置 multiSort。');
  if (columns.some(column => column.key === '__bu_selection__')) throw new TypeError('DataTable 的 __bu_selection__ 为保留列键。');
  const selectable = keys.filter((_, index) => !isRowSelectable || isRowSelectable(rows[index]!));
  const selectedSet = new Set(selected), selectedCount = selectable.filter(key => selectedSet.has(key)).length;
  const select = (next: string[]) => { if (disabled) return; if (selectedKeys === undefined) setSelection(next); onSelectionChange?.(next); };
  const baseSelection = () => selectionScope === 'preserve' ? [...selected] : selected.filter(key => keys.includes(key));
  const rendered: DataTableColumn<Row>[] = columns.map(column => {
    const active = ordering.find(item => item.columnKey === column.key), primary = ordering[0]?.columnKey === column.key;
    return { ...column, headerProps: { ...column.headerProps, 'aria-sort': column.sortable ? (primary ? active?.direction === 'asc' ? 'ascending' : 'descending' : 'none') : undefined } };
  });
  if (selectionMode !== 'none') rendered.unshift({
    key: '__bu_selection__', title: '选择', align: 'center',
    headerProps: { className: 'bu-data-table__selection-heading' },
    renderCell: (row, index) => {
      const key = keys[index]!, allowed = !disabled && (!isRowSelectable || isRowSelectable(row));
      return <Checkbox className="bu-data-table__selection" controlSize="sm"
        label={`选择 ${getRowLabel?.(row) ?? key}`} checked={selectedSet.has(key)} disabled={!allowed} onChange={event => {
          const checked = event.currentTarget.checked;
          if (selectionMode === 'single') {
            select(checked ? [key] : []);
            return;
          }
          const remaining = baseSelection().filter(item => item !== key);
          select(checked ? [...remaining, key] : remaining);
        }} />;
    },
  });
  const tableProps = { ...table, getKey, rows, columns: rendered, className: classNames('bu-data-table', className), 'aria-busy': loadState === 'loading' || undefined,
    emptyContent: loadState === 'loading' ? '正在载入记录…' : loadState === 'error' ? errorContent : emptyContent,
    getRowProps: (row: Row, index: number) => ({ ...getRowProps?.(row, index), 'data-selected': selectedSet.has(keys[index]!) || undefined }),
    renderHeader: (column: TableColumn<Row>) => {
      if (column.key === '__bu_selection__') return selectionMode === 'multiple' ? <Checkbox className="bu-data-table__selection" controlSize="sm"
        label="选择本页可选行" checked={selectable.length > 0 && selectedCount === selectable.length}
        indeterminate={selectedCount > 0 && selectedCount < selectable.length} disabled={disabled || !selectable.length} onChange={event => {
          const remaining = baseSelection().filter(key => !selectable.includes(key)); select(event.currentTarget.checked ? [...remaining, ...selectable] : remaining);
        }} /> : '选择';
      const configured = columns.find(item => item.key === column.key)!;
      if (!configured.sortable) return column.title;
      const active = ordering.find(item => item.columnKey === column.key);
      return <Button className="bu-data-table__sort" variant="ghost" disabled={disabled} data-sorted={active ? '' : undefined}
        icon={active?.direction === 'asc' ? '↑' : active ? '↓' : '↕'} iconPosition="end"
        aria-label={configured.sortLabel ?? (typeof column.title === 'string' ? `按${column.title}排序` : `按${column.key}排序`)} onClick={() => {
        const direction = !active ? 'asc' : active.direction === 'asc' ? 'desc' : null;
        const next = multiSort ? ordering.filter(item => item.columnKey !== column.key) : [];
        if (direction) next.push({ columnKey: column.key, direction });
        if (sort === undefined) setSort(next); onSortChange?.(next);
      }}>{column.title}</Button>;
    },
  } as TableProps<Row>;
  return <Table<Row> key="table" {...tableProps} />;
}
