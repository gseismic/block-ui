import { forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { InputProps } from './types.js';

/** 不复制值状态，浏览器与宿主保持原生输入、选择、表单及输入法语义。 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { variant = 'outlined', controlSize, fullWidth = true, invalid,
    className, type = 'text', ...native }, ref,
) {
  const validity = invalid ?? native['aria-invalid'];
  return <input
    {...native}
    ref={ref}
    type={type}
    className={classNames('bu-input', className)}
    aria-invalid={validity}
    data-invalid={Boolean(validity && validity !== 'false') || undefined}
    data-variant={variant}
    data-control-size={controlSize}
    data-full-width={fullWidth || undefined}
  />;
});
