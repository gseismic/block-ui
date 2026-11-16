import type { CSSProperties, HTMLAttributes, MouseEvent, ReactNode } from 'react';
export type AlertSeverity = 'info' | 'success' | 'warning' | 'error';
export type AlertStyle = CSSProperties & Partial<Record<`--bu-alert-${'fg' | 'bg' | 'border' | 'radius'}`, string>>;
export type AlertProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title' | 'style' | 'role' | 'aria-live' | 'aria-atomic' | 'dangerouslySetInnerHTML'> & {
  children: ReactNode;
  title?: string | undefined;
  severity: AlertSeverity;
  label?: string | undefined;
  announcement?: 'off' | 'polite' | 'assertive' | undefined;
  variant?: 'soft' | 'outlined' | undefined;
  icon?: ReactNode;
  showIcon?: boolean | undefined;
  actions?: ReactNode;
  closeLabel?: string | undefined;
  style?: AlertStyle | undefined;
} & (
  | { closable?: false | undefined; onClose?: ((event: MouseEvent<HTMLButtonElement>) => void) | undefined }
  | { closable: true; onClose: (event: MouseEvent<HTMLButtonElement>) => void }
);
