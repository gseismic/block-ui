import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { CheckboxProps } from './types.js';

/** checked由原生输入或宿主拥有；半选始终同步真实DOM属性。 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, indeterminate = false, tone = 'primary', controlSize, labelPosition = 'end', className, style, inputStyle, dir, ...native }, ref,
) {
  const input = useRef<HTMLInputElement>(null);
  const mixed = useRef(indeterminate);
  useImperativeHandle(ref, () => input.current!, []);
  useLayoutEffect(() => { mixed.current = indeterminate; if (input.current) input.current.indeterminate = indeterminate; });
  if (typeof label !== 'string' || !label.trim()) throw new TypeError('Checkbox.label必须是非空字符串。');
  return <label className={classNames('bu-checkbox', className)} style={style} dir={dir}
    data-tone={tone} data-control-size={controlSize} data-label-position={labelPosition}>
    <input {...native} ref={input} type="checkbox" aria-checked={undefined} className="bu-checkbox__input" style={inputStyle} dir={dir}
      onChange={event => { native.onChange?.(event); event.currentTarget.indeterminate = mixed.current; }} />
    <span className="bu-checkbox__label">{label}</span>
  </label>;
});
