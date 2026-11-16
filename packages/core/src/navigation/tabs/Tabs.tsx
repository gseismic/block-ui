import { forwardRef, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { useRovingFocus } from '../../internal/behavior/use-roving-focus.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { TabsProps } from './types.js';

function keyId(key: string) { return Array.from(key, character => character.codePointAt(0)!.toString(16)).join('-') || 'empty'; }

/** 业务选中值与键盘焦点分离；面板挂载策略由宿主明确选择。 */
export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { items, label, renderPanel, value, defaultValue, onValueChange, readOnly = false, disabled = false,
    activationMode = 'manual', mountPolicy = 'keepMounted', orientation = 'horizontal', variant = 'line', size = 'md',
    partClassNames, partStyles, className, onFocusCapture, onBlurCapture, ...native }, ref,
) {
  const id = useId(), root = useRef<HTMLDivElement>(null), panelFocus = useRef<HTMLElement | null>(null);
  const pointerFocus = useRef<string | null>(null);
  const [uncontrolled, setUncontrolled] = useState<string | null>(() => defaultValue !== undefined ? defaultValue : items.find(item => !item.disabled)?.key ?? null);
  const controlled = value !== undefined, selected = controlled ? value : uncontrolled;
  const enabledKeys = items.filter(item => !disabled && !item.disabled).map(item => item.key);
  const roving = useRovingFocus(enabledKeys, selected, orientation);
  useImperativeHandle(ref, () => root.current!, []);
  useLayoutEffect(() => {
    const panel = panelFocus.current, active = root.current?.ownerDocument.activeElement;
    if (panel && (panel.hidden || !panel.isConnected) && (active === panel.ownerDocument.body || panel.contains(active ?? null))) {
      panelFocus.current = null;
      roving.focusEntry();
    }
  });
  if (typeof label !== 'string' || !label.trim()) throw new TypeError('Tabs.label 必须是非空字符串。');
  if (!Array.isArray(items) || typeof renderPanel !== 'function') throw new TypeError('Tabs 需要 items 数组和 renderPanel。');
  const keys = new Set<string>();
  for (const item of items) {
    if (!item || typeof item.key !== 'string' || keys.has(item.key) || typeof item.label !== 'string' || !item.label.trim()) throw new TypeError('Tabs.items 需要唯一字符串 key 和非空 label。');
    keys.add(item.key);
  }
  if (value !== undefined && defaultValue !== undefined) throw new TypeError('Tabs.value 与 defaultValue 不能同时提供。');
  if ([value, defaultValue].some(key => key !== undefined && key !== null && typeof key !== 'string')) throw new TypeError('Tabs 的值必须是字符串或 null。');
  if (controlled && !readOnly && !disabled && typeof onValueChange !== 'function') throw new TypeError('Tabs.value 需要 onValueChange、readOnly 或 disabled。');
  if (!['manual', 'automatic'].includes(activationMode) || !['keepMounted', 'unmount'].includes(mountPolicy) || !['horizontal', 'vertical'].includes(orientation) || !['line', 'pill'].includes(variant) || !['sm', 'md', 'lg'].includes(size)) throw new TypeError('Tabs 的激活、挂载或外观配置无效。');
  function activate(key: string) {
    if (disabled || readOnly || key === selected) return;
    if (!controlled) setUncontrolled(key);
    onValueChange?.(key);
  }
  return <div {...native} ref={root} className={classNames('bu-tabs', className)} data-orientation={orientation} data-variant={variant} data-size={size}
    onFocusCapture={event => {
      onFocusCapture?.(event);
      panelFocus.current = Array.from(event.currentTarget.children).find(element =>
        element.getAttribute('role') === 'tabpanel' && element.contains(event.target as Node)) as HTMLElement | undefined ?? null;
    }} onBlurCapture={event => {
      onBlurCapture?.(event);
      const movingWithin = event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget);
      const panel = panelFocus.current;
      if (!movingWithin && (!panel || (!panel.hidden && panel.isConnected))) panelFocus.current = null;
    }}>
    <div ref={roving.listRef} role="tablist" aria-label={label} aria-labelledby={native['aria-labelledby']} aria-orientation={orientation}
      aria-disabled={disabled || undefined} tabIndex={enabledKeys.length ? -1 : 0}
      className={classNames('bu-tabs__list', partClassNames?.list)} style={partStyles?.list}
      onFocusCapture={roving.onFocusCapture} onBlurCapture={event => roving.onBlurCapture(event.relatedTarget)}>
      {items.map(item => {
        const focus = roving.itemProps(item.key), suffix = keyId(item.key);
        return <button key={item.key} type="button" role="tab" id={`${id}-tab-${suffix}`} aria-controls={`${id}-panel-${suffix}`}
          aria-selected={selected === item.key} disabled={disabled || item.disabled} aria-disabled={readOnly || undefined}
          data-bu-tab-key={item.key} className="bu-tabs__tab" {...focus}
          onFocus={() => { focus.onFocus(); if (activationMode === 'automatic') activate(item.key); }}
          onPointerDown={event => { pointerFocus.current = event.currentTarget !== event.currentTarget.ownerDocument.activeElement ? item.key : null; }}
          onPointerCancel={() => { pointerFocus.current = null; }}
          onKeyDown={event => { pointerFocus.current = null; focus.onKeyDown(event); }}
          onClick={() => {
            const activatedOnFocus = activationMode === 'automatic' && pointerFocus.current === item.key;
            pointerFocus.current = null;
            if (!activatedOnFocus) activate(item.key);
          }}>{item.label}</button>;
      })}
    </div>
    {items.map(item => {
      const suffix = keyId(item.key), active = selected === item.key;
      return <div key={item.key} role="tabpanel" id={`${id}-panel-${suffix}`} aria-labelledby={`${id}-tab-${suffix}`}
        hidden={!active} tabIndex={0} className={classNames('bu-tabs__panel', partClassNames?.panel)} style={partStyles?.panel}>
        {(mountPolicy === 'keepMounted' || active) && renderPanel(item.key)}
      </div>;
    })}
  </div>;
});
