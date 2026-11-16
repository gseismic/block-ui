import { useRef } from 'react';
import { Dialog } from '../dialog/index.js';
import { Button } from '../../actions/button/index.js';
import { useOpenState } from '../../internal/behavior/use-open-state.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { ConfirmDialogProps, ConfirmDialogReason } from './types.js';

/** 确认仅发出业务意图，宿主明确成功后再关闭。 */
export function ConfirmDialog({ message, confirmLabel, cancelLabel = '取消', intent = 'normal', pending = false, error, onConfirm, onCancel,
  open, defaultOpen, onOpenChange, size = 'sm', showCloseButton = true, closeOnEscape = true, closeOnOutside = false, className, ...dialog }: ConfirmDialogProps) {
  const [visible, change] = useOpenState({ open, defaultOpen, onOpenChange }), cancel = useRef<HTMLButtonElement>(null), confirm = useRef<HTMLButtonElement>(null);
  if (!message.trim() || !confirmLabel.trim() || !cancelLabel.trim() || !['normal', 'destructive'].includes(intent) || typeof onConfirm !== 'function') throw new TypeError('ConfirmDialog 需要完整文案、合法 intent 和 onConfirm。');
  const dismiss = (reason: ConfirmDialogReason) => { if (!pending) { onCancel?.(reason); change(false, reason); } };
  return <Dialog {...dialog} open={visible} onOpenChange={(next, reason) => { if (!next) dismiss(reason); }} size={size}
    showCloseButton={showCloseButton && !pending} closeOnEscape={closeOnEscape && !pending} closeOnOutside={closeOnOutside && !pending}
    initialFocusRef={intent === 'destructive' ? cancel : confirm} className={classNames('bu-confirm-dialog', className)} aria-busy={pending || undefined}
    footer={<><Button ref={cancel} variant="outline" disabled={pending} onClick={() => dismiss('cancel')}>{cancelLabel}</Button>
      <Button ref={confirm} tone={intent === 'destructive' ? 'danger' : 'primary'} loading={pending} loadingLabel="处理中…" onClick={() => { if (!pending) onConfirm(); }}>{confirmLabel}</Button></>}>
    <p className="bu-confirm-dialog__message">{message}</p>{error && <p className="bu-confirm-dialog__error" role="alert">{error}</p>}
  </Dialog>;
}
