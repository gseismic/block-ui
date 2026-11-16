import { forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { SwitchProps } from './types.js';

/** 状态只来自原生checked；视觉文案不参与固定可访问名称。 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { label, tone = 'primary', controlSize, labelPosition = 'start', showStateText = false,
    stateText = { on: '开启', off: '关闭' }, className, style, dir, ...native }, ref,
) {
  if (typeof label !== 'string' || !label.trim()) throw new TypeError('Switch.label必须是非空字符串。');
  return <label className={classNames('bu-switch', className)} style={style} dir={dir}
    data-tone={tone} data-control-size={controlSize} data-label-position={labelPosition}>
    <input {...native} ref={ref} type="checkbox" role="switch" aria-checked={undefined} dir={dir} className="bu-switch__input" />
    <span className="bu-switch__control" aria-hidden="true">
      <span className="bu-switch__track"><span className="bu-switch__thumb" /></span>
      {showStateText && <span className="bu-switch__state"><span className="bu-switch__on">{stateText.on}</span><span className="bu-switch__off">{stateText.off}</span></span>}
    </span>
    <span className="bu-switch__label">{label}</span>
  </label>;
});
