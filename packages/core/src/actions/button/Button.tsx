import { forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { ButtonProps } from './types.js';

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { children, variant = 'solid', tone = 'primary', size, fullWidth = false,
    iconPosition = 'start', icon, loading = false, loadingLabel,
    disabled = false, className, type = 'button', ...native }, ref,
) {
  const hasIcon = icon != null && typeof icon !== 'boolean' && icon !== '';
  return (
    <button
      {...native}
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || native['aria-busy']}
      className={classNames('bu-button', className)}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-full-width={fullWidth || undefined}
      data-icon-position={iconPosition}
      data-loading={loading || undefined}
      data-loading-label={loading && loadingLabel !== undefined || undefined}
    >
      {loading ? <span className="bu-button__busy" aria-hidden="true" /> : null}
      {hasIcon ? <span className="bu-button__icon" aria-hidden="true">{icon}</span> : null}
      <span className="bu-button__label">{loading ? loadingLabel ?? children : children}</span>
    </button>
  );
});
