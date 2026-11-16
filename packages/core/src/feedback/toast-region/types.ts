import type { CSSProperties, HTMLAttributes } from 'react';
import type { AlertSeverity } from '../alert/index.js';
export type ToastItem = { key: string; message: string; severity: AlertSeverity; durationMs?: number | undefined };
export type ToastDismissReason = 'close' | 'timeout';
export type ToastRegionProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'dangerouslySetInnerHTML' | 'role' | 'aria-live' | 'aria-atomic' | 'style'> & {
  items: readonly ToastItem[];
  onDismiss: (key: string, reason: ToastDismissReason) => void;
  label?: string | undefined;
  maxVisible?: number | undefined;
  placement?: 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end' | undefined;
  position?: 'fixed' | 'inline' | undefined;
  style?: (CSSProperties & { '--bu-toast-gap'?: string | undefined }) | undefined;
};
