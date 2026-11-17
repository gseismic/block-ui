import { useLayoutEffect, useRef, type RefObject } from 'react';

export type DismissReason = 'escape' | 'outside' | 'focus-out';
type Layer = { panel: HTMLElement; anchor: HTMLElement | null };
type LayerState = { stack: Layer[]; outsidePointer: boolean; resetTimer: number | undefined; pointerEvent?: Event | undefined; pointerLayer?: Layer | undefined };
const layers = new WeakMap<Document, LayerState>();

/** 模态与非模态共享栈，只让最上层处理关闭事件。 */
export function useDismissLayer(open: boolean, panel: RefObject<HTMLElement | null>, anchor: RefObject<HTMLElement | null> | undefined,
  onDismiss: (reason: DismissReason) => void, { outside = true, focusOut = true, escape = true } = {}) {
  const latest = useRef(onDismiss);
  const registered = useRef<{ state: LayerState; layer: Layer } | null>(null);
  useLayoutEffect(() => { latest.current = onDismiss; });
  useLayoutEffect(() => {
    const element = panel.current;
    if (!open || !element) return;
    const doc = element.ownerDocument, layer: Layer = { panel: element, anchor: anchor?.current ?? null };
    const state = layers.get(doc) ?? { stack: [], outsidePointer: false, resetTimer: undefined }, stack = state.stack, win = doc.defaultView!;
    layers.set(doc, state);
    const descendant = stack.findIndex(entry => element.contains(entry.panel));
    stack.splice(descendant < 0 ? stack.length : descendant, 0, layer);
    registered.current = { state, layer };
    const isTop = () => stack.at(-1) === layer;
    const contains = (event: Event) => event.composedPath().some(node => node === element || node === layer.anchor);
    const resetPointer = () => {
      win.clearTimeout(state.resetTimer); state.resetTimer = undefined; state.outsidePointer = false;
      state.pointerEvent = undefined; state.pointerLayer = undefined;
    };
    const capturePointer = (event: PointerEvent) => {
      if (state.pointerEvent === event) return;
      resetPointer(); state.pointerEvent = event; state.pointerLayer = stack.at(-1);
    };
    const pointer = (event: PointerEvent) => {
      if (!isTop() || state.pointerLayer !== layer || state.outsidePointer) return;
      if (outside && !contains(event)) { state.outsidePointer = true; latest.current('outside'); }
    };
    // 保留到指针释放及点击的默认操作完成，取消的点击也能清理。
    const release = () => { if (state.pointerEvent) { win.clearTimeout(state.resetTimer); state.resetTimer = win.setTimeout(resetPointer, 0); } };
    const focus = (event: FocusEvent) => { if (focusOut && isTop() && !state.outsidePointer && !contains(event)) latest.current('focus-out'); };
    const key = (event: KeyboardEvent) => {
      if (isTop()) resetPointer();
      if (isTop() && event.key === 'Escape' && !event.defaultPrevented && !event.isComposing && event.keyCode !== 229) {
        // 顶层拒绝 Esc 时也阻止原生 cancel 关闭下方 Dialog。
        event.preventDefault(); event.stopPropagation(); if (escape) latest.current('escape');
      }
    };
    doc.addEventListener('pointerdown', capturePointer, true); doc.addEventListener('pointerdown', pointer);
    doc.addEventListener('pointercancel', resetPointer);
    doc.addEventListener('pointerup', release); doc.addEventListener('click', release);
    doc.addEventListener('focusin', focus);
    doc.addEventListener('keydown', key);
    return () => {
      stack.splice(stack.indexOf(layer), 1);
      if (registered.current?.layer === layer) registered.current = null;
      if (!stack.length) { resetPointer(); layers.delete(doc); }
      doc.removeEventListener('pointerdown', capturePointer, true); doc.removeEventListener('pointerdown', pointer);
      doc.removeEventListener('focusin', focus); doc.removeEventListener('keydown', key);
      doc.removeEventListener('pointercancel', resetPointer); doc.removeEventListener('pointerup', release); doc.removeEventListener('click', release);
    };
  }, [open, panel, anchor, outside, focusOut, escape]);
  // 遮罩等延迟到 click 才关闭的入口，沿用 pointerdown 开始时的层归属。
  return (event?: Event) => {
    const entry = registered.current;
    return !!entry && entry.state.stack.at(-1) === entry.layer && !entry.state.outsidePointer &&
      (!event || entry.state.pointerEvent === event && entry.state.pointerLayer === entry.layer);
  };
}
