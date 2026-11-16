import { createElement, forwardRef, useId, useImperativeHandle, useRef, useState } from 'react';
import { useCollapsedFocus } from '../../internal/behavior/use-collapsed-focus.js';
import { classNames } from '../../internal/utils/class-names.js';
import { assertStringKeys, keyId } from '../../internal/utils/collection-keys.js';
import type { AccordionProps } from './types.js';

/** 标题按钮保持原生键盘行为；展开数组只在用户意图时变化。 */
export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  { items, renderContent, expandedKeys, defaultExpandedKeys, onExpandedChange, readOnly = false, disabled = false, mode = 'single',
    headingLevel = 3, mountPolicy = 'keepMounted', region = true, variant = 'divided', iconPlacement = 'end',
    partStyles, partClassNames, className, onFocusCapture, onBlurCapture, ...native }, ref,
) {
  if (!Array.isArray(items) || typeof renderContent !== 'function') throw new TypeError('Accordion 需要 items 数组和 renderContent。');
  const keys = new Set<string>();
  for (const item of items) {
    if (!item || typeof item.key !== 'string' || keys.has(item.key) || typeof item.title !== 'string' || !item.title.trim()) throw new TypeError('Accordion.items 需要唯一字符串 key 和非空 title。');
    keys.add(item.key);
  }
  if (expandedKeys !== undefined && defaultExpandedKeys !== undefined) throw new TypeError('Accordion 展开状态不能同时受控和非受控。');
  if (expandedKeys !== undefined) assertStringKeys(expandedKeys, 'Accordion.expandedKeys');
  if (defaultExpandedKeys !== undefined) assertStringKeys(defaultExpandedKeys, 'Accordion.defaultExpandedKeys');
  if (expandedKeys !== undefined && !readOnly && !disabled && typeof onExpandedChange !== 'function') throw new TypeError('Accordion.expandedKeys 需要回调或只读/禁用。');
  if (!Number.isInteger(headingLevel) || headingLevel < 1 || headingLevel > 6) throw new RangeError('Accordion.headingLevel 必须是 1 至 6。');
  if (!['single', 'multiple'].includes(mode) || !['keepMounted', 'unmount'].includes(mountPolicy) || !['divided', 'cards'].includes(variant) || !['start', 'end'].includes(iconPlacement)) throw new TypeError('Accordion 的模式、挂载或外观配置无效。');
  const id = useId(), root = useRef<HTMLDivElement>(null);
  const [internal, setInternal] = useState<readonly string[]>(() => defaultExpandedKeys ?? []);
  const expanded = expandedKeys ?? internal, focus = useCollapsedFocus(root, id);
  useImperativeHandle(ref, () => root.current!, []);
  if (mode === 'single' && expanded.length > 1) throw new RangeError('Accordion.single 模式最多一个展开 key。');
  return <div {...native} ref={root} tabIndex={native.tabIndex ?? -1} className={classNames('bu-accordion', className)} data-variant={variant} data-icon-placement={iconPlacement}
    onFocusCapture={event => { onFocusCapture?.(event); focus.onFocusCapture(event); }} onBlurCapture={event => { onBlurCapture?.(event); focus.onBlurCapture(event); }}>
    {items.map(item => {
      const suffix = keyId(item.key), triggerId = `${id}-toggle-${suffix}`, panelId = `${id}-panel-${suffix}`, open = expanded.includes(item.key);
      const trigger = <button type="button" id={triggerId} data-bu-collapse-toggle-owner={id} aria-controls={panelId} aria-expanded={open}
        disabled={disabled || item.disabled} aria-disabled={readOnly || undefined} className={classNames('bu-accordion__trigger', partClassNames?.trigger)} style={partStyles?.trigger}
        onClick={event => {
          if (event.defaultPrevented || readOnly || disabled || item.disabled) return;
          const next = open ? expanded.filter(key => key !== item.key) : mode === 'single' ? [item.key] : [...expanded, item.key];
          if (expandedKeys === undefined) setInternal(next);
          onExpandedChange?.(next);
        }}><span className="bu-accordion__title">{item.title}</span><span className="bu-accordion__icon" aria-hidden="true">{open ? '−' : '+'}</span></button>;
      return <div className="bu-accordion__item" key={item.key}>
        {createElement(`h${headingLevel}`, {className:classNames('bu-accordion__heading',partClassNames?.heading),style:partStyles?.heading}, trigger)}
        <div id={panelId} role={region ? 'region' : undefined} aria-labelledby={triggerId} hidden={!open}
          data-bu-collapse-owner={id} data-bu-collapse-trigger={triggerId}
          className={classNames('bu-accordion__panel',partClassNames?.panel)} style={partStyles?.panel}>
          {(mountPolicy === 'keepMounted' || open) && renderContent(item.key)}
        </div>
      </div>;
    })}
  </div>;
});
