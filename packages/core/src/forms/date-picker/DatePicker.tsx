import { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { Input } from '../input/index.js';
import { Button } from '../../actions/button/index.js';
import { Popover } from '../../overlay/popover/index.js';
import { useManagedValue } from '../../internal/behavior/use-managed-value.js';
import { addDateDays, assertLocalDate, calendarDate, dateFormatter, daysInMonth, formatLocalDate, isoWeek, localToday, localeWeekStart, parseLocalDate, shiftDateMonth } from '../../internal/utils/local-date.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { DatePickerProps, LocalDate } from './types.js';

/** 地区输入草稿与 ISO 确认值分离；日历复用已有非模态浮层。 */
export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(function DatePicker({
  label, locale, value, defaultValue, onValueChange, onInvalidDraft, min, max, disabledDates, referenceDate,
  displayFormat = 'locale', weekStartsOn, showWeekNumbers = false, controlSize, placement = 'bottom-start',
  disabled = false, readOnly = false, required = false, invalid, name, form, id: suppliedId, className, style, onBlur, onKeyDown, ...native
}, ref) {
  for (const [key, date] of Object.entries({ value, defaultValue, min, max, referenceDate })) assertLocalDate(date, `DatePicker.${key}`);
  if (min === null || max === null || referenceDate === null) throw new TypeError('DatePicker 的日期约束和 referenceDate 不能为 null。');
  if (min !== undefined && max !== undefined && min > max) throw new RangeError('DatePicker.min 不能晚于 max。');
  if (typeof label !== 'string' || !label.trim() || typeof locale !== 'string' || !locale.trim()) throw new TypeError('DatePicker.label/locale 不能为空。');
  if (!['locale', 'iso'].includes(displayFormat)) throw new TypeError('DatePicker.displayFormat 无效。');
  if (disabledDates !== undefined && typeof disabledDates !== 'function' && !Array.isArray(disabledDates)) throw new TypeError('DatePicker.disabledDates 需要日期数组或谓词。');
  if (Array.isArray(disabledDates)) for (const date of disabledDates) { assertLocalDate(date, 'DatePicker.disabledDates'); if (date == null) throw new TypeError('DatePicker.disabledDates 不接受空日期。'); }
  const startOfWeek = weekStartsOn ?? localeWeekStart(locale);
  if (!Number.isInteger(startOfWeek) || startOfWeek < 0 || startOfWeek > 6) throw new RangeError('DatePicker.weekStartsOn 需要 0–6。');
  const [selected, change, reset] = useManagedValue<LocalDate | null>(value, defaultValue, null, onValueChange, 'DatePicker', disabled || readOnly);
  const [today] = useState(() => referenceDate ?? localToday()), reference = referenceDate ?? today;
  const format = (date: LocalDate | null) => formatLocalDate(date, locale, displayFormat);
  const [draft, setDraft] = useState(() => format(selected)), [badDraft, setBadDraft] = useState(false), [open, setOpen] = useState(false);
  const [active, setActive] = useState<LocalDate>(() => selected ?? reference);
  const generated = useId(), id = suppliedId ?? generated, helpId = `${id}-format`, errorId = `${id}-error`, monthId = `${id}-month`;
  const input = useRef<HTMLInputElement>(null), dayRef = useRef<HTMLButtonElement>(null), focusRequested = useRef(false);
  useImperativeHandle(ref, () => input.current!, []);
  const blocked = (date: LocalDate) => Boolean((min && date < min) || (max && date > max) || (typeof disabledDates === 'function' ? disabledDates(date) : disabledDates?.includes(date)));
  const error = badDraft ? '请输入有效且可选择的日期。' : selected && blocked(selected) ? '当前日期不在可选择范围。' : '';
  useLayoutEffect(() => { setDraft(formatLocalDate(selected, locale, displayFormat)); setBadDraft(false); }, [selected, locale, displayFormat]);
  useLayoutEffect(() => { input.current?.setCustomValidity(error || (draft !== format(selected) ? '请先确认日期输入。' : '')); });
  useLayoutEffect(() => { if (disabled || readOnly) setOpen(false); });
  useLayoutEffect(() => { if (open && focusRequested.current) { focusRequested.current = false; dayRef.current?.focus(); } });
  useEffect(() => {
    const element = input.current, owner = element?.form;
    if (!element || !owner) return;
    const pending = new Set<ReturnType<typeof setTimeout>>();
    const onReset = (event: Event) => { const task = setTimeout(() => { pending.delete(task); if (!event.defaultPrevented && element.isConnected) { reset(); setDraft(format(value === undefined ? defaultValue ?? null : value)); setBadDraft(false); setOpen(false); } }, 0); pending.add(task); };
    owner.addEventListener('reset', onReset);
    return () => { owner.removeEventListener('reset', onReset); pending.forEach(clearTimeout); };
  }, [form, value, defaultValue, locale, displayFormat]);
  function accept(date: LocalDate | null) {
    if (disabled || readOnly || (date !== null && blocked(date))) return false;
    if (date !== selected) change(date);
    input.current?.setCustomValidity(''); setBadDraft(false); setDraft(format(value === undefined ? date : selected)); return true;
  }
  function commitDraft() {
    const date = parseLocalDate(draft, locale, displayFormat);
    if (date === undefined || (date !== null && blocked(date))) { setBadDraft(true); input.current?.setCustomValidity('请输入有效且可选择的日期。'); onInvalidDraft?.(draft); return; }
    accept(date);
  }
  function move(date: LocalDate | null, focus = true) { if (date) { focusRequested.current = focus; setActive(date); } }
  const monthStart = `${active.slice(0, 7)}-01` as LocalDate, date = calendarDate(monthStart);
  const leading = (date.getUTCDay() - startOfWeek + 7) % 7, count = daysInMonth(date.getUTCFullYear(), date.getUTCMonth() + 1);
  const cells = Array.from({ length: Math.ceil((leading + count) / 7) * 7 }, (_, index) => index < leading || index >= leading + count ? null : addDateDays(monthStart, index - leading));
  const monthTitle = dateFormatter(locale, {year:'numeric',month:'long',day:undefined}).format(date);
  return <div className={classNames('bu-date-picker', className)} style={style} data-disabled={disabled || undefined}>
    <label htmlFor={id} className="bu-date-picker__label">{label}</label>
    <div className="bu-date-picker__field"><Input {...native} ref={input} id={id} form={form} type="text" value={draft} disabled={disabled} readOnly={readOnly} required={required}
      controlSize={controlSize} invalid={invalid ?? (Boolean(error) || undefined)} aria-invalid={invalid || Boolean(error) || native['aria-invalid']}
      aria-describedby={[native['aria-describedby'],helpId,error ? errorId : ''].filter(Boolean).join(' ')}
      onChange={event => { setDraft(event.currentTarget.value); setBadDraft(false); input.current?.setCustomValidity('请先确认日期输入。'); }}
      onBlur={event => { onBlur?.(event); if (!event.defaultPrevented && !readOnly && !disabled) commitDraft(); }}
      onKeyDown={event => { onKeyDown?.(event); if (event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229 || readOnly || disabled) return;
        if (event.key === 'Enter') { event.preventDefault(); commitDraft(); }
        if (event.key === 'ArrowDown' && event.altKey) { event.preventDefault(); setActive(selected ?? reference); setOpen(true); }
        if (event.key === 'Escape') { setDraft(format(selected)); setBadDraft(false); setOpen(false); }
      }} />
      <input type="hidden" name={name} form={form} disabled={disabled} value={selected ?? ''} />
      <Popover open={open && !disabled && !readOnly} onOpenChange={next => { if (next) setActive(selected ?? reference); setOpen(next); }}
        label={`${label}日历`} placement={placement} maxWidth={360} initialFocusRef={dayRef} className="bu-date-picker__popover"
        trigger={props => <Button {...props} disabled={disabled || readOnly} variant="outline" aria-label={`选择${label}${selected ? `，${format(selected)}` : ''}`}>▦</Button>}>
        <div className="bu-date-picker__calendar">
          <div className="bu-date-picker__month"><Button variant="ghost" aria-label="上一月" disabled={!shiftDateMonth(active,-1)} onClick={() => move(shiftDateMonth(active,-1),false)}>‹</Button>
            <span id={monthId} aria-live="polite">{monthTitle}</span><Button variant="ghost" aria-label="下一月" disabled={!shiftDateMonth(active,1)} onClick={() => move(shiftDateMonth(active,1),false)}>›</Button></div>
          <table role="grid" aria-labelledby={monthId} className="bu-date-picker__grid"><colgroup>{showWeekNumbers && <col style={{width:24}} />}<col span={7} /></colgroup><thead><tr>{showWeekNumbers && <th scope="col">周</th>}{Array.from({length:7},(_,index) => {
            const weekday = addDateDays('2026-11-15',(index+startOfWeek)%7)!;
            return <th key={index} scope="col" abbr={dateFormatter(locale,{weekday:'long',year:undefined,month:undefined,day:undefined}).format(calendarDate(weekday))}>{dateFormatter(locale,{weekday:'narrow',year:undefined,month:undefined,day:undefined}).format(calendarDate(weekday))}</th>;
          })}</tr></thead><tbody>{Array.from({length:cells.length/7},(_,row) => <tr key={row}>
            {showWeekNumbers && <th scope="row">{isoWeek(cells.slice(row*7,row*7+7).find((cell):cell is LocalDate => cell !== null)!)}</th>}
            {cells.slice(row*7,row*7+7).map((cell,column) => <td key={column} aria-selected={cell && cell === selected ? true : undefined}>{cell && <Button
              ref={cell === active ? dayRef : undefined} data-date={cell} variant={cell === selected ? 'solid' : 'ghost'} tone={cell === selected ? 'primary' : 'neutral'}
              tabIndex={cell === active ? 0 : -1} aria-label={dateFormatter(locale,{month:'long'}).format(calendarDate(cell))} aria-disabled={blocked(cell) || undefined}
              onFocus={() => { if (cell !== active) setActive(cell); }} onClick={() => { if (accept(cell)) setOpen(false); }}
              onKeyDown={event => {
                const weekday = (calendarDate(cell).getUTCDay()-startOfWeek+7)%7;
                const next = event.key === 'ArrowLeft' ? addDateDays(cell,-1) : event.key === 'ArrowRight' ? addDateDays(cell,1) : event.key === 'ArrowUp' ? addDateDays(cell,-7) : event.key === 'ArrowDown' ? addDateDays(cell,7) : event.key === 'Home' ? addDateDays(cell,-weekday) : event.key === 'End' ? addDateDays(cell,6-weekday) : event.key === 'PageUp' ? shiftDateMonth(cell,event.shiftKey?-12:-1) : event.key === 'PageDown' ? shiftDateMonth(cell,event.shiftKey?12:1) : undefined;
                if (next !== undefined) { event.preventDefault(); move(next); }
              }}>{Number(cell.slice(-2))}</Button>}</td>)}
          </tr>)}</tbody></table>
        </div>
      </Popover>
    </div>
    <span id={helpId} className="bu-date-picker__help">例如 {format(reference)}</span>
    {error && <span id={errorId} role="alert" className="bu-date-picker__error">{error}</span>}
  </div>;
});
