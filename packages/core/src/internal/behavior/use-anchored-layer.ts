import { useLayoutEffect, type RefObject } from 'react';

export type LayerPlacement = 'top' | 'bottom' | 'left' | 'right' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end' | 'left-start' | 'left-end' | 'right-start' | 'right-end';

/** 原生 top layer 保留 DOM 继承；只在展开时测量和订阅。 */
export function useAnchoredLayer(open: boolean, anchor: RefObject<HTMLElement | null>, panel: RefObject<HTMLElement | null>, placement: LayerPlacement, offset: number) {
  if (!/^(top|bottom|left|right)(-(start|end))?$/.test(placement)) throw new TypeError('浮层 placement 无效。');
  if (!Number.isFinite(offset) || offset < 0) throw new RangeError('浮层 offset 必须是非负有限数。');
  useLayoutEffect(() => {
    const element = panel.current, trigger = anchor.current;
    if (!open || !element || !trigger) return;
    if (typeof element.showPopover !== 'function') throw new Error('当前浏览器需要支持 Popover API。');
    const doc = element.ownerDocument, win = doc.defaultView!;
    element.showPopover();
    const update = () => {
      const a = trigger.getBoundingClientRect(), p = element.getBoundingClientRect(), viewport = win.visualViewport;
      const left = viewport?.offsetLeft ?? 0, top = viewport?.offsetTop ?? 0;
      const right = left + (viewport?.width ?? doc.documentElement.clientWidth), bottom = top + (viewport?.height ?? doc.documentElement.clientHeight);
      let [side, align] = placement.split('-');
      const space: Record<string, number> = { top: a.top - top, bottom: bottom - a.bottom, left: a.left - left, right: right - a.right };
      const opposite: Record<string, string> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
      const need = (side === 'top' || side === 'bottom' ? p.height : p.width) + offset;
      if (space[side!]! < need && space[opposite[side!]!]! > space[side!]!) side = opposite[side!];
      const vertical = side === 'top' || side === 'bottom', rtl = win.getComputedStyle(trigger).direction === 'rtl';
      let x = vertical ? (align === 'start' ? (rtl ? a.right - p.width : a.left) : align === 'end' ? (rtl ? a.left : a.right - p.width) : a.left + (a.width - p.width) / 2) : side === 'left' ? a.left - p.width - offset : a.right + offset;
      let y = vertical ? (side === 'top' ? a.top - p.height - offset : a.bottom + offset) : align === 'start' ? a.top : align === 'end' ? a.bottom - p.height : a.top + (a.height - p.height) / 2;
      x = Math.max(left + 8, Math.min(x, right - p.width - 8)); y = Math.max(top + 8, Math.min(y, bottom - p.height - 8));
      element.style.left = `${x}px`; element.style.top = `${y}px`; element.dataset.placement = `${side}${align ? `-${align}` : ''}`;
      const arrowOffset = (center: number, size: number) => { const edge = Math.min(12, size / 2); return Math.max(edge, Math.min(center, size - edge)); };
      element.style.setProperty('--bu-layer-arrow-x', `${arrowOffset(a.left + a.width / 2 - x - element.clientLeft, element.clientWidth)}px`);
      element.style.setProperty('--bu-layer-arrow-y', `${arrowOffset(a.top + a.height / 2 - y - element.clientTop, element.clientHeight)}px`);
    };
    update();
    const observer = new win.ResizeObserver(update); observer.observe(trigger); observer.observe(element);
    doc.addEventListener('scroll', update, true); win.addEventListener('resize', update);
    win.visualViewport?.addEventListener('resize', update); win.visualViewport?.addEventListener('scroll', update);
    return () => {
      observer.disconnect(); doc.removeEventListener('scroll', update, true); win.removeEventListener('resize', update);
      win.visualViewport?.removeEventListener('resize', update); win.visualViewport?.removeEventListener('scroll', update);
      if (element.matches(':popover-open')) element.hidePopover();
    };
  }, [open, anchor, panel, placement, offset]);
}
