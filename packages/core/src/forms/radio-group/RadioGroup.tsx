import { forwardRef, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { RadioGroupProps } from './types.js';

/** 单一选中键保持动态选项稳定；键盘、校验与表单仍由原生radio负责。 */
export const RadioGroup = forwardRef<HTMLFieldSetElement, RadioGroupProps>(function RadioGroup(
  { label, items, name, value, defaultValue, onValueChange, required, disabled, form,
    orientation = 'vertical', variant = 'radio', gap, controlSize, className, style, ...native }, ref,
) {
  const id = useId(), root = useRef<HTMLFieldSetElement>(null), initial = useRef(defaultValue ?? null);
  const [uncontrolled, setUncontrolled] = useState<string | null>(defaultValue ?? null);
  const controlled = value !== undefined, selected = controlled ? value : uncontrolled;
  useImperativeHandle(ref, () => root.current!, []);
  useLayoutEffect(() => {
    for (const input of root.current?.querySelectorAll<HTMLInputElement>('.bu-radio-group__input') ?? []) {
      const original = controlled ? input.checked : input.value === initial.current;
      if (input.defaultChecked !== original) input.defaultChecked = original;
    }
  });
  useLayoutEffect(() => {
    const element = root.current, view = element?.ownerDocument.defaultView;
    if (controlled || !element || !view) return;
    const pending = new Set<number>(), eventRoot = element.getRootNode();
    const reset = (event: Event) => {
      if (event.target !== element.form) return;
      const timer = view.setTimeout(() => { pending.delete(timer); if (!event.defaultPrevented) setUncontrolled(initial.current); }, 0);
      pending.add(timer);
    };
    eventRoot.addEventListener('reset', reset);
    return () => { eventRoot.removeEventListener('reset', reset); for (const timer of pending) view.clearTimeout(timer); };
  }, [controlled]);
  if (typeof label !== 'string' || !label.trim()) throw new TypeError('RadioGroup.label必须是非空字符串。');
  if (name !== undefined && (typeof name !== 'string' || !name.trim())) throw new TypeError('RadioGroup.name必须是非空字符串。');
  if (value !== undefined && defaultValue !== undefined) throw new TypeError('RadioGroup.value与defaultValue不能同时提供。');
  if ([value, defaultValue].some(key => key !== undefined && key !== null && typeof key !== 'string')) throw new TypeError('RadioGroup值必须是字符串或null。');
  if (controlled && !disabled && typeof onValueChange !== 'function') throw new TypeError('RadioGroup.value需要onValueChange或disabled。');
  if (!Array.isArray(items)) throw new TypeError('RadioGroup.items必须是数组。');
  const keys = new Set<string>();
  for (const item of items) {
    if (!item || typeof item.key !== 'string' || typeof item.label !== 'string' || !item.label.trim() || keys.has(item.key)) throw new TypeError('RadioGroup.items需要唯一字符串key与非空label。');
    keys.add(item.key);
  }
  const spacing = gap !== undefined && Number.isFinite(gap) && gap >= 0 ? `${gap}px` : undefined;
  return <fieldset {...native} ref={root} disabled={disabled} form={form} className={classNames('bu-radio-group', className)}
    data-orientation={orientation} data-variant={variant} data-control-size={controlSize}
    style={{ ...(spacing === undefined ? {} : { '--bu-radio-group-gap': spacing }), ...style }}>
    <legend className="bu-radio-group__legend">{label}</legend>
    <div className="bu-radio-group__items">{items.map(item => <label key={item.key} className="bu-radio-group__option">
      <input className="bu-radio-group__input" type="radio" name={name ?? `bu-radio-${id}`} form={form}
        value={item.key} checked={selected === item.key} disabled={item.disabled} required={required}
        onChange={event => {
          if (!event.currentTarget.checked || event.defaultPrevented || event.nativeEvent.defaultPrevented) return;
          if (!controlled) setUncontrolled(item.key);
          onValueChange?.(item.key);
        }} />
      <span className="bu-radio-group__label">{item.label}</span>
    </label>)}</div>
  </fieldset>;
});
