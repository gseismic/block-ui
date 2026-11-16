import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';

/** L1：有序字符串集合的单一 Tab 入口；不管理业务选中值。 */
export function useRovingFocus(keys: readonly string[], selectedKey: string | null, orientation: 'horizontal' | 'vertical') {
  const listRef = useRef<HTMLDivElement>(null), inside = useRef(false);
  const [focusedKey, setFocusedKey] = useState<string | null>(selectedKey);
  const selected = selectedKey !== null && keys.includes(selectedKey) ? selectedKey : null;
  const focused = focusedKey !== null && keys.includes(focusedKey) ? focusedKey : null;
  const entryKey = (inside.current ? focused ?? selected : selected ?? focused) ?? keys[0] ?? null;
  function focusKey(key: string | null) {
    const list = listRef.current;
    if (!list) return;
    const button = Array.from(list.querySelectorAll<HTMLButtonElement>('[role="tab"]')).find(item => item.dataset.buTabKey === key && !item.disabled);
    (button ?? list).focus();
  }
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!inside.current || !list) return;
    const active = list.ownerDocument.activeElement;
    const usable = active?.getAttribute('role') === 'tab' && !(active as HTMLButtonElement).disabled && keys.includes((active as HTMLElement).dataset.buTabKey ?? '');
    if (!usable && (active === list.ownerDocument.body || list.contains(active))) focusKey(entryKey);
  });
  return {
    listRef, entryKey, focusEntry: () => focusKey(entryKey),
    onFocusCapture: () => { inside.current = true; },
    onBlurCapture: (relatedTarget: EventTarget | null) => {
      if (relatedTarget instanceof Node && listRef.current?.contains(relatedTarget)) return;
      inside.current = false;
      setFocusedKey(selected ?? keys[0] ?? null);
    },
    itemProps: (key: string) => ({
      tabIndex: key === entryKey ? 0 : -1,
      onFocus: () => { setFocusedKey(key); },
      onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return;
        const position = keys.indexOf(key);
        if (position < 0) return;
        let next: number;
        if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = keys.length - 1;
        else {
          const rtl = listRef.current?.ownerDocument.defaultView?.getComputedStyle(listRef.current).direction === 'rtl';
          const forward = orientation === 'vertical' ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
          const backward = orientation === 'vertical' ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
          if (event.key !== forward && event.key !== backward) return;
          next = (position + (event.key === forward ? 1 : -1) + keys.length) % keys.length;
        }
        event.preventDefault();
        focusKey(keys[next] ?? null);
      },
    }),
  };
}
