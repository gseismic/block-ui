import { forwardRef } from 'react';
import { Button } from '../button/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { IconButtonProps } from './types.js';

/** 仅改变按钮的内容与形状，原生交互和忙碌语义复用 Button。 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { shape = 'square', variant = 'ghost', tone = 'neutral', className, style, ...button }, ref,
) {
  return <Button {...button} ref={ref} variant={variant} tone={tone}
    className={classNames('bu-icon-button', className)} data-shape={shape}
    style={{ ...(shape === 'circle' ? { '--bu-button-radius': '9999px' } : {}), ...style }} />;
});
