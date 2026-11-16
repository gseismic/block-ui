import { forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { TimeInputProps } from './types.js';

function seconds(value: unknown, field: string, allowEmpty = false): number | undefined {
  if (value === undefined || (allowEmpty && value === '')) return undefined;
  if (typeof value !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(value)) throw new TypeError(`TimeInput: ${field}必须是HH:mm或HH:mm:ss`);
  const [hour, minute, second = 0] = value.split(':').map(Number);
  return hour! * 3600 + minute! * 60 + second;
}

/** 一天内的原生时间，不推断日期、时区或跨午夜业务范围。 */
export const TimeInput = forwardRef<HTMLInputElement, TimeInputProps>(function TimeInput(
  { value, defaultValue, min, max, stepSeconds = 60, allowOvernight = false,
    variant = 'outlined', controlSize, fullWidth = true, invalid, className, ...native }, ref,
) {
  if (value !== undefined && defaultValue !== undefined) throw new TypeError('TimeInput: value与defaultValue不能同时使用');
  seconds(value, 'value', true); seconds(defaultValue, 'defaultValue', true);
  const lower = seconds(min, 'min'), upper = seconds(max, 'max');
  if (typeof allowOvernight !== 'boolean') throw new TypeError('TimeInput: allowOvernight必须是boolean');
  if (lower !== undefined && upper !== undefined && lower > upper && !allowOvernight) throw new TypeError('TimeInput: 跨午夜范围需要allowOvernight');
  if (!Number.isInteger(stepSeconds) || stepSeconds < 1 || stepSeconds > 86400) throw new TypeError('TimeInput: stepSeconds必须为1至86400的整数');
  const validity = invalid ?? native['aria-invalid'];
  return <input {...native} ref={ref} type="time" value={value} defaultValue={defaultValue} min={min} max={max} step={stepSeconds}
    className={classNames('bu-time-input', className)} aria-invalid={validity}
    data-invalid={Boolean(validity && validity !== 'false') || undefined}
    data-variant={variant} data-control-size={controlSize} data-full-width={fullWidth || undefined} />;
});
