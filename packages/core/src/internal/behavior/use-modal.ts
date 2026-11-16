import { useLayoutEffect, type RefObject } from 'react';

const locks = new WeakMap<Document, { count: number; value: string; priority: string }>();

/** 原生模态提供焦点约束；只管理滚动锁和合理回焦。 */
export function useModal(open: boolean, panel: RefObject<HTMLDialogElement | null>, initialFocusRef?: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const element = panel.current;
    if (!open || !element) return;
    const doc = element.ownerDocument, previous = doc.activeElement as HTMLElement | null, style = doc.documentElement.style;
    const lock = locks.get(doc) ?? { count: 0, value: style.getPropertyValue('overflow'), priority: style.getPropertyPriority('overflow') };
    lock.count++; locks.set(doc, lock); style.setProperty('overflow', 'hidden');
    element.showModal();
    if (initialFocusRef?.current && element.contains(initialFocusRef.current)) initialFocusRef.current.focus();
    return () => {
      const focusedInside = element.contains(doc.activeElement);
      if (element.open) element.close();
      lock.count--;
      if (!lock.count) { if (lock.value) style.setProperty('overflow', lock.value, lock.priority); else style.removeProperty('overflow'); locks.delete(doc); }
      if (focusedInside && previous?.isConnected && !previous.closest('[inert]')) previous.focus();
    };
  }, [open, panel, initialFocusRef]);
}
