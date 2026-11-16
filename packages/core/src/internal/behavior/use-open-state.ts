import { useState } from 'react';

type OpenStateOptions<Reason extends string> = {
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean, reason: Reason) => void) | undefined;
};
export type OpenStateProps<Reason extends string> =
  | { open?: undefined; defaultOpen?: boolean | undefined; onOpenChange?: ((open: boolean, reason: Reason) => void) | undefined }
  | { open: boolean; defaultOpen?: never; onOpenChange: (open: boolean, reason: Reason) => void };

/** 只报告用户意图；受控调用者可拒绝关闭。 */
export function useOpenState<Reason extends string>({ open, defaultOpen, onOpenChange }: OpenStateOptions<Reason>) {
  if (open !== undefined && defaultOpen !== undefined) throw new TypeError('open 与 defaultOpen 不能同时提供。');
  if (open !== undefined && typeof onOpenChange !== 'function') throw new TypeError('受控 open 需要 onOpenChange。');
  const [internal, setInternal] = useState(defaultOpen ?? false);
  const visible = open ?? internal;
  return [visible, (next: boolean, reason: Reason) => {
    if (next === visible) return;
    if (open === undefined) setInternal(next);
    onOpenChange?.(next, reason);
  }] as const;
}
