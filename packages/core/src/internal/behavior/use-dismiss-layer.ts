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
    const win = doc.defaultView!;
    let pointerDismissed = false, resetTimer: number | undefined;
    const resetPointer = () => { win.clearTimeout(resetTimer); resetTimer = undefined; pointerDismissed = false; };
    const pointer = (event: PointerEvent) => {
      resetPointer();
      if (outside && isTop() && !contains(event)) { pointerDismissed = true; latest.current('outside'); }
    };
    // touch 的焦点可能晚于 pointerdown；保留到本次释放的默认操作完成。
    const release = () => {
      if (pointerDismissed) { win.clearTimeout(resetTimer); resetTimer = win.setTimeout(resetPointer, 0); }
    };
    const focus = (event: FocusEvent) => { if (focusOut && !pointerDismissed && isTop() && !contains(event)) latest.current('focus-out'); };
    const key = (event: KeyboardEvent) => {
      resetPointer();
      if (isTop() && event.key === 'Escape' && !event.defaultPrevented && !event.isComposing && event.keyCode !== 229) {
        // 顶层禁止 Esc 时也拦住原生 cancel，避免误关下方的模态窗口。
        event.preventDefault(); event.stopPropagation(); if (escape) latest.current('escape');
      }
    };
    doc.addEventListener('pointerdown', pointer);
    doc.addEventListener('pointerup', release); doc.addEventListener('pointercancel', resetPointer);
    doc.addEventListener('focusin', focus);
    doc.addEventListener('keydown', key);
    return () => {
      stack.splice(stack.indexOf(layer), 1);
      if (!stack.length) layers.delete(doc);
      resetPointer();
      doc.removeEventListener('pointerdown', pointer); doc.removeEventListener('focusin', focus); doc.removeEventListener('keydown', key);
      doc.removeEventListener('pointerup', release); doc.removeEventListener('pointercancel', resetPointer);
    };
  }, [open, panel, anchor, outside, focusOut, escape]);
}
