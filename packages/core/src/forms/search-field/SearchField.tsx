import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '../../actions/button/index.js';
import { Input } from '../input/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { SearchFieldProps } from './types.js';

/** 组合只发送搜索意图，不创建 form，不请求数据。 */
export const SearchField = forwardRef<HTMLDivElement, SearchFieldProps>(function SearchField(
  { value, defaultValue = '', onValueChange, onSearch, submitLabel = '搜索', clearLabel = '清空搜索',
    allowClear = false, loading = false, disabled = false, readOnly, controlSize, variant,
    buttonVariant = 'solid', fullWidth = true, inputRef, partStyles, partClassNames,
    className, style, ...native }, ref,
) {
  const controlled = value !== undefined;
  const [draft, setDraft] = useState(defaultValue);
  const query = controlled ? value : draft;
  const input = useRef<HTMLInputElement>(null);
  const composing = useRef(false);
  const resetValue = useRef(defaultValue);
  useLayoutEffect(() => { resetValue.current = defaultValue; }, [defaultValue]);
  useImperativeHandle(inputRef, () => input.current!, []);

  useEffect(() => {
    const element = input.current, form = element?.form;
    if (controlled || !element || !form) return;
    const pending = new Set<ReturnType<typeof setTimeout>>();
    const reset = (event: Event) => {
      // 微任务可能早于 React 委托的 onReset；任务需等本次事件分发结束。
      const task = setTimeout(() => {
        pending.delete(task);
        if (!event.defaultPrevented && element.isConnected) setDraft(resetValue.current);
      }, 0);
      pending.add(task);
    };
    form.addEventListener('reset', reset);
    return () => {
      form.removeEventListener('reset', reset);
      pending.forEach(clearTimeout);
    };
  }, [controlled, native.form]);

  function change(next: string) {
    if (!controlled) setDraft(next);
    onValueChange?.(next);
  }
  function search() {
    if (disabled || loading || input.current?.matches(':disabled')) return;
    if (input.current && !input.current.reportValidity()) return;
    onSearch(query);
  }
  return <div ref={ref} dir={native.dir} className={classNames('bu-search-field', className)} style={style}
    data-full-width={fullWidth || undefined} data-clearable={allowClear || undefined} aria-busy={loading || undefined}>
    <Input {...native} ref={input} type="search" value={query} onChange={event => change(event.currentTarget.value)}
      disabled={disabled} readOnly={readOnly} controlSize={controlSize} variant={variant} fullWidth={false}
      className={classNames('bu-search-field__input', partClassNames?.input)} style={partStyles?.input}
      onCompositionStart={event => { composing.current = true; native.onCompositionStart?.(event); }}
      onCompositionEnd={event => { composing.current = false; native.onCompositionEnd?.(event); }}
      onKeyDown={event => {
        native.onKeyDown?.(event);
        if (event.defaultPrevented || event.key !== 'Enter') return;
        if (composing.current || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
        event.preventDefault();
        if (!event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) search();
      }} />
    <svg className="bu-search-field__icon" width="18" height="18" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.75" /><path d="m16 16 5 5" />
    </svg>
    {allowClear && query.length > 0 && <Button type="button" variant="ghost" tone="neutral" size={controlSize}
      disabled={disabled || readOnly} aria-label={clearLabel}
      className={classNames('bu-search-field__clear', partClassNames?.clear)} style={partStyles?.clear}
      onClick={() => {
        if (disabled || readOnly || input.current?.matches(':disabled')) return;
        change('');
        input.current?.focus();
      }}>清空</Button>}
    <Button type="button" variant={buttonVariant} size={controlSize} disabled={disabled} loading={loading}
      className={classNames('bu-search-field__submit', partClassNames?.submit)} style={partStyles?.submit}
      onClick={search}>{submitLabel}</Button>
  </div>;
});
