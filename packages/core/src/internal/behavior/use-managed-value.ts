import { useState } from 'react';

/** 共享受控规则，不合并不同业务值或自动发出变更。 */
export function useManagedValue<Value>(value: Value | undefined, defaultValue: Value | undefined, fallback: Value,
  onChange: ((value: Value) => void) | undefined, name: string, disabled = false) {
  if (value !== undefined && defaultValue !== undefined) throw new TypeError(`${name} 不能同时提供受控和默认值。`);
  if (value !== undefined && !disabled && !onChange) throw new TypeError(`${name} 受控状态需要回调或 disabled。`);
  const [internal, setInternal] = useState<Value>(() => defaultValue ?? fallback);
  return [value === undefined ? internal : value, (next: Value) => {
    if (disabled) return;
    if (value === undefined) setInternal(next); onChange?.(next);
  }, () => { if (value === undefined) setInternal(defaultValue ?? fallback); }] as const;
}
