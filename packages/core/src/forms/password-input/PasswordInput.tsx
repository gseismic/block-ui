import { forwardRef, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { Input } from '../input/index.js';
import { IconButton } from '../../actions/icon-button/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { PasswordInputProps } from './types.js';

/** 只管理显隐，不复制密码值或接管原生表单。 */
export const PasswordInput = forwardRef<HTMLDivElement, PasswordInputProps>(function PasswordInput(
  { visible, defaultVisible, onVisibleChange, revealLabel = '显示密码', revealPlacement = 'end',
    controlSize, fullWidth = true, inputRef, className, style, partClassNames, partStyles, ...native }, ref,
) {
  if (visible !== undefined && defaultVisible !== undefined) throw new TypeError('PasswordInput: visible 与 defaultVisible 不能同时使用');
  if ((visible !== undefined && typeof visible !== 'boolean') || (defaultVisible !== undefined && typeof defaultVisible !== 'boolean')) throw new TypeError('PasswordInput: 显隐状态必须是 boolean');
  if (typeof revealLabel !== 'string' || !revealLabel.trim()) throw new TypeError('PasswordInput: revealLabel 必须是非空名称');
  if (revealPlacement !== 'start' && revealPlacement !== 'end') throw new TypeError('PasswordInput: revealPlacement 必须是 start 或 end');
  if (visible !== undefined && !native.disabled && typeof onVisibleChange !== 'function') throw new TypeError('PasswordInput: 受控显隐需要 onVisibleChange');
  const generatedId = useId();
  const id = native.id ?? generatedId;
  const [internalVisible, setInternalVisible] = useState(defaultVisible ?? false);
  const shown = visible ?? internalVisible;
  const input = useRef<HTMLInputElement>(null);
  const selection = useRef<{ start: number; end: number; direction: 'forward' | 'backward' | 'none'; scroll: number } | null>(null);
  useImperativeHandle(inputRef, () => input.current!, []);
  function rememberSelection() {
    const element = input.current;
    if (element && element.selectionStart !== null && element.selectionEnd !== null) {
      selection.current = { start: element.selectionStart, end: element.selectionEnd,
        direction: element.selectionDirection ?? 'none', scroll: element.scrollLeft };
    }
  }
  useLayoutEffect(() => {
    const element = input.current;
    // 原生 select 覆盖程序设置选区；React onSelect 不覆盖所有这类更新。
    element?.addEventListener('select', rememberSelection);
    return () => element?.removeEventListener('select', rememberSelection);
  }, []);
  useLayoutEffect(() => {
    const element = input.current, saved = selection.current;
    if (element && saved) {
      const restore = () => {
        element.setSelectionRange(saved.start, saved.end, saved.direction);
        element.scrollLeft = saved.scroll;
      };
      restore();
      // 浏览器可能在失焦输入改为 password 后清除选区，下一帧再恢复一次。
      const view = element.ownerDocument.defaultView;
      if (view && element.ownerDocument.activeElement !== element) {
        const frame = view.requestAnimationFrame(() => {
          if (element.ownerDocument.activeElement !== element) restore();
        });
        return () => view.cancelAnimationFrame(frame);
      }
    }
  }, [shown]);
  return <div ref={ref} className={classNames('bu-password-input', className)} style={style}
    dir={native.dir} data-full-width={fullWidth || undefined} data-reveal-placement={revealPlacement}>
    <Input {...native} id={id} ref={input} type={shown ? 'text' : 'password'}
      controlSize={controlSize} fullWidth={false}
      className={classNames('bu-password-input__input', partClassNames?.input)} style={partStyles?.input}
      onSelect={event => { rememberSelection(); native.onSelect?.(event); }}
      onBlur={event => { rememberSelection(); native.onBlur?.(event); }} />
    <IconButton type="button" aria-label={revealLabel} aria-pressed={shown} aria-controls={id}
      form={native.form} disabled={native.disabled} size={controlSize}
      className={classNames('bu-password-input__reveal', partClassNames?.reveal)} style={partStyles?.reveal}
      icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" focusable="false">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />
        {!shown && <path d="m3 3 18 18" />}
      </svg>}
      onPointerDown={event => {
        rememberSelection();
        if (input.current === input.current?.ownerDocument.activeElement) event.preventDefault();
      }}
      onClick={() => {
        if (native.disabled || input.current?.matches(':disabled')) return;
        rememberSelection();
        if (visible === undefined) setInternalVisible(!shown);
        onVisibleChange?.(!shown);
      }} />
  </div>;
});
