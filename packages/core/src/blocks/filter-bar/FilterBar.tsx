import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { SearchField } from '../../forms/search-field/index.js';
import { Tag } from '../../content/tag/index.js';
import { Button } from '../../actions/button/index.js';
import { collectionKeys } from '../../internal/utils/collection-keys.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { FilterBarProps } from './types.js';

/** 只报告搜索和条件变更意图，不持有第二份查询或字段状态。 */
export const FilterBar = forwardRef<HTMLElement, FilterBarProps>(function FilterBar(
  { query, onQueryChange, onSearch, activeFilters = [], onRemoveFilter, onClear, label = '筛选条件', searchLabel = '搜索', clearLabel = '清空条件',
    filters, actions, layout = 'wrap', showActiveTags = true, clearVariant = 'ghost', loading = false, disabled = false,
    searchProps, partStyles, partClassNames, className, ...native }, ref,
) {
  const root = useRef<HTMLElement>(null), input = useRef<HTMLInputElement>(null);
  const pendingFocus = useRef<{ button: HTMLButtonElement; index: number } | null>(null);
  useImperativeHandle(ref, () => root.current!, []);
  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    if (!pending || !root.current) return;
    const document = root.current.ownerDocument;
    if (document.activeElement !== document.body && document.activeElement !== pending.button) { pendingFocus.current = null; return; }
    // loading 等中间渲染不表示删除已完成，只有节点实际移除后才消费记录。
    if (pending.button.isConnected) return;
    pendingFocus.current = null;
    const buttons = Array.from(root.current.querySelectorAll<HTMLButtonElement>('.bu-filter-bar__tag button:not(:disabled)'));
    const target = buttons[Math.min(pending.index, buttons.length - 1)] ?? (input.current?.matches(':disabled') ? null : input.current) ?? root.current;
    target.focus();
  });
  const keys = collectionKeys(activeFilters, undefined, 'FilterBar.activeFilters');
  if (typeof query !== 'string' || typeof onQueryChange !== 'function' || typeof onSearch !== 'function') throw new TypeError('FilterBar 需要字符串 query 及查询、搜索回调。');
  if ([label, searchLabel, clearLabel].some(value => typeof value !== 'string' || !value.trim()) || activeFilters.some((item, index) => !keys[index]?.trim() || typeof item.label !== 'string' || !item.label.trim() || typeof item.displayValue !== 'string')) throw new TypeError('FilterBar 的名称和条件键必须非空，条件显示值必须是字符串。');
  if (!['inline', 'wrap'].includes(layout)) throw new TypeError('FilterBar.layout 无效。');
  return <section {...native} ref={root} tabIndex={native.tabIndex ?? -1} aria-label={native['aria-label'] ?? (native['aria-labelledby'] ? undefined : label)}
    className={classNames('bu-filter-bar', className)} data-layout={layout} aria-busy={loading || native['aria-busy']}
    onBlurCapture={event => {
      const pending = pendingFocus.current;
      if (pending?.button === event.target) {
        if (event.relatedTarget) pendingFocus.current = null;
        else queueMicrotask(() => {
          // 删除也可能触发无目标的 blur；提交后仍连接的节点才表示主动失焦。
          if (pendingFocus.current === pending && pending.button.isConnected && pending.button.ownerDocument.activeElement !== pending.button) pendingFocus.current = null;
        });
      }
      native.onBlurCapture?.(event);
    }}>
    <div className="bu-filter-bar__controls">
      <div className={classNames('bu-filter-bar__search', partClassNames?.search)} style={partStyles?.search}>
        <SearchField {...searchProps} aria-label={searchProps?.['aria-label'] ?? searchLabel} value={query} onValueChange={onQueryChange} onSearch={onSearch}
          loading={loading} disabled={disabled} inputRef={input} />
      </div>
      {filters != null && <div className={classNames('bu-filter-bar__filters', partClassNames?.filters)} style={partStyles?.filters}>{filters}</div>}
      {(actions != null || onClear) && <div className={classNames('bu-filter-bar__actions', partClassNames?.actions)} style={partStyles?.actions}>
        {actions}{onClear && <Button type="button" variant={clearVariant} disabled={disabled || (query.length === 0 && activeFilters.length === 0)} onClick={onClear}>{clearLabel}</Button>}
      </div>}
    </div>
    {showActiveTags && activeFilters.length > 0 && <ul aria-label="已生效条件" className={classNames('bu-filter-bar__active', partClassNames?.activeFilters)} style={partStyles?.activeFilters}>
      {activeFilters.map((item, index) => <li key={item.key}>{onRemoveFilter ? <Tag className="bu-filter-bar__tag" itemKey={item.key} disabled={disabled}
        removable removeLabel={`移除 ${item.label}：${item.displayValue}`} onRemove={(_, event) => {
          if (event.currentTarget.ownerDocument.activeElement === event.currentTarget) pendingFocus.current = { button: event.currentTarget, index };
          onRemoveFilter?.(item.key, event);
        }}>{item.label}：{item.displayValue}</Tag> : <Tag disabled={disabled}>{item.label}：{item.displayValue}</Tag>}</li>)}
    </ul>}
  </section>;
});
