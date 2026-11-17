import { useLayoutEffect, type RefObject } from 'react';

const locks = new WeakMap<Document, { count: number; value: string; priority: string }>();
const pendingModals = new WeakMap<Document, Map<HTMLDialogElement, () => void>>();

/** 原生模态提供焦点约束；只管理滚动锁和合理回焦。 */
export function useModal(open: boolean, panel: RefObject<HTMLDialogElement | null>, initialFocusRef?: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const element = panel.current;
    if (!open || !element) return;
    const doc = element.ownerDocument, style = doc.documentElement.style;
    const pending = pendingModals.get(doc) ?? new Map<HTMLDialogElement, () => void>();
    pendingModals.set(doc, pending);
    let active = true, dispose: (() => void) | undefined;
    const activate = () => {
      if (!active || pending.get(element) !== activate) return;
      // 同批子 layout effect 先运行；原生顶层必须先打开祖先，再打开后代。
      let ancestor = element.parentElement?.closest('dialog');
      while (ancestor) { pending.get(ancestor)?.(); ancestor = ancestor.parentElement?.closest('dialog'); }
      if (!active || pending.get(element) !== activate) return;
      pending.delete(element);
      if (!element.isConnected) return;
      const previous = doc.activeElement as HTMLElement | null;
      element.showModal();
      // 原生聚焦可触发宿主同步卸载，尚未登记滚动锁时也要关闭。
      if (!active) { if (element.open) element.close(); return; }
      const lock = locks.get(doc) ?? { count: 0, value: style.getPropertyValue('overflow'), priority: style.getPropertyPriority('overflow') };
      lock.count++; locks.set(doc, lock); style.setProperty('overflow', 'hidden');
      dispose = () => {
        const focusedInside = element.contains(doc.activeElement);
        if (element.open) element.close();
        lock.count--;
        if (!lock.count) { if (lock.value) style.setProperty('overflow', lock.value, lock.priority); else style.removeProperty('overflow'); locks.delete(doc); }
        if (focusedInside && previous?.isConnected && !previous.closest('[inert]')) previous.focus();
      };
      if (initialFocusRef?.current && element.contains(initialFocusRef.current)) initialFocusRef.current.focus();
    };
    pending.set(element, activate);
    doc.defaultView!.queueMicrotask(() => {
      for (const start of pending.values()) start();
      if (!pending.size && pendingModals.get(doc) === pending) pendingModals.delete(doc);
    });
    return () => {
      active = false;
      if (pending.get(element) === activate) pending.delete(element);
      if (!pending.size && pendingModals.get(doc) === pending) pendingModals.delete(doc);
      dispose?.();
    };
  }, [open, panel, initialFocusRef]);
}
