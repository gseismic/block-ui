import { forwardRef, useImperativeHandle, useRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import { useTextareaAutosize } from './use-textarea-autosize.js';
import type { TextareaProps } from './types.js';

const rowsValue = (value: number | undefined, fallback: number) => value !== undefined && Number.isSafeInteger(value) && value > 0 ? value : fallback;

/** 值/选择/输入法保留原生语义，autosize只派生当前DOM的高度。 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { variant = 'outlined', controlSize, fullWidth = true, invalid, rows = 3, resize = 'vertical', autosize = false,
    minRows, maxRows, className, style, ...native }, ref,
) {
  const element = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => element.current!, []);
  const initialRows = rowsValue(rows, 3), minimum = rowsValue(minRows, initialRows), maximum = Math.max(minimum, rowsValue(maxRows, 8));
  const active = autosize && style?.height === undefined && (style?.resize === undefined || style.resize === 'none');
  const { height, measure } = useTextareaAutosize(element, active, minimum, maximum);
  const validity = invalid ?? native['aria-invalid'];
  return <textarea {...native} ref={element} rows={active ? minimum : initialRows} className={classNames('bu-textarea', className)}
    aria-invalid={validity} data-invalid={Boolean(validity && validity !== 'false') || undefined}
    data-variant={variant} data-control-size={controlSize} data-full-width={fullWidth || undefined}
    data-resize={resize} data-autosize={active ? '' : undefined}
    style={{ ...style, ...(active && height !== undefined ? { height } : {}) }}
    onChange={event => { native.onChange?.(event); measure(); }} />;
});
