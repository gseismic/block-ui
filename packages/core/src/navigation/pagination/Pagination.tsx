import { forwardRef, useId, useRef } from 'react';
import { Button } from '../../actions/button/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { PaginationLabels, PaginationProps } from './types.js';

const defaultLabels: PaginationLabels = {
  previous: '上一页', next: '下一页', page: page => `第 ${page} 页`,
  total: (total, start, end) => `第 ${start}–${end} 条，共 ${total} 条`, empty: '暂无结果',
  outOfRange: (page, count) => `第 ${page} 页超出范围，共 ${count} 页`, pageSize: '每页条数',
};

/** 受控页码只发意图；有限窗口不随结果总数分配数组。 */
export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { page, pageSize, total, onPageChange, pageSizeOptions, onPageSizeChange, label = '分页', labels,
    siblingCount = 1, showTotal = true, variant = 'numbered', size, disabled = false, className, ...native }, ref,
) {
  const id = useId(), pointerSelection = useRef(false);
  for (const [name, number, minimum] of [['page', page, 1], ['pageSize', pageSize, 1], ['total', total, 0]] as const) {
    if (!Number.isSafeInteger(number) || number < minimum) throw new RangeError(`Pagination.${name} 必须是至少 ${minimum} 的安全整数。`);
  }
  if (!Number.isInteger(siblingCount) || siblingCount < 0 || siblingCount > 5) throw new RangeError('Pagination.siblingCount 必须是 0 至 5 的整数。');
  if (typeof label !== 'string' || !label.trim()) throw new TypeError('Pagination.label 必须是非空字符串。');
  if (!disabled && typeof onPageChange !== 'function') throw new TypeError('Pagination 需要 onPageChange 或 disabled。');
  if (!['numbered', 'prev-next'].includes(variant)) throw new TypeError('Pagination.variant 无效。');
  if (pageSizeOptions !== undefined) {
    if (!Array.isArray(pageSizeOptions) || !pageSizeOptions.length || new Set(pageSizeOptions).size !== pageSizeOptions.length || pageSizeOptions.some(number => !Number.isSafeInteger(number) || number < 1)) throw new RangeError('Pagination.pageSizeOptions 需要不重复的正安全整数。');
    if (!disabled && typeof onPageSizeChange !== 'function') throw new TypeError('Pagination.pageSizeOptions 需要 onPageSizeChange 或 disabled。');
  }
  const text = { ...defaultLabels };
  for (const key of Object.keys(defaultLabels) as (keyof PaginationLabels)[]) {
    if (labels?.[key] === undefined) continue;
    if (typeof labels[key] !== typeof defaultLabels[key]) throw new TypeError(`Pagination.labels.${key} 类型无效。`);
    Object.assign(text, { [key]: labels[key] });
  }
  const pageCount = Number((BigInt(total) + BigInt(pageSize) - 1n) / BigInt(pageSize));
  const valid = total > 0 && page <= pageCount;
  const start = valid ? (page - 1) * pageSize + 1 : 0;
  const end = valid ? start - 1 + Math.min(pageSize, total - start + 1) : 0;
  const center = Math.min(page, pageCount), numbers = new Set<number>();
  if (pageCount) {
    numbers.add(1); numbers.add(pageCount);
    for (let number = Math.max(1, center - siblingCount); number <= Math.min(pageCount, center + siblingCount); number++) numbers.add(number);
  }
  const pages = [...numbers].sort((a, b) => a - b);
  const visible: (number | string)[] = [];
  for (const [index, number] of pages.entries()) {
    const previous = pages[index - 1];
    if (previous !== undefined && number - previous === 2) visible.push(previous + 1);
    else if (previous !== undefined && number - previous > 2) visible.push(`gap-${number}`);
    visible.push(number);
  }
  function request(next: number) { if (!disabled && next >= 1 && next <= pageCount && next !== page) onPageChange?.(next); }
  return <nav {...native} ref={ref} aria-label={native['aria-label'] ?? label} className={classNames('bu-pagination', className)}>
    <ol className="bu-pagination__pages">
      <li><Button type="button" variant="outline" size={size} disabled={disabled || !total || page <= 1}
        onClick={() => request(Math.min(page - 1, pageCount))}>{text.previous}</Button></li>
      {variant === 'numbered' && visible.map(number => typeof number === 'number'
        ? <li key={number}><Button type="button" variant="outline" size={size} aria-label={text.page(number)}
            aria-current={valid && page === number ? 'page' : undefined} disabled={disabled}
            onClick={() => request(number)}>{number}</Button></li>
        : <li className="bu-pagination__gap" key={number} aria-hidden="true">…</li>)}
      <li><Button type="button" variant="outline" size={size} disabled={disabled || !total || page >= pageCount}
        onClick={() => request(page + 1)}>{text.next}</Button></li>
    </ol>
    {total === 0 ? <p className="bu-pagination__summary">{text.empty}</p>
      : !valid ? <p className="bu-pagination__summary">{text.outOfRange(page, pageCount)}</p>
      : showTotal && <p className="bu-pagination__summary">{text.total(total, start, end)}</p>}
    {pageSizeOptions && <div className="bu-pagination__size"><label htmlFor={id}>{text.pageSize}</label>
      <select id={id} value={pageSize} disabled={disabled}
        onPointerDown={() => { pointerSelection.current = true; }}
        onKeyDown={() => { pointerSelection.current = false; }}
        onBlur={() => { pointerSelection.current = false; }} onChange={event => {
        const select = event.currentTarget, fromPointer = pointerSelection.current;
        pointerSelection.current = false;
        const next = Number(event.currentTarget.value);
        if (!disabled && next !== pageSize) onPageSizeChange?.(next);
        if (fromPointer && select.ownerDocument.activeElement === select) select.blur();
      }}>
        {!pageSizeOptions.includes(pageSize) && <option value={pageSize}>{pageSize}</option>}
        {pageSizeOptions.map(number => <option key={number} value={number}>{number}</option>)}
      </select></div>}
  </nav>;
});
