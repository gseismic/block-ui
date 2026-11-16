import { useLayoutEffect, useRef, type RefObject } from 'react';

export type DismissReason = 'escape' | 'outside' | 'focus-out';
type Layer = { panel: HTMLElement; anchor: HTMLElement | null };
type LayerState = { stack: Layer[]; outsidePointer: boolean; resetTimer: number | undefined };
const layers = new WeakMap<Document, LayerState>();

/** 模态与非模态共享栈，只让最上层处理关闭事件。 */
export function useDismissLayer(open: boolean, panel: RefObject<HTMLElement | null>, anchor: RefObject<HTMLElement | null> | undefined,
  onDismiss: (reason: DismissReason) => void, { outside = true, focusOut = true, escape = true } = {}) {
  const latest = useRef(onDismiss);
  useLayoutEffect(() => { latest.current = onDismiss; });
  useLayoutEffect(() => {
    const element = panel.current;
    if (!open || !element) return;
    const doc = element.ownerDocument, layer: Layer = { panel: element, anchor: anchor?.current ?? null };
    const state = layers.get(doc) ?? { stack: [], outsidePointer: false, resetTimer: undefined }, stack = state.stack, win = doc.defaultView!;
    layers.set(doc, state); stack.push(layer);
    const isTop = () => stack.at(-1) === layer;
    const contains = (event: Event) => event.composedPath().some(node => node === element || node === layer.anchor);
    const resetPointer = () => { win.clearTimeout(state.resetTimer); state.outsidePointer = false; };
    const pointer = (event: PointerEvent) => {
      if (!isTop()) return;
      resetPointer();
      if (outside && !contains(event)) { state.outsidePointer = true; latest.current('outside'); }
    };
    const click = () => { if (state.outsidePointer) { win.clearTimeout(state.resetTimer); state.resetTimer = win.setTimeout(resetPointer, 0); } };
    const focus = (event: FocusEvent) => { if (focusOut && isTop() && !state.outsidePointer && !contains(event)) latest.current('focus-out'); };
    const key = (event: KeyboardEvent) => {
      if (isTop()) resetPointer();
      if (escape && isTop() && event.key === 'Escape' && !event.defaultPrevented && !event.isComposing && event.keyCode !== 229) {
        event.preventDefault(); event.stopPropagation(); latest.current('escape');
      }
    };
    doc.addEventListener('pointerdown', pointer);
    doc.addEventListener('pointercancel', resetPointer);
    doc.addEventListener('click', click);
    doc.addEventListener('focusin', focus);
    doc.addEventListener('keydown', key);
    return () => {
      stack.splice(stack.indexOf(layer), 1);
      if (!stack.length) { resetPointer(); layers.delete(doc); }
      doc.removeEventListener('pointerdown', pointer); doc.removeEventListener('focusin', focus); doc.removeEventListener('keydown', key);
      doc.removeEventListener('pointercancel', resetPointer); doc.removeEventListener('click', click);
    };
  }, [open, panel, anchor, outside, focusOut, escape]);
}
