import type { DialogOpenReason, DialogProps } from '../dialog/index.js';
import type { OpenStateProps } from '../../internal/behavior/use-open-state.js';

export type ConfirmDialogReason = DialogOpenReason | 'cancel';
export type ConfirmDialogProps = Omit<DialogProps, 'children' | 'footer' | 'initialFocusRef' | 'open' | 'defaultOpen' | 'onOpenChange'> & OpenStateProps<ConfirmDialogReason> & {
  message: string;
  confirmLabel: string;
  cancelLabel?: string | undefined;
  intent?: 'normal' | 'destructive' | undefined;
  pending?: boolean | undefined;
  error?: string | undefined;
  onConfirm: () => void;
  onCancel?: ((reason: ConfirmDialogReason) => void) | undefined;
};
