import { useId, useImperativeHandle, useRef } from 'react';
import { Input } from '../input/index.js';
import { Popover } from '../../overlay/popover/index.js';
import { useOpenState } from '../../internal/behavior/use-open-state.js';
import { useManagedValue } from '../../internal/behavior/use-managed-value.js';
import { useChoiceList } from '../../internal/behavior/use-choice-list.js';
import { useChoiceForm } from '../../internal/behavior/use-choice-form.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { ComboboxProps } from './types.js';

export function Combobox({ label, items, value, defaultValue, onValueChange, query, defaultQuery, onQueryChange, open, defaultOpen, onOpenChange,
  filter = 'contains', loadState = 'idle', emptyText = '没有匹配项', errorText = '载入失败，请重试', allowClear = false, highlightMatch = true,
  maxMenuHeight = 280, placement = 'bottom-start', controlSize, disabled = false, required = false, name, form, className, style, ref, onKeyDown, onFocus, onClick, ...native }: ComboboxProps) {
  const [selected, select, resetValue] = useManagedValue<string | null>(value, defaultValue, null, onValueChange, 'Combobox.value', disabled);
  const [search, searchChange, resetQuery] = useManagedValue(query, defaultQuery, '', onQueryChange, 'Combobox.query', disabled);
  const [visible, change] = useOpenState({ open, defaultOpen, onOpenChange });
  const input = useRef<HTMLInputElement>(null), id = useId(); useImperativeHandle(ref, () => input.current!, []);
  const expanded = visible && !disabled, list = useChoiceList(items, search, filter, expanded, id, input, selected);
  useChoiceForm(input, required, selected !== null, () => { resetValue(); resetQuery(); change(false, 'reset'); }, form);
  if (!label.trim() || !['idle', 'loading', 'error'].includes(loadState) || !Number.isFinite(maxMenuHeight) || maxMenuHeight <= 0 || selected !== null && typeof selected !== 'string') throw new TypeError('Combobox 的名称、状态、菜单高度或值无效。');
  const commit = (key: string | null) => { select(key); searchChange(''); change(false, 'selection'); };
  const text = selected === null ? '' : items.find(item => item.key === selected)?.label ?? selected;
  const displayLabel = (text: string) => { const index = search ? text.toLowerCase().indexOf(search.toLowerCase()) : -1; return highlightMatch && index >= 0 ? <>{text.slice(0, index)}<mark>{text.slice(index, index + search.length)}</mark>{text.slice(index + search.length)}</> : text; };
  return <div className={classNames('bu-combobox', className)} style={style}>
    <Popover open={expanded} onOpenChange={(next, reason) => change(next, reason)} id={`${id}-list`} label={`${label}候选项`} panelRole="listbox" returnFocus={false} placement={placement}
      className="bu-combobox-menu" trigger={props => <Input {...native} {...props} id={native.id ?? props.id} ref={element => { input.current = element; props.ref(element); }}
        role="combobox" aria-label={label} aria-autocomplete="list" aria-activedescendant={expanded && list.active !== null ? list.optionId(list.active) : undefined}
        value={expanded ? search : text} disabled={disabled} required={required && selected === null} aria-required={required || undefined} form={form} controlSize={controlSize} autoComplete="off"
        onFocus={event => { onFocus?.(event); if (!event.defaultPrevented) change(true, 'input'); }}
        onClick={event => { onClick?.(event); if (!event.defaultPrevented) change(true, 'input'); }}
        onChange={event => { searchChange(event.currentTarget.value); list.setActive(null); change(true, 'input'); }}
        onKeyDown={event => {
          onKeyDown?.(event); if (event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); list.move(event.key === 'ArrowDown' ? 1 : -1, !expanded); change(true, 'input'); }
          else if (event.key === 'Enter' && expanded) { event.preventDefault(); if (list.active !== null) commit(list.active); }
          else if (event.key === 'Escape' && expanded) { event.preventDefault(); event.stopPropagation(); change(false, 'escape'); }
          else if (event.key === 'Tab') change(false, 'focus-out');
        }} />}>
      <div style={{ maxHeight: maxMenuHeight, overflow: 'auto' }}>{list.visible.map(item => <div key={item.key} id={list.optionId(item.key)} role="option" aria-selected={selected === item.key} aria-disabled={item.disabled || undefined}
        className="bu-combobox__option" data-active={list.active === item.key || undefined} onMouseDown={event => event.preventDefault()}
        onPointerMove={() => { if (!item.disabled) list.setActive(item.key); }} onClick={() => { if (!item.disabled) commit(item.key); }}>{displayLabel(item.label)}{item.description && <small>{item.description}</small>}</div>)}
        {!list.visible.length && <p>{loadState === 'loading' ? '正在载入候选项…' : loadState === 'error' ? errorText : emptyText}</p>}</div>
    </Popover>
    {allowClear && selected !== null && <button type="button" className="bu-combobox__clear" disabled={disabled} onClick={() => commit(null)}>清空{label}</button>}
    {name && <input type="hidden" name={name} value={selected ?? ''} disabled={disabled} form={form} />}
    {loadState !== 'idle' && <span role="status" className="bu-combobox__status">{loadState === 'loading' ? '正在载入候选项…' : errorText}</span>}
  </div>;
}
