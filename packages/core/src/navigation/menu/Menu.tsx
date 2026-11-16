import { useLayoutEffect, useRef, useState } from 'react';
import { Popover } from '../../overlay/popover/index.js';
import { Button } from '../../actions/button/index.js';
import { useOpenState } from '../../internal/behavior/use-open-state.js';
import { collectionKeys } from '../../internal/utils/collection-keys.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { MenuProps } from './types.js';

/** 操作菜单保留 action/link 差别；宿主可拦截链接导航。 */
export function Menu({ label, items, trigger, open, defaultOpen, onOpenChange, onAction, placement = 'bottom-end', disabled = false, showShortcuts = false, className, style }: MenuProps) {
  collectionKeys(items, undefined, 'Menu.items');
  if (!label.trim() || items.some(item => !item.label?.trim() || item.href !== undefined && !item.href.trim())) throw new TypeError('Menu 需要非空名称和条目标签。');
  const [visible, change] = useOpenState({ open, defaultOpen, onOpenChange }), [active, setActive] = useState<string | null>(null);
  const nodes = useRef(new Map<string, HTMLElement>()), enabled = items.filter(item => !item.disabled).map(item => item.key);
  const entry = active !== null && enabled.includes(active) ? active : enabled[0] ?? null;
  useLayoutEffect(() => { if (visible && !disabled && entry !== null) nodes.current.get(entry)?.focus(); }, [visible, disabled, entry]);
  const seek = (key: string | null) => { setActive(key); if (key !== null) nodes.current.get(key)?.focus(); };
  return <span className={classNames('bu-menu-root', className)} style={style}><Popover open={visible && !disabled} onOpenChange={(next, reason) => change(next, reason)}
    label={label} panelRole="menu" placement={placement} className="bu-menu" trigger={props => {
      const controls = { ...props, disabled, onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => { if (!disabled && !event.defaultPrevented && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) { event.preventDefault(); setActive(event.key === 'ArrowUp' ? enabled.at(-1) ?? null : enabled[0] ?? null); change(true, 'trigger'); } } };
      return trigger ? trigger(controls) : <Button {...controls} variant="outline">{label}</Button>;
    }}
    onKeyDown={event => {
      if (event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'Tab') { change(false, 'focus-out'); return; }
      const current = entry === null ? -1 : enabled.indexOf(entry);
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Home' || event.key === 'End') {
        event.preventDefault(); seek(event.key === 'Home' ? enabled[0] ?? null : event.key === 'End' ? enabled.at(-1) ?? null : enabled[(current + (event.key === 'ArrowDown' ? 1 : -1) + enabled.length) % enabled.length] ?? null);
      } else if (event.key === ' ' && (event.target as HTMLElement).tagName === 'A') { event.preventDefault(); (event.target as HTMLElement).click(); }
      else if (event.key.length === 1 && event.key.trim()) {
        const ordered = [...enabled.slice(current + 1), ...enabled.slice(0, current + 1)];
        const match = ordered.find(key => items.find(item => item.key === key)!.label.toLowerCase().startsWith(event.key.toLowerCase()));
        if (match !== undefined) { event.preventDefault(); seek(match); }
      }
    }}>
    {items.map((item, index) => {
      const common = { role: 'menuitem', tabIndex: entry === item.key ? 0 : -1, 'aria-disabled': item.disabled || undefined, className: 'bu-menu__item',
        ref: (element: HTMLElement | null) => { if (element) nodes.current.set(item.key, element); else nodes.current.delete(item.key); },
        onMouseDown: (event: React.MouseEvent<HTMLElement>) => { if (item.disabled) event.preventDefault(); },
        onFocus: () => { if (!item.disabled) setActive(item.key); }, onClick: (event: React.MouseEvent<HTMLElement>) => { if (item.disabled) { event.preventDefault(); return; } onAction?.(item.key, event); change(false, 'action'); } };
      const content = <><span>{item.label}</span>{showShortcuts && item.shortcut && <small aria-hidden="true">{item.shortcut}</small>}</>;
      return <span key={item.key} role="none">{index > 0 && items[index - 1]?.group !== item.group && <span role="separator" className="bu-menu__separator" />}
        {item.href ? <a {...common} href={item.href} tabIndex={item.disabled ? -1 : common.tabIndex}>{content}</a> : <button {...common} type="button" disabled={item.disabled}>{content}</button>}</span>;
    })}
    {!items.length && <span role="presentation">没有可用操作</span>}
  </Popover></span>;
}
