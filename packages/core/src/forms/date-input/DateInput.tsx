import { forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { DateInputProps } from './types.js';

function checkDate(value: unknown, field: string, allowEmpty = false) {
  if (value === undefined || (allowEmpty && value === '')) return;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new TypeError(`DateInput: ${field} 必须是 YYYY-MM-DD`);
  const year = Number(value.slice(0, 4)), month = Number(value.slice(5, 7)), day = Number(value.slice(8, 10));
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (year === 0 || month < 1 || month > 12 || day < 1 || day > days[month - 1]!) throw new TypeError(`DateInput: ${field} 不是有效日期`);
}

/** 原生日期输入；不进行时区转换、值裁剪或日期归一化。 */
export const DateInput = forwardRef<HTMLInputElement, DateInputProps>(function DateInput(
  { value, defaultValue, min, max, step, variant = 'outlined', controlSize,
    fullWidth = true, invalid, className, ...native }, ref,
) {
  if (value !== undefined && defaultValue !== undefined) throw new TypeError('DateInput: value 与 defaultValue 不能同时使用');
  checkDate(value, 'value', true);
  checkDate(defaultValue, 'defaultValue', true);
  checkDate(min, 'min');
  checkDate(max, 'max');
  if (min !== undefined && max !== undefined && min > max) throw new TypeError('DateInput: min 不能晚于 max');
  if (step !== undefined && step !== 'any' && (typeof step !== 'number' || !Number.isFinite(step) || step <= 0)) throw new TypeError('DateInput: step 必须为正有限天数或 any');
  const validity = invalid ?? native['aria-invalid'];
  return <input {...native} ref={ref} type="date" value={value} defaultValue={defaultValue} min={min} max={max} step={step}
    className={classNames('bu-date-input', className)} aria-invalid={validity}
    data-invalid={Boolean(validity && validity !== 'false') || undefined}
    data-variant={variant} data-control-size={controlSize} data-full-width={fullWidth || undefined} />;
});
