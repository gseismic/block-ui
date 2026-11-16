import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { Input } from '../input/index.js';
import { Button } from '../../actions/button/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import { compareDecimal, decimalIssue, formatDecimal, isDecimal, parseDecimalDraft, stepDecimal } from '../../internal/utils/decimal.js';
import type { NumberInputInvalidReason, NumberInputProps } from './types.js';

const messages = { syntax: '请输入普通十进制数值', required: '请填写数值', min: '数值低于最小值', max: '数值超过最大值', step: '数值不符合步长', uncommitted: '请按Enter或离开输入框确认数值' };

/** 编辑草稿与提交值分开；隐藏字段只提交未经显示格式化的有效业务值。 */
export const NumberInput = forwardRef<HTMLDivElement, NumberInputProps>(function NumberInput(
  { value, defaultValue, onValueChange, onDraftChange, onInvalidDraft, min, max, step, name,
    grouping = false, fractionDigits, showSteppers = false, decrementLabel = '减少数值', incrementLabel = '增加数值',
    controlSize, variant, fullWidth = true, invalid, inputRef, className, style, partClassNames, partStyles, ...native }, ref,
) {
  if (value !== undefined && defaultValue !== undefined) throw new TypeError('NumberInput: value与defaultValue不能同时使用');
  for (const [field, candidate] of Object.entries({ value, defaultValue, min, max, step })) {
    if (candidate !== undefined && !((field === 'value' || field === 'defaultValue') && candidate === null) && !isDecimal(candidate)) throw new TypeError(`NumberInput: ${field}必须是最多1000字符的普通十进制字符串`);
  }
  if (min !== undefined && max !== undefined && compareDecimal(min, max) > 0) throw new TypeError('NumberInput: min不能大于max');
  if (step !== undefined && compareDecimal(step, '0') <= 0) throw new TypeError('NumberInput: step必须大于0');
  if (fractionDigits !== undefined && (!Number.isInteger(fractionDigits) || fractionDigits < 0 || fractionDigits > 20)) throw new TypeError('NumberInput: fractionDigits必须是0至20的整数');
  if (typeof decrementLabel !== 'string' || !decrementLabel.trim() || typeof incrementLabel !== 'string' || !incrementLabel.trim()) throw new TypeError('NumberInput: 步进按钮必须有名称');
  if (value !== undefined && !native.readOnly && !native.disabled && typeof onValueChange !== 'function') throw new TypeError('NumberInput: 受控编辑需要onValueChange');
  const controlled = value !== undefined;
  const [internal, setInternal] = useState(defaultValue ?? null);
  const committed = controlled ? value : internal;
  const [draft, setDraft] = useState(''), [dirty, setDirty] = useState(false), [focused, setFocused] = useState(false), [attempted, setAttempted] = useState(false);
  const input = useRef<HTMLInputElement>(null), composing = useRef(false), resetValue = useRef(defaultValue ?? null);
  const compositionTask = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), latestCommit = useRef<(() => boolean) | undefined>(undefined);
  const focusRequest = useRef(0), focusSelection = useRef<{ start: number; end: number; direction: 'forward' | 'backward' | 'none' } | null>(null);
  const text = dirty ? draft : focused ? committed ?? '' : formatDecimal(committed, grouping, fractionDigits);
  const candidate = dirty ? parseDecimalDraft(draft) : committed;
  const issue = candidate === undefined ? 'syntax' : decimalIssue(candidate, min, max, step, native.required);
  useImperativeHandle(inputRef, () => input.current!, []);
  useLayoutEffect(() => { resetValue.current = defaultValue ?? null; }, [defaultValue]);
  useLayoutEffect(() => { setDirty(false); setAttempted(false); }, [committed]);
  useLayoutEffect(() => {
    const reason = issue ?? (dirty && candidate !== committed ? 'uncommitted' : undefined);
    input.current?.setCustomValidity(native.readOnly || native.disabled || !reason ? '' : messages[reason]);
  }, [issue, dirty, candidate, committed, native.readOnly, native.disabled]);
  useEffect(() => {
    const element = input.current, form = element?.form;
    if (!element || !form) return;
    const pending = new Set<ReturnType<typeof setTimeout>>();
    const reset = (event: Event) => {
      const task = setTimeout(() => {
        pending.delete(task);
        if (!event.defaultPrevented && element.isConnected) {
          if (!controlled) setInternal(resetValue.current);
          setDirty(false); setAttempted(false); composing.current = false;
        }
      }, 0);
      pending.add(task);
    };
    form.addEventListener('reset', reset);
    return () => { form.removeEventListener('reset', reset); pending.forEach(clearTimeout); };
  }, [controlled, native.form]);
  useEffect(() => () => { clearTimeout(compositionTask.current); focusRequest.current++; }, []);

  function editable() { return !native.readOnly && !native.disabled && !input.current?.matches(':disabled'); }
  function accept(next: string | null) {
    if (!controlled) setInternal(next);
    setDirty(false); setAttempted(false);
    // 不让未变化的受控拒绝清除旧值的约束；接受后的最终值由布局阶段再次校验。
    const remaining = decimalIssue(controlled ? committed : next, min, max, step, native.required);
    input.current?.setCustomValidity(remaining ? messages[remaining] : '');
    if (next !== committed) onValueChange?.(next);
  }
  function reject(reason: NumberInputInvalidReason) { setAttempted(true); onInvalidDraft?.(draft, reason); }
  function commit() {
    if (!editable()) return true;
    if (composing.current || !dirty) return !issue;
    if (issue) { reject(issue); return false; }
    accept(candidate!); return true;
  }
  function move(direction: 1 | -1) {
    if (!editable() || composing.current) return;
    if (candidate === undefined) { reject('syntax'); return; }
    const next = stepDecimal(candidate, direction, min, max, step);
    if (next !== null) accept(next);
  }
  useLayoutEffect(() => { latestCommit.current = commit; });
  useLayoutEffect(() => {
    const saved = focusSelection.current, element = input.current;
    if (focused && saved && element && element.ownerDocument.activeElement === element) {
      element.setSelectionRange(saved.start, saved.end, saved.direction);
      focusSelection.current = null;
    }
  }, [focused]);
  const blocked = native.disabled || native.readOnly;
  return <div ref={ref} className={classNames('bu-number-input', className)} style={style} dir={native.dir} data-full-width={fullWidth || undefined}>
    <Input {...native} ref={input} type="text" inputMode="decimal" value={text} controlSize={controlSize} variant={variant} fullWidth={false}
      invalid={invalid ?? (attempted ? Boolean(issue) : undefined)}
      className={classNames('bu-number-input__input', partClassNames?.input)} style={partStyles?.input}
      onChange={event => { if (!editable()) return; focusRequest.current++; focusSelection.current = null; setFocused(true); setDraft(event.currentTarget.value); setDirty(true); setAttempted(false); onDraftChange?.(event.currentTarget.value); }}
      onFocus={event => {
        const element = event.currentTarget, raw = committed ?? '';
        if (!dirty && element.value !== raw) {
          const request = ++focusRequest.current;
          // 原生select()会先触发focus再设置选区；待其完成后映射选区，再切回原值。
          queueMicrotask(() => {
            if (request !== focusRequest.current || element.ownerDocument.activeElement !== element) return;
            const previous = element.value, start = element.selectionStart, end = element.selectionEnd;
            const position = (offset: number) => offset === previous.length ? raw.length : Math.min(raw.length, previous.slice(0, offset).replaceAll(',', '').length);
            if (start !== null && end !== null) focusSelection.current = { start: position(start), end: position(end), direction: element.selectionDirection ?? 'none' };
            setFocused(true);
          });
        } else setFocused(true);
        native.onFocus?.(event);
      }}
      onBlur={event => { focusRequest.current++; focusSelection.current = null; native.onBlur?.(event); if (!event.defaultPrevented) commit(); setFocused(false); }}
      onCompositionStart={event => { composing.current = true; native.onCompositionStart?.(event); }}
      onCompositionEnd={event => {
        composing.current = false; native.onCompositionEnd?.(event);
        if (input.current?.ownerDocument.activeElement !== input.current) {
          clearTimeout(compositionTask.current);
          // 失焦后才结束的组合输入，等待最终change完成，再按最新草稿和约束确认。
          compositionTask.current = setTimeout(() => {
            if (input.current?.ownerDocument.activeElement !== input.current) latestCommit.current?.();
          }, 0);
        }
      }}
      onKeyDown={event => {
        native.onKeyDown?.(event);
        if (event.defaultPrevented || !editable() || composing.current || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === 'Enter' && !commit()) event.preventDefault();
        if (event.key === 'Escape' && dirty) { event.preventDefault(); setDirty(false); setAttempted(false); }
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') { event.preventDefault(); move(event.key === 'ArrowUp' ? 1 : -1); }
      }} />
    <input type="hidden" name={name} value={committed ?? ''} disabled={native.disabled} form={native.form} />
    {showSteppers && ([-1, 1] as const).map(direction => {
      const part = direction === -1 ? 'decrement' : 'increment';
      return <Button key={part} type="button" variant="outline" tone="neutral" size={controlSize} form={native.form}
        aria-label={direction === -1 ? decrementLabel : incrementLabel}
        disabled={blocked || (candidate !== undefined && stepDecimal(candidate, direction, min, max, step) === null)}
        className={classNames('bu-number-input__step', partClassNames?.[part])} style={partStyles?.[part]}
        onPointerDown={event => { if (input.current === input.current?.ownerDocument.activeElement) event.preventDefault(); }}
        onClick={() => move(direction)}>{direction === -1 ? '−' : '+'}</Button>;
    })}
  </div>;
});
