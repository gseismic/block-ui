import { forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { SelectProps } from './types.js';

/** 菜单、键盘与表单归浏览器；缺失业务key显示空项，不暗选其他业务值。 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { items, value, defaultValue, placeholder = '请选择', multiple,
    variant = 'outlined', controlSize, fullWidth = true, invalid, className, ...native }, ref,
) {
  if (multiple !== undefined) throw new TypeError('Select只支持单选，多选请使用独立组件。');
  if (value !== undefined && defaultValue !== undefined) throw new TypeError('Select.value与defaultValue不能同时提供。');
  if ([value, defaultValue].some(key => key !== undefined && typeof key !== 'string')) throw new TypeError('Select值必须是字符串，空字符串表示空业务值。');
  if (value !== undefined && !native.disabled && typeof native.onChange !== 'function') throw new TypeError('Select.value需要onChange或disabled。');
  if (typeof placeholder !== 'string' || !placeholder.trim()) throw new TypeError('Select.placeholder必须是非空字符串。');
  if (!Array.isArray(items)) throw new TypeError('Select.items必须是数组。');
  const keys = new Set<string>();
  for (const item of items) {
    if (!item || typeof item.key !== 'string' || !item.key.length || keys.has(item.key) || typeof item.label !== 'string' || !item.label.trim()) throw new TypeError('Select.items需要唯一非空字符串key与非空label，空key保留给空项。');
    keys.add(item.key);
  }
  const selected = value === undefined ? undefined : keys.has(value) ? value : '';
  const initial = defaultValue !== undefined && keys.has(defaultValue) ? defaultValue : '';
  const validity = invalid ?? native['aria-invalid'];
  return <select {...native} ref={ref} value={selected} defaultValue={value === undefined ? initial : undefined} multiple={false}
    className={classNames('bu-select', className)} aria-invalid={validity}
    data-invalid={Boolean(validity && validity !== 'false') || undefined}
    data-variant={variant} data-control-size={controlSize} data-full-width={fullWidth || undefined}>
    <option value="">{placeholder}</option>
    {items.map(item => <option key={item.key} value={item.key} disabled={item.disabled}>{item.label}</option>)}
  </select>;
});
