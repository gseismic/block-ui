import { forwardRef, useId, useImperativeHandle, useRef, useState, type ReactNode } from 'react';
import { Link } from '../../actions/link/index.js';
import { useCollapsedFocus } from '../../internal/behavior/use-collapsed-focus.js';
import { classNames } from '../../internal/utils/class-names.js';
import { assertStringKeys, keyId } from '../../internal/utils/collection-keys.js';
import type { NavListItem, NavListProps } from './types.js';

function validateTree(items: readonly NavListItem[], keys = new Set<string>(), ancestors = new Set<NavListItem>(), branches: string[] = []) {
  if (!Array.isArray(items)) throw new TypeError('NavList.items/children 必须是数组。');
  for (const item of items) {
    if (!item || typeof item.key !== 'string' || keys.has(item.key) || typeof item.label !== 'string' || !item.label.trim() || typeof item.href !== 'string' || ancestors.has(item)) throw new TypeError('NavList 需要无环树、唯一字符串 key、非空 label 和字符串 href。');
    keys.add(item.key);
    if (item.children !== undefined) {
      ancestors.add(item);
      if (item.children.length) branches.push(item.key);
      validateTree(item.children, keys, ancestors, branches);
      ancestors.delete(item);
    }
  }
  return branches;
}

/** 普通导航链接与独立披露按钮，不引入菜单或树控件的键盘协议。 */
export const NavList = forwardRef<HTMLElement, NavListProps>(function NavList(
  { items, label = '导航', currentKey, expandedKeys, defaultExpandedKeys, onExpandedChange, onNavigate, readOnly = false,
    orientation = 'vertical', indent = 16, showGroupHeadings = true, className, style, onFocusCapture, onBlurCapture, ...native }, ref,
) {
  const branches = validateTree(items);
  if (typeof label !== 'string' || !label.trim()) throw new TypeError('NavList.label 必须是非空字符串。');
  if (currentKey !== undefined && currentKey !== null && typeof currentKey !== 'string') throw new TypeError('NavList.currentKey 必须是字符串或 null。');
  if (expandedKeys !== undefined && defaultExpandedKeys !== undefined) throw new TypeError('NavList 展开状态不能同时受控和非受控。');
  if (expandedKeys !== undefined) assertStringKeys(expandedKeys, 'NavList.expandedKeys');
  if (defaultExpandedKeys !== undefined) assertStringKeys(defaultExpandedKeys, 'NavList.defaultExpandedKeys');
  if (expandedKeys !== undefined && !readOnly && typeof onExpandedChange !== 'function') throw new TypeError('NavList.expandedKeys 需要 onExpandedChange 或 readOnly。');
  if (!Number.isFinite(indent) || indent < 0 || !['horizontal', 'vertical'].includes(orientation)) throw new RangeError('NavList 的缩进或方向配置无效。');
  const id = useId(), root = useRef<HTMLElement>(null);
  const [internal, setInternal] = useState<readonly string[]>(() => defaultExpandedKeys ?? branches);
  const expanded = expandedKeys ?? internal, focus = useCollapsedFocus(root, id);
  useImperativeHandle(ref, () => root.current!, []);
  function renderItems(rows: readonly NavListItem[]): ReactNode {
    return rows.map(item => {
      const suffix = keyId(item.key), open = expanded.includes(item.key), hasChildren = Boolean(item.children?.length);
      const triggerId = `${id}-toggle-${suffix}`, panelId = `${id}-children-${suffix}`, linkId = `${id}-link-${suffix}`;
      return <li key={item.key} className="bu-nav-list__item" data-group={hasChildren && showGroupHeadings ? '' : undefined}>
        <div className="bu-nav-list__row"><Link id={linkId} href={item.href} target={item.target} rel={item.rel} tone="neutral"
          aria-current={currentKey === item.key ? 'page' : undefined} onClick={event => onNavigate?.(item.key, event)}>{item.label}</Link>
          {hasChildren && <button type="button" id={triggerId} data-bu-collapse-toggle-owner={id} className="bu-nav-list__toggle"
            aria-label={`${open ? '收起' : '展开'} ${item.label}`} aria-expanded={open} aria-controls={panelId} aria-disabled={readOnly || undefined}
            onClick={event => {
              if (readOnly || event.defaultPrevented) return;
              const next = open ? expanded.filter(key => key !== item.key) : [...expanded, item.key];
              if (expandedKeys === undefined) setInternal(next);
              onExpandedChange?.(next);
            }}><span aria-hidden="true">{open ? '−' : '+'}</span></button>}
        </div>
        {hasChildren && <ul id={panelId} aria-labelledby={linkId} className="bu-nav-list__children" hidden={!open}
          data-bu-collapse-owner={id} data-bu-collapse-trigger={triggerId}>{renderItems(item.children!)}</ul>}
      </li>;
    });
  }
  return <nav {...native} ref={root} tabIndex={native.tabIndex ?? -1} aria-label={native['aria-label'] ?? label}
    className={classNames('bu-nav-list', className)} data-orientation={orientation} style={{'--bu-nav-list-indent':`${indent}px`,...style}}
    onFocusCapture={event => { onFocusCapture?.(event); focus.onFocusCapture(event); }}
    onBlurCapture={event => { onBlurCapture?.(event); focus.onBlurCapture(event); }}>
    <ul className="bu-nav-list__list">{renderItems(items)}</ul>
  </nav>;
});
