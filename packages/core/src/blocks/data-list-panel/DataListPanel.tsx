import { PageHeader } from '../../navigation/page-header/index.js';
import { DataTable, type DataTableProps } from '../../data/data-table/index.js';
import { Pagination, type PaginationProps } from '../../navigation/pagination/index.js';
import { EmptyState, type EmptyStateProps } from '../../feedback/empty-state/index.js';
import { ErrorState } from '../../feedback/error-state/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { DataListPanelProps } from './types.js';

/** rows 已由宿主筛选、排序和分页；表格始终挂载以保留内部选择。 */
export function DataListPanel<Row extends object>(props: DataListPanelProps<Row>) {
  const { title, subtitle, headingLevel = 2, rows, columns, getKey, sort, defaultSort, onSortChange, sortMode, multiSort,
    selectedKeys, defaultSelectedKeys, onSelectionChange, selectionMode, selectionScope, isRowSelectable, getRowLabel,
    page, pageSize, total, onPageChange, pageSizeOptions, onPageSizeChange, disabled = false, filters, actions,
    loadState = 'idle', isRefreshing = false, onRetry, errorMessage = '暂时无法载入，请稍后重试。', emptyTitle = '暂无结果', emptyDescription,
    emptyAction, onEmptyAction, bordered = true, toolbarPosition = 'top', paginationPosition = 'bottom', tableProps, paginationProps,
    partStyles, partClassNames, className, ...native } = props;
  if (!['idle', 'loading', 'error'].includes(loadState) || !['top', 'bottom'].includes(toolbarPosition) || !['top', 'bottom'].includes(paginationPosition)) throw new TypeError('DataListPanel 状态或区域位置无效。');
  // 即使当前没有结果，仍验证业务分页契约，避免错误输入被隐藏的状态掩盖。
  for (const [value, minimum] of [[page, 1], [pageSize, 1], [total, 0]] as const) if (!Number.isSafeInteger(value) || value < minimum) throw new RangeError('DataListPanel 分页值必须是有效安全整数。');
  if (!disabled && typeof onPageChange !== 'function') throw new TypeError('DataListPanel 需要 onPageChange 或 disabled。');
  if (!disabled && pageSizeOptions !== undefined && typeof onPageSizeChange !== 'function') throw new TypeError('DataListPanel 的页大小选项需要 onPageSizeChange 或 disabled。');
  if (emptyAction && typeof onEmptyAction !== 'function') throw new TypeError('DataListPanel 的空结果操作需要 onEmptyAction。');
  if (!disabled && (sort !== undefined && !onSortChange || selectedKeys !== undefined && !onSelectionChange)) throw new TypeError('DataListPanel 受控排序和选择需要对应回调或 disabled。');
  const refreshing = isRefreshing && loadState === 'idle', blocked = disabled || loadState !== 'idle' || refreshing;
  const stateHeadingLevel = Math.min(6, headingLevel + 1) as 1 | 2 | 3 | 4 | 5 | 6;
  const empty = { title: emptyTitle, description: emptyDescription, action: emptyAction, onAction: onEmptyAction, headingLevel: stateHeadingLevel } as EmptyStateProps;
  const table = { ...tableProps, rows: loadState === 'idle' ? rows : [], columns, getKey, sort, defaultSort, onSortChange, sortMode, multiSort,
    selectedKeys, defaultSelectedKeys, onSelectionChange, selectionMode, selectionScope, isRowSelectable, getRowLabel, disabled: blocked, loadState,
    caption: tableProps?.caption ?? title, scrollLabel: tableProps?.scrollLabel ?? `${title}表格区域`,
    emptyContent: <EmptyState {...empty} />, errorContent: <ErrorState title="载入失败" headingLevel={stateHeadingLevel} message={errorMessage} onRetry={onRetry} />,
  } as DataTableProps<Row>;
  const pagination = <div className={classNames('bu-data-list-panel__pagination', partClassNames?.pagination)} style={partStyles?.pagination}>
    <Pagination {...{ ...paginationProps, page, pageSize, total, onPageChange, pageSizeOptions, onPageSizeChange, disabled: blocked } as PaginationProps} />
  </div>;
  const toolbar = filters != null && <div className={classNames('bu-data-list-panel__filters', partClassNames?.filters)} style={partStyles?.filters}>{filters}</div>;
  return <section {...native} aria-label={native['aria-label'] ?? (native['aria-labelledby'] ? undefined : title)} aria-busy={loadState === 'loading' || refreshing || native['aria-busy']}
    className={classNames('bu-data-list-panel', className)} data-bordered={bordered || undefined}>
    <PageHeader title={title} subtitle={subtitle} headingLevel={headingLevel} actions={actions} className={partClassNames?.header} style={partStyles?.header} />
    {toolbarPosition === 'top' && toolbar}{paginationPosition === 'top' && pagination}
    <div className={classNames('bu-data-list-panel__content', partClassNames?.content)} style={partStyles?.content}>
      {refreshing && <p role="status" className="bu-data-list-panel__refresh">正在刷新，保留当前结果。</p>}
      <DataTable<Row> key="records" {...table} />
    </div>
    {paginationPosition === 'bottom' && pagination}{toolbarPosition === 'bottom' && toolbar}
  </section>;
}
