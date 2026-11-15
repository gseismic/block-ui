import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

const typography = ['font-family', 'font-size', 'font-weight', 'font-style', 'font-stretch', 'font-variant', 'font-feature-settings', 'font-variation-settings', 'letter-spacing', 'word-spacing', 'line-height', 'text-transform', 'text-indent', 'tab-size', 'white-space', 'overflow-wrap', 'word-break', 'direction'];

/** 只维护尺寸；隐藏探针读取原生值，真实输入值、选区和表单完全由浏览器拥有。 */
export function useTextareaAutosize(ref: RefObject<HTMLTextAreaElement | null>, active: boolean, minRows: number, maxRows: number) {
  const [height, setHeight] = useState<number>();
  const measure = useRef<(() => void) | undefined>(undefined);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!active || !element) return;
    const doc = element.ownerDocument, view = doc.defaultView;
    if (!view) return;
    let live = true, width = -1;
    const container = doc.createElement('div'), probe = doc.createElement('textarea');
    container.setAttribute('data-bu-textarea-measure', '');
    container.setAttribute('aria-hidden', 'true');
    container.style.cssText = 'position:fixed!important;top:0!important;left:0!important;width:0!important;height:0!important;overflow:hidden!important;visibility:hidden!important;pointer-events:none!important;';
    probe.tabIndex = -1; probe.rows = 1; probe.readOnly = true;
    probe.style.cssText = 'box-sizing:content-box!important;display:block!important;height:0!important;min-height:0!important;max-height:none!important;min-width:0!important;max-width:none!important;padding:0!important;border:0!important;overflow:hidden!important;resize:none!important;';
    container.append(probe); (doc.body ?? doc.documentElement).append(container);
    const update = () => {
      if (!live || !element.isConnected) return;
      width = element.clientWidth;
      if (!width) return;
      const css = view.getComputedStyle(element);
      for (const property of typography) probe.style.setProperty(property, css.getPropertyValue(property), 'important');
      const padding = parseFloat(css.paddingTop) + parseFloat(css.paddingBottom);
      const border = parseFloat(css.borderTopWidth) + parseFloat(css.borderBottomWidth);
      probe.style.setProperty('width', `${Math.max(0, width - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight))}px`, 'important');
      let line = parseFloat(css.lineHeight);
      if (!Number.isFinite(line) || line <= 0) {
        probe.value = 'x'; const single = probe.scrollHeight;
        probe.value = 'x\nx'; line = probe.scrollHeight - single;
        if (line <= 0) line = parseFloat(css.fontSize) * 1.5;
      }
      probe.value = element.value || element.placeholder || 'x';
      const content = Math.max(minRows * line, Math.min(probe.scrollHeight, maxRows * line));
      const next = Math.ceil(content + (css.boxSizing === 'border-box' ? padding + border : 0));
      setHeight(previous => previous === next ? previous : next);
    };
    measure.current = update;
    const observer = typeof view.ResizeObserver === 'function' ? new view.ResizeObserver(() => { if (element.clientWidth !== width) update(); }) : undefined;
    observer?.observe(element);
    view.addEventListener('resize', update);
    const fonts = doc.fonts;
    void fonts?.ready.then(update, () => {});
    fonts?.addEventListener('loadingdone', update);
    const pending = new Set<number>();
    const reset = (event: Event) => {
      if (event.target !== element.form) return;
      const timer = view.setTimeout(() => { pending.delete(timer); if (!event.defaultPrevented) update(); }, 0);
      pending.add(timer);
    };
    const root = element.getRootNode(); root.addEventListener('reset', reset);
    return () => {
      live = false; if (measure.current === update) measure.current = undefined;
      observer?.disconnect(); view.removeEventListener('resize', update); fonts?.removeEventListener('loadingdone', update);
      root.removeEventListener('reset', reset); for (const timer of pending) view.clearTimeout(timer); container.remove();
    };
  }, [active, minRows, maxRows, ref]);
  useLayoutEffect(() => { measure.current?.(); });
  return { height, measure: () => measure.current?.() };
}
