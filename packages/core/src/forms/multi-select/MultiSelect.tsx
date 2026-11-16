import { useId, useImperativeHandle, useRef } from 'react';
import { Input } from '../input/index.js';
import { Popover } from '../../overlay/popover/index.js';
import { Tag } from '../../content/tag/index.js';
import { useOpenState } from '../../internal/behavior/use-open-state.js';
import { useManagedValue } from '../../internal/behavior/use-managed-value.js';
import { useChoiceList } from '../../internal/behavior/use-choice-list.js';
import { useChoiceForm } from '../../internal/behavior/use-choice-form.js';
import { assertStringKeys } from '../../internal/utils/collection-keys.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { MultiSelectProps } from './types.js';

export function MultiSelect({ label, items, selectedKeys, defaultSelectedKeys, onSelectionChange, query, defaultQuery, onQueryChange, open, defaultOpen, onOpenChange,
  filter = 'contains', loadState = 'idle', emptyText = '没有匹配项', errorText = '载入失败，请重试', allowClear = false, maxVisibleTags = 3,
  maxMenuHeight = 280, placement = 'bottom-start', controlSize, disabled = false, required = false, name, form, className, style, ref, onKeyDown, onFocus, onClick, ...native }: MultiSelectProps) {
  const [selected, select, resetValue] = useManagedValue<readonly string[]>(selectedKeys, defaultSelectedKeys, [], onSelectionChange ? keys => onSelectionChange([...keys]) : undefined, 'MultiSelect.selectedKeys', disabled);
  const [search, searchChange, resetQuery] = useManagedValue(query, defaultQuery, '', onQueryChange, 'MultiSelect.query', disabled);
  const [visible, change] = useOpenState({ open, defaultOpen, onOpenChange });
  const input = useRef<HTMLInputElement>(null), id = useId(); useImperativeHandle(ref, () => input.current!, []);
  const expanded = visible && !disabled, list = useChoiceList(items, search, filter, expanded, id, input, null);
  assertStringKeys(selected, 'MultiSelect.selectedKeys');
  useChoiceForm(input, required, selected.length > 0, () => { resetValue(); resetQuery(); change(false, 'reset'); }, form);
  if (!label.trim() || !['idle', 'loading', 'error'].includes(loadState) || !Number.isFinite(maxMenuHeight) || maxMenuHeight <= 0 || !Number.isInteger(maxVisibleTags) || maxVisibleTags < 0) throw new TypeError('MultiSelect 的名称、状态或显示数量无效。');
  const toggle = (key: string) => { select(selected.includes(key) ? selected.filter(item => item !== key) : [...selected, key]); searchChange(''); };
  const remove = (key: string) => { select(selected.filter(item => item !== key)); input.current?.focus(); };
  return <div className={classNames('bu-multi-select', className)} style={style}>
    {selected.length > 0 && <div className="bu-multi-select__tags" aria-label={`${label}已选项`}>{selected.slice(0, maxVisibleTags).map(key => <Tag key={key} removable disabled={disabled} onRemove={() => remove(key)} removeLabel={`移除 ${items.find(item => item.key === key)?.label ?? key}`}>{items.find(item => item.key === key)?.label ?? key}</Tag>)}
      {selected.length > maxVisibleTags && <span className="bu-multi-select__summary">另有 {selected.length - maxVisibleTags} 项</span>}</div>}
    <Popover open={expanded} onOpenChange={(next, reason) => change(next, reason)} id={`${id}-list`} label={`${label}候选项`} panelRole="listbox" aria-multiselectable="true" returnFocus={false} placement={placement}
      className="bu-multi-select-menu" trigger={props => <Input {...native} {...props} id={native.id ?? props.id} ref={element => { input.current = element; props.ref(element); }}
        role="combobox" aria-label={label} aria-autocomplete="list" aria-activedescendant={expanded && list.active !== null ? list.optionId(list.active) : undefined}
        value={search} disabled={disabled} required={required && selected.length === 0} aria-required={required || undefined} form={form} controlSize={controlSize} autoComplete="off"
        onFocus={event => { onFocus?.(event); if (!event.defaultPrevented) change(true, 'input'); }}
        onClick={event => { onClick?.(event); if (!event.defaultPrevented) change(true, 'input'); }}
        onChange={event => { searchChange(event.currentTarget.value); list.setActive(null); change(true, 'input'); }}
        onKeyDown={event => {
          onKeyDown?.(event); if (event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); list.move(event.key === 'ArrowDown' ? 1 : -1, !expanded); change(true, 'input'); }
          else if (event.key === 'Enter' && expanded) { event.preventDefault(); if (list.active !== null) toggle(list.active); }
          else if (event.key === 'Escape' && expanded) { event.preventDefault(); event.stopPropagation(); change(false, 'escape'); }
          else if (event.key === 'Tab') change(false, 'focus-out');
        }} />}>
      <div style={{ maxHeight: maxMenuHeight, overflow: 'auto' }}>{list.visible.map(item => <div key={item.key} id={list.optionId(item.key)} role="option" aria-selected={selected.includes(item.key)} aria-disabled={item.disabled || undefined}
        className="bu-multi-select__option" data-active={list.active === item.key || undefined} onMouseDown={event => event.preventDefault()}
        onPointerMove={() => { if (!item.disabled) list.setActive(item.key); }} onClick={() => { if (!item.disabled) toggle(item.key); }}><span aria-hidden="true">{selected.includes(item.key) ? '✓ ' : '　'}</span>{item.label}{item.description && <small>{item.description}</small>}</div>)}
        {!list.visible.length && <p>{loadState === 'loading' ? '正在载入候选项…' : loadState === 'error' ? errorText : emptyText}</p>}</div>
    </Popover>
    {allowClear && selected.length > 0 && <button type="button" className="bu-multi-select__clear" disabled={disabled} onClick={() => { select([]); input.current?.focus(); }}>清空{label}</button>}
    {name && selected.map(key => <input key={key} type="hidden" name={name} value={key} disabled={disabled} form={form} />)}
    {loadState !== 'idle' && <span role="status" className="bu-multi-select__status">{loadState === 'loading' ? '正在载入候选项…' : errorText}</span>}
  </div>;
}
