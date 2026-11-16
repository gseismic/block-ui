import { useLayoutEffect, useRef, type RefObject } from 'react';

export type DismissReason = 'escape' | 'outside' | 'focus-out';
type Layer = { panel: HTMLElement; anchor: HTMLElement | null };
const layers = new WeakMap<Document, Layer[]>();

/** 模态与非模态共享栈，只让最上层处理关闭事件。 */
export function useDismissLayer(open: boolean, panel: RefObject<HTMLElement | null>, anchor: RefObject<HTMLElement | null> | undefined,
  onDismiss: (reason: DismissReason) => void, { outside = true, focusOut = true, escape = true } = {}) {
  const latest = useRef(onDismiss);
  useLayoutEffect(() => { latest.current = onDismiss; });
  useLayoutEffect(() => {
    const element = panel.current;
    if (!open || !element) return;
    const doc = element.ownerDocument, layer: Layer = { panel: element, anchor: anchor?.current ?? null };
    const stack = layers.get(doc) ?? [];
    layers.set(doc, stack); stack.push(layer);
    const isTop = () => stack.at(-1) === layer;
    const contains = (event: Event) => event.composedPath().some(node => node === element || node === layer.anchor);
    const pointer = (event: PointerEvent) => { if (outside && isTop() && !contains(event)) latest.current('outside'); };
    const focus = (event: FocusEvent) => { if (focusOut && isTop() && !contains(event)) latest.current('focus-out'); };
    const key = (event: KeyboardEvent) => {
      if (escape && isTop() && event.key === 'Escape' && !event.defaultPrevented && !event.isComposing && event.keyCode !== 229) {
        event.preventDefault(); event.stopPropagation(); latest.current('escape');
      }
    };
    doc.addEventListener('pointerdown', pointer);
    doc.addEventListener('focusin', focus);
    doc.addEventListener('keydown', key);
    return () => {
      stack.splice(stack.indexOf(layer), 1);
      if (!stack.length) layers.delete(doc);
      doc.removeEventListener('pointerdown', pointer); doc.removeEventListener('focusin', focus); doc.removeEventListener('keydown', key);
    };
  }, [open, panel, anchor, outside, focusOut, escape]);
}
