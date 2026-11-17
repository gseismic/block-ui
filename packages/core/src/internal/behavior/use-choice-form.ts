import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

/** 业务选择负责有效性；搜索草稿不能冒充已确认值。 */
export function useChoiceForm(input: RefObject<HTMLInputElement | null>, required: boolean, hasValue: boolean, onReset: () => void, formId?: string) {
  const latest = useRef(onReset);
  useLayoutEffect(() => { latest.current = onReset; input.current?.setCustomValidity(required && !hasValue ? '请从候选项中选择。' : ''); });
  useEffect(() => {
    const element = input.current, form = element?.form;
    if (!element || !form) return;
    const pending = new Set<ReturnType<typeof setTimeout>>();
    const reset = (event: Event) => {
      // 等 React 委托的 onReset 完成后，才能判断重置是否被取消。
      const task = setTimeout(() => {
        pending.delete(task);
        if (!event.defaultPrevented && element.isConnected) latest.current();
      }, 0);
      pending.add(task);
    };
    form.addEventListener('reset', reset);
    return () => { form.removeEventListener('reset', reset); pending.forEach(clearTimeout); };
  }, [input, formId]);
}
