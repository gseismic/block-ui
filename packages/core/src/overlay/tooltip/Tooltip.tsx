import { useId, useLayoutEffect, useRef } from 'react';
import { useAnchoredLayer } from '../../internal/behavior/use-anchored-layer.js';
import { useDismissLayer } from '../../internal/behavior/use-dismiss-layer.js';
import { useOpenState } from '../../internal/behavior/use-open-state.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { TooltipProps } from './types.js';

/** 非交互说明；宿主仍需提供可见名称和可聚焦触发器。 */
export function Tooltip({ text, children, open, defaultOpen, onOpenChange, placement = 'top', delayMs = 300, maxWidth = 240, className, style }: TooltipProps) {
  const [visible, change] = useOpenState({ open, defaultOpen, onOpenChange }), id = useId();
  const anchor = useRef<HTMLElement>(null), panel = useRef<HTMLDivElement>(null), timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const focused = useRef(false), hovered = useRef(false), dismissed = useRef(false), touch = useRef(false);
  const clear = () => { clearTimeout(timer.current); timer.current = undefined; };
  useLayoutEffect(() => {
    const doc = anchor.current?.ownerDocument;
    // 捕获输入来源，确保触屏默认聚焦前已记录，Tab 聚焦前已恢复键盘来源。
    const pointer = (event: PointerEvent) => { touch.current = event.pointerType === 'touch'; };
    const keyboard = () => { touch.current = false; };
    doc?.addEventListener('pointerdown', pointer, true); doc?.addEventListener('keydown', keyboard, true);
    return () => {
      clearTimeout(timer.current);
      doc?.removeEventListener('pointerdown', pointer, true); doc?.removeEventListener('keydown', keyboard, true);
    };
  }, []);
  // blur 与 hover 共同决定关闭；共享 focus-out 不能越过仍有效的悬停。
  useDismissLayer(visible, panel, anchor, reason => { clear(); dismissed.current = true; change(false, reason); }, { focusOut: false });
  useAnchoredLayer(visible, anchor, panel, placement, 8);
  if (!text.trim() || typeof children !== 'function') throw new TypeError('Tooltip 需要非空 text 和触发器 render prop。');
  if (!Number.isFinite(delayMs) || delayMs < 0) throw new RangeError('Tooltip.delayMs 必须为非负有限数。');
  const leave = () => { clear(); timer.current = setTimeout(() => { if (!focused.current && !hovered.current) change(false, 'hover'); }, 120); };
  return <>{children({ ref: element => { anchor.current = element; }, 'aria-describedby': id,
    onFocus: () => { clear(); focused.current = !touch.current; if (touch.current) return; dismissed.current = false; change(true, 'focus'); },
    onBlur: () => { focused.current = false; touch.current = false; if (!hovered.current) { clear(); change(false, 'focus'); } },
    onPointerDown: event => { touch.current = event.pointerType === 'touch'; },
    onKeyDown: event => { touch.current = false; if (!focused.current && !dismissed.current && event.key !== 'Escape' && event.key !== 'Tab' && !event.nativeEvent.isComposing && event.keyCode !== 229) { focused.current = true; dismissed.current = false; clear(); change(true, 'focus'); } },
    onPointerEnter: event => { touch.current = event.pointerType === 'touch'; if (touch.current) return; clear(); hovered.current = true; dismissed.current = false; timer.current = setTimeout(() => { if (!dismissed.current) change(true, 'hover'); }, delayMs); },
    onPointerLeave: () => { hovered.current = false; leave(); },
  })}<div id={id} ref={panel} role="tooltip" popover="manual" className={classNames('bu-tooltip', className)}
    style={{ maxWidth: `min(${typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth}, calc(100vw - 16px))`, ...style }}
    onPointerEnter={() => { clear(); hovered.current = true; }} onPointerLeave={() => { hovered.current = false; leave(); }}>{text}</div></>;
}
