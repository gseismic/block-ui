import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { DatePicker } from '../date-picker/index.js';
import { useManagedValue } from '../../internal/behavior/use-managed-value.js';
import { assertLocalDate } from '../../internal/utils/local-date.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { DateRange, DateRangePickerProps } from './types.js';

function validateRange(range: DateRange | undefined) {
  if (range === undefined) return;
  if (!range || !('start' in range) || !('end' in range)) throw new TypeError('DateRangePicker 需要 start/end，可显式为 null。');
  assertLocalDate(range.start, 'DateRangePicker.start'); assertLocalDate(range.end, 'DateRangePicker.end');
  if (range.start === undefined || range.end === undefined || (range.start && range.end && range.start > range.end)) throw new TypeError('DateRangePicker 结束日期不能早于开始日期。');
}
/** 两个日期共享同一个范围来源；未完成选择不产生完整提交。 */
export const DateRangePicker = forwardRef<HTMLFieldSetElement, DateRangePickerProps>(function DateRangePicker({
  label, locale, value, defaultValue, onValueChange, onCommit, startLabel = '开始日期', endLabel = '结束日期', separator = '至', layout = 'inline',
  min, max, disabledDates, referenceDate, controlSize, displayFormat, weekStartsOn, showWeekNumbers, disabled = false, readOnly = false,
  required = false, nameStart, nameEnd, form, className, style, ...native
}, ref) {
  validateRange(value); validateRange(defaultValue);
  if (typeof label !== 'string' || !label.trim() || !['inline','stacked'].includes(layout)) throw new TypeError('DateRangePicker 的名称或布局无效。');
  const [range, change, reset] = useManagedValue<DateRange>(value,defaultValue,{start:null,end:null},onValueChange,'DateRangePicker',disabled || readOnly);
  const root = useRef<HTMLFieldSetElement>(null), start = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref,() => root.current!,[]);
  useEffect(() => {
    const owner = start.current?.form; if (!owner) return;
    const pending = new Set<ReturnType<typeof setTimeout>>();
    const listener = (event: Event) => { const task = setTimeout(() => { pending.delete(task); if (!event.defaultPrevented && root.current?.isConnected) reset(); },0); pending.add(task); };
    owner.addEventListener('reset',listener);return () => {owner.removeEventListener('reset',listener);pending.forEach(clearTimeout);};
  },[form,value,defaultValue]);
  function update(next: DateRange) { change(next); if(next.start && next.end) onCommit?.({start:next.start,end:next.end}); }
  const common = {locale,min,max,disabledDates,referenceDate,controlSize,displayFormat,weekStartsOn,showWeekNumbers,disabled,readOnly,required,form};
  return <fieldset {...native} ref={root} form={form} disabled={disabled} className={classNames('bu-date-range-picker',className)} data-layout={layout} style={style}>
    <legend>{label}</legend><div className="bu-date-range-picker__fields">
      <DatePicker {...common} ref={start} label={startLabel} name={nameStart} value={range.start} onValueChange={date => update({start:date,end:date && range.end && date > range.end ? null : range.end})} />
      <span className="bu-date-range-picker__separator" aria-hidden="true">{separator}</span>
      <DatePicker {...common} label={endLabel} name={nameEnd} min={range.start && (!min || range.start > min) ? range.start : min} value={range.end} onValueChange={date => update({start:range.start,end:date})} />
    </div>
  </fieldset>;
});
