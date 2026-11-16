import { useLayoutEffect, useRef, type FocusEvent, type RefObject } from 'react';

/** L1：只为当前实例被折叠的内容恢复焦点；不改变展开状态。 */
export function useCollapsedFocus(root: RefObject<HTMLElement | null>, owner: string) {
  const focused = useRef<{element: HTMLElement; panels: HTMLElement[]} | null>(null);
  function ownedPanels(element: HTMLElement) {
    const panels: HTMLElement[] = [];
    let current: HTMLElement | null = element;
    while (current && current !== root.current) {
      if (current.dataset.buCollapseOwner === owner) panels.push(current);
      current = current.parentElement;
    }
    return current === root.current ? panels : [];
  }
  useLayoutEffect(() => {
    const element = root.current, previous = focused.current;
    if (!element || !previous) return;
    const panel = [...previous.panels].reverse().find(candidate => candidate.hidden || !candidate.isConnected);
    const active = element.ownerDocument.activeElement;
    if (!previous.element.isConnected && !panel) focused.current = null;
    if (!panel || (active !== element.ownerDocument.body && !panel.contains(active))) return;
    focused.current = null;
    const trigger = element.ownerDocument.getElementById(panel.dataset.buCollapseTrigger ?? '');
    const usable = (candidate: HTMLElement) => !candidate.closest('[hidden]') && !candidate.matches(':disabled');
    const fallback = Array.from(element.querySelectorAll<HTMLButtonElement>('button')).find(button => button.dataset.buCollapseToggleOwner === owner && usable(button));
    (trigger && element.contains(trigger) && usable(trigger) ? trigger : fallback ?? element).focus();
  });
  return {
    onFocusCapture: (event: FocusEvent<HTMLElement>) => {
      const element = event.target as HTMLElement;
      focused.current = {element, panels:ownedPanels(element)};
    },
    onBlurCapture: (event: FocusEvent<HTMLElement>) => {
      const next = event.relatedTarget;
      if (next && 'nodeType' in next && root.current?.contains(next as Node)) return;
      if (!focused.current || (focused.current.element.isConnected && focused.current.panels.every(panel => !panel.hidden && panel.isConnected))) focused.current = null;
    },
  };
}
