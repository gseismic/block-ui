import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

/** 业务选择负责有效性；搜索草稿不能冒充已确认值。 */
export function useChoiceForm(input: RefObject<HTMLInputElement | null>, required: boolean, hasValue: boolean, onReset: () => void, formId?: string) {
  const latest = useRef(onReset);
  useLayoutEffect(() => { latest.current = onReset; input.current?.setCustomValidity(required && !hasValue ? '请从候选项中选择。' : ''); });
  useEffect(() => {
    const form = input.current?.form;
    if (!form) return;
    let active = true;
    const reset = (event: Event) => { queueMicrotask(() => { if (active && !event.defaultPrevented) latest.current(); }); };
    form.addEventListener('reset', reset);
    return () => { active = false; form.removeEventListener('reset', reset); };
  }, [input, formId]);
}
