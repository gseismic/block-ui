import { Children, forwardRef, useId } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { TagProps } from './types.js';

/** 选择与关闭各用原生按钮；只发送意图，宿主管理选中、集合和删除后的焦点。 */
export const Tag = forwardRef<HTMLSpanElement, TagProps>(function Tag(
  { children, itemKey, onClick, selected, removable = false, onRemove, removeLabel, disabled = false,
    tone = 'neutral', variant = 'soft', size = 'sm', className, style, ...native }, ref,
) {
  const id = useId();
  if (selected !== undefined && !disabled && typeof onClick !== 'function') throw new TypeError('可选择的Tag需要onClick，或显式disabled。');
  if (removable && !disabled && typeof onRemove !== 'function') throw new TypeError('可移除的Tag需要onRemove，或显式disabled。');
  if (!Children.toArray(children).some(node => typeof node !== 'string' || node.trim().length > 0)) return null;
  const labelId = `${id}-label`, removeId = `${id}-remove`;
  const customName = removeLabel?.trim() || undefined;
  const label = <span className="bu-tag__label" id={labelId}>{children}</span>;
  return <span {...native} ref={ref} className={classNames('bu-tag', className)} style={style}
    data-tone={tone} data-variant={variant} data-size={size} data-selected={selected ? '' : undefined}
    data-disabled={disabled ? '' : undefined} aria-disabled={disabled ? true : undefined}>
    {onClick !== undefined || selected !== undefined
      ? <button type="button" className="bu-tag__main" disabled={disabled} aria-pressed={selected} onClick={onClick}>{label}</button>
      : label}
    {removable && <button type="button" className="bu-tag__remove" disabled={disabled}
      aria-label={customName} aria-labelledby={customName ? undefined : `${removeId} ${labelId}`}
      onClick={event => { event.stopPropagation(); if (!event.defaultPrevented && !disabled) onRemove?.(itemKey, event); }}>
      {!customName && <span className="bu-tag__remove-caption" id={removeId}>移除</span>}
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false"><path d="m3 3 6 6m0-6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
    </button>}
  </span>;
});
