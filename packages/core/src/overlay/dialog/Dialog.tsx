import { useId, useImperativeHandle, useRef } from 'react';
import { IconButton } from '../../actions/icon-button/index.js';
import { useDismissLayer } from '../../internal/behavior/use-dismiss-layer.js';
import { useModal } from '../../internal/behavior/use-modal.js';
import { useOpenState } from '../../internal/behavior/use-open-state.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { DialogPart, DialogProps } from './types.js';

/** 宿主持有受控状态时，关闭按钮仅发出意图。 */
export function Dialog({ title, description, children, footer, open, defaultOpen, onOpenChange, size = 'md', width, closeLabel = '关闭',
  showCloseButton = true, closeOnEscape = true, closeOnOutside = false, initialFocusRef, ref, style, className, partClassNames, partStyles,
  onPointerDown, onClick, onSubmit, ...native }: DialogProps) {
  const [visible, change] = useOpenState({ open, defaultOpen, onOpenChange }), panel = useRef<HTMLDialogElement>(null), id = useId();
  const outsideStart = useRef(false);
  useImperativeHandle(ref, () => panel.current!, []);
  const isTopLayer = useDismissLayer(visible, panel, undefined, reason => { if (reason === 'escape') change(false, reason); }, { outside: false, focusOut: false, escape: closeOnEscape });
  useModal(visible, panel, initialFocusRef);
  if (typeof title !== 'string' || !title.trim() || !closeLabel.trim()) throw new TypeError('Dialog.title 和 closeLabel 必须非空。');
  if (!['sm', 'md', 'lg', 'full'].includes(size)) throw new TypeError('Dialog.size 无效。');
  const part = (name: Exclude<DialogPart, 'overlay'>) => ({ className: classNames(`bu-dialog__${name}`, partClassNames?.[name]), style: partStyles?.[name] });
  const outside = (x: number, y: number) => { const bounds = panel.current!.getBoundingClientRect(); return x < bounds.left || x > bounds.right || y < bounds.top || y > bounds.bottom; };
  return <dialog {...native} ref={panel} aria-labelledby={`${id}-title`} aria-describedby={description ? `${id}-description` : undefined}
    aria-modal="true" className={classNames('bu-dialog', className, partClassNames?.panel)} data-size={size}
    style={{ ...(width !== undefined ? { width } : {}), ...partStyles?.panel, ...style,
      ...(partStyles?.overlay?.backgroundColor ? { '--bu-dialog-overlay': partStyles.overlay.backgroundColor } : {}) }}
    onCancel={event => { event.preventDefault(); if (closeOnEscape) change(false, 'escape'); }}
    onSubmit={event => { onSubmit?.(event); const form = event.target as HTMLFormElement, submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
      if (!event.defaultPrevented && form.closest('dialog') === event.currentTarget && (submitter?.formMethod || form.method).toLowerCase() === 'dialog') { event.preventDefault(); change(false, 'native'); } }}
    onPointerDown={event => { onPointerDown?.(event); outsideStart.current = !event.defaultPrevented && isTopLayer(event.nativeEvent) && event.target === event.currentTarget && outside(event.clientX, event.clientY); }}
    onClick={event => { onClick?.(event); if (!event.defaultPrevented && closeOnOutside && outsideStart.current && isTopLayer() && event.target === event.currentTarget && outside(event.clientX, event.clientY)) change(false, 'outside'); outsideStart.current = false; }}>
    <header {...part('header')}><div><h2 id={`${id}-title`} className="bu-dialog__title">{title}</h2>{description && <p id={`${id}-description`} className="bu-dialog__description">{description}</p>}</div>
      {showCloseButton && <IconButton aria-label={closeLabel} icon={<span aria-hidden="true">×</span>} onClick={() => change(false, 'close-button')} />}</header>
    <div {...part('body')}>{children}</div>{footer !== undefined && <footer {...part('footer')}>{footer}</footer>}
  </dialog>;
}
