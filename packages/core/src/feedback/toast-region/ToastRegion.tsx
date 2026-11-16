import { useEffect, useRef, useState } from 'react';
import { Alert } from '../alert/index.js';
import { usePausedTimeout } from '../../internal/behavior/use-paused-timeout.js';
import { collectionKeys } from '../../internal/utils/collection-keys.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { ToastDismissReason, ToastItem, ToastRegionProps } from './types.js';

const meaning = { info: '信息', success: '成功', warning: '警告', error: '错误' };
const duration = (item: ToastItem) => item.durationMs ?? (item.severity === 'warning' || item.severity === 'error' ? 0 : 5000);
function ToastMessage({ item, paused, dismiss }: { item: ToastItem; paused: boolean; dismiss: (key: string, reason: ToastDismissReason) => void }) {
  usePausedTimeout(duration(item), paused, `${item.severity}\0${item.message}`, () => dismiss(item.key, 'timeout'));
  return <div data-bu-toast={item.key}><Alert severity={item.severity} announcement="off" label={`通知：${item.message}`} closable closeLabel={`关闭提示：${item.message}`} onClose={() => dismiss(item.key, 'close')}>{item.message}</Alert></div>;
}

/** 队列由宿主持有；计时、播报与关闭意图局限于当前区域。 */
export function ToastRegion({ items, onDismiss, label = '操作通知', maxVisible = 3, placement = 'bottom-end', position = 'fixed', className,
  onPointerEnter, onPointerLeave, onFocusCapture, onBlurCapture, ...native }: ToastRegionProps) {
  collectionKeys(items, undefined, 'ToastRegion.items');
  if (!label.trim() || typeof onDismiss !== 'function' || !Number.isInteger(maxVisible) || maxVisible < 1 || !['top-start', 'top-end', 'bottom-start', 'bottom-end'].includes(placement) || !['fixed', 'inline'].includes(position)) throw new TypeError('ToastRegion 名称、数量、位置或 onDismiss 无效。');
  for (const item of items) if (typeof item.message !== 'string' || !item.message.trim() || !Object.hasOwn(meaning, item.severity) || !Number.isFinite(duration(item)) || duration(item) < 0 || duration(item) > 2147483647) throw new TypeError('ToastRegion 消息、严重性或时长无效。');
  const root = useRef<HTMLDivElement>(null), seen = useRef(new Map<string, string>());
  const [hovered, setHovered] = useState(false), [focused, setFocused] = useState(false), [inactive, setInactive] = useState(false);
  const [polite, setPolite] = useState({ key: 0, text: '' }), [urgent, setUrgent] = useState({ key: 0, text: '' });
  const visible = items.slice(0, maxVisible), signature = JSON.stringify(visible.map(item => [item.key, item.message, item.severity]));
  useEffect(() => {
    const doc = root.current!.ownerDocument, win = doc.defaultView!;
    const refresh = () => setInactive(doc.hidden || !doc.hasFocus()), blur = () => setInactive(true);
    refresh(); win.addEventListener('blur', blur); win.addEventListener('focus', refresh); doc.addEventListener('visibilitychange', refresh);
    return () => { win.removeEventListener('blur', blur); win.removeEventListener('focus', refresh); doc.removeEventListener('visibilitychange', refresh); };
  }, []);
  useEffect(() => {
    const next = new Map(visible.map(item => [item.key, `${item.severity}\0${item.message}`]));
    const stale = Array.from(seen.current).some(([key, message]) => next.get(key) !== message);
    const additions = visible.filter(item => seen.current.get(item.key) !== next.get(item.key));
    seen.current = next;
    const normal = additions.filter(item => item.severity === 'info' || item.severity === 'success').map(item => `${meaning[item.severity]}：${item.message}`).join('；');
    const important = additions.filter(item => item.severity === 'warning' || item.severity === 'error').map(item => `${meaning[item.severity]}：${item.message}`).join('；');
    if (normal || stale) setPolite(previous => normal || previous.text ? { key: previous.key + 1, text: normal } : previous);
    if (important || stale) setUrgent(previous => important || previous.text ? { key: previous.key + 1, text: important } : previous);
  }, [signature]);
  const dismiss = (key: string, reason: ToastDismissReason) => {
    const element = root.current!, entries = Array.from(element.querySelectorAll<HTMLElement>('[data-bu-toast]'));
    const current = entries.find(entry => entry.dataset.buToast === key), within = current?.contains(element.ownerDocument.activeElement);
    const next = entries.filter(entry => entry !== current)[0]?.querySelector<HTMLButtonElement>('button');
    onDismiss(key, reason);
    if (reason === 'close' && within) (next ?? element).focus();
  };
  return <div {...native} ref={root} role="region" aria-label={label} tabIndex={native.tabIndex ?? -1} className={classNames('bu-toast-region', className)} data-placement={placement} data-position={position}
    onPointerEnter={event => { onPointerEnter?.(event); if (event.pointerType !== 'touch') setHovered(true); }} onPointerLeave={event => { onPointerLeave?.(event); setHovered(false); }}
    onFocusCapture={event => { onFocusCapture?.(event); setFocused(true); }} onBlurCapture={event => { onBlurCapture?.(event); const target = event.relatedTarget as Node | null; if (!target?.nodeType || !event.currentTarget.contains(target)) setFocused(false); }}>
    <div className="bu-toast-region__sr" role="status" aria-live="polite" aria-atomic="true"><span key={polite.key}>{polite.text}</span></div>
    <div className="bu-toast-region__sr" role="alert" aria-live="assertive" aria-atomic="true"><span key={urgent.key}>{urgent.text}</span></div>
    {visible.map(item => <ToastMessage key={item.key} item={item} paused={hovered || focused || inactive} dismiss={dismiss} />)}
    {items.length > visible.length && <p className="bu-toast-region__waiting">另有 {items.length - visible.length} 条通知等待显示</p>}
  </div>;
}
