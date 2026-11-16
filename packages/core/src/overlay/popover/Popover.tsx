import { useCallback, useId, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { useAnchoredLayer } from '../../internal/behavior/use-anchored-layer.js';
import { useDismissLayer } from '../../internal/behavior/use-dismiss-layer.js';
import { useOpenState } from '../../internal/behavior/use-open-state.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { PopoverProps } from './types.js';

/** 非模态浮层，触发器必须应用 render prop 的 ref 与关联属性。 */
export function Popover({ trigger, children, open, defaultOpen, onOpenChange, label = '更多内容', labelledBy, panelRole = 'dialog',
  placement = 'bottom-start', offset = 8, maxWidth = 360, arrow = false, closeOnOutside = true, closeOnFocusOut = true, closeOnEscape = true,
  initialFocusRef, returnFocus = true, ref, partClassNames, partStyles, className, style, id: suppliedId, ...native }: PopoverProps) {
  const [visible, change] = useOpenState({ open, defaultOpen, onOpenChange });
  const generatedId = useId(), id = suppliedId ?? generatedId, anchor = useRef<HTMLElement>(null), panel = useRef<HTMLDivElement>(null);
  const setAnchor = useCallback((element: HTMLElement | null) => { anchor.current = element; }, []);
  useImperativeHandle(ref, () => panel.current!, []);
  const restore = useRef<boolean | undefined>(undefined);
  useDismissLayer(visible, panel, anchor, reason => { restore.current = reason === 'escape'; change(false, reason); }, { outside: closeOnOutside, focusOut: closeOnFocusOut, escape: closeOnEscape });
  useLayoutEffect(() => {
    if (!visible) return;
    const element = panel.current!, triggerElement = anchor.current;
    return () => {
      if (returnFocus && triggerElement?.isConnected && (restore.current ?? element.contains(element.ownerDocument.activeElement))) triggerElement.focus();
      restore.current = undefined;
    };
  }, [visible, returnFocus]);
  useAnchoredLayer(visible, anchor, panel, placement, offset);
  useLayoutEffect(() => {
    if (visible && initialFocusRef?.current && panel.current?.contains(initialFocusRef.current)) initialFocusRef.current.focus();
  }, [visible, initialFocusRef]);
  if (typeof trigger !== 'function' || (!labelledBy && !label.trim())) throw new TypeError('Popover 需要 trigger 和非空 label 或 labelledBy。');
  return <>{trigger({ ref: setAnchor, id: `${id}-trigger`, 'aria-expanded': visible, 'aria-controls': id,
    'aria-haspopup': panelRole === 'menu' || panelRole === 'listbox' || panelRole === 'dialog' ? panelRole : undefined,
    onClick: event => { if (!event.defaultPrevented) { restore.current = true; change(!visible, 'trigger'); } },
  })}<div {...native} id={id} ref={panel} popover="manual" role={panelRole} aria-label={labelledBy ? undefined : label} aria-labelledby={labelledBy}
    className={classNames('bu-popover', className, partClassNames?.panel)} style={{ maxWidth: `min(${typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth}, calc(100vw - 16px))`, ...partStyles?.panel, ...style }}>
    {arrow && <span className={classNames('bu-popover__arrow', partClassNames?.arrow)} style={partStyles?.arrow} aria-hidden="true" />}
    <div className="bu-popover__content">{typeof children === 'function' ? children({ close: () => { restore.current = true; change(false, 'content'); } }) : children}</div>
  </div></>;
}
