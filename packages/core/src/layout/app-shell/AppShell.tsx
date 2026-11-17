import { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { useOpenState } from '../../internal/behavior/use-open-state.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { AppShellProps } from './types.js';

function dimension(value: number | string, name: string) {
  if (typeof value === 'number' ? !Number.isFinite(value) || value < 0 : typeof value !== 'string' || !value.trim()) throw new RangeError(`AppShell.${name} 需要非负尺寸。`);
  return typeof value === 'number' ? `${value}px` : value;
}

/** 提供页面区域和响应式导航；导航内容、路由与模态由宿主显式提供。 */
export const AppShell = forwardRef<HTMLDivElement, AppShellProps>(function AppShell({
  children, title, header, navigation, footer, mobileNavigation = 'collapse', mobileNavigationContent,
  navigationOpen, defaultNavigationOpen, onNavigationChange, navigationLabel = '应用导航', navigationToggleLabel = '切换导航', skipLabel = '跳转到主内容',
  mainId, navigationWidth = 240, headerHeight = 56, contentMaxWidth = 'none', className, style, onFocusCapture, onBlurCapture, ...native
}, ref) {
  const [open, change] = useOpenState({ open: navigationOpen, defaultOpen: defaultNavigationOpen, onOpenChange: onNavigationChange });
  if (!['collapse', 'slot'].includes(mobileNavigation)) throw new TypeError('AppShell.mobileNavigation 无效。');
  if (mobileNavigation === 'slot' && mobileNavigationContent == null) throw new TypeError('AppShell.slot 模式需要 mobileNavigationContent。');
  for (const label of [navigationLabel, navigationToggleLabel, skipLabel]) if (typeof label !== 'string' || !label.trim()) throw new TypeError('AppShell 的可访问名称不能为空。');
  if (mainId !== undefined && !mainId.trim()) throw new TypeError('AppShell.mainId 不能为空。');
  const id = useId(), contentId = mainId ?? `${id}-main`, navigationId = `${id}-navigation`;
  const root = useRef<HTMLDivElement>(null), main = useRef<HTMLElement>(null), toggle = useRef<HTMLButtonElement>(null), navigationRegion = useRef<HTMLElement>(null);
  const focused = useRef<HTMLElement | null>(null);
  useImperativeHandle(ref, () => root.current!, []);
  function restoreHiddenFocus() {
    const element = root.current;
    if (!element?.getClientRects().length) return;
    const active = element.ownerDocument.activeElement;
    const previous = focused.current;
    if (!previous || (active !== element.ownerDocument.body && active !== previous)) return;
    if (!(previous instanceof element.ownerDocument.defaultView!.HTMLElement)) return;
    if (previous.isConnected && !element.contains(previous)) return;
    if (previous.isConnected && previous.getClientRects().length) return;
    focused.current = null;
    (toggle.current?.getClientRects().length ? toggle.current : main.current)?.focus();
  }
  useLayoutEffect(restoreHiddenFocus);
  useEffect(() => {
    const media = root.current?.ownerDocument.defaultView?.matchMedia('(min-width: 768px)');
    media?.addEventListener('change', restoreHiddenFocus);
    return () => media?.removeEventListener('change', restoreHiddenFocus);
  });
  const hasNavigation = navigation != null && navigation !== false;
  return <div {...native} ref={root} className={classNames('bu-app-shell', className)} data-navigation-open={open ? '' : undefined}
    data-has-navigation={hasNavigation ? '' : undefined} data-mobile-navigation={mobileNavigation}
    style={{ '--bu-app-shell-navigation-width': dimension(navigationWidth, 'navigationWidth'), '--bu-app-shell-header-height': dimension(headerHeight, 'headerHeight'), '--bu-app-shell-content-max-width': dimension(contentMaxWidth, 'contentMaxWidth'), ...style }}
    onFocusCapture={event => { const target = event.target as HTMLElement; focused.current = navigationRegion.current?.contains(target) || target === toggle.current ? target : null; onFocusCapture?.(event); }}
    onBlurCapture={event => {
      const target = event.target as HTMLElement;
      if (event.relatedTarget ? !root.current?.contains(event.relatedTarget as Node) : target.isConnected && target.getClientRects().length > 0) focused.current = null;
      onBlurCapture?.(event);
    }}>
    <a href={`#${contentId}`} className="bu-app-shell__skip" onClick={event => { event.preventDefault(); main.current?.focus(); }}>{skipLabel}</a>
    {(header != null || title || hasNavigation) && <header className="bu-app-shell__header">
      {hasNavigation && mobileNavigation === 'collapse' && <button ref={toggle} type="button" className="bu-app-shell__toggle" aria-label={navigationToggleLabel}
        aria-expanded={open} aria-controls={navigationId} onClick={() => change(!open, 'toggle')}>☰</button>}
      {header ?? (title && <span className="bu-app-shell__title">{title}</span>)}
    </header>}
    <div className="bu-app-shell__layout">
      {hasNavigation && <aside ref={navigationRegion} id={navigationId} className="bu-app-shell__navigation" aria-label={navigationLabel}>{navigation}</aside>}
      <main ref={main} id={contentId} className="bu-app-shell__main" tabIndex={-1}>{children}</main>
    </div>
    {footer != null && <footer className="bu-app-shell__footer">{footer}</footer>}
    {mobileNavigation === 'slot' && <div className="bu-app-shell__mobile">{mobileNavigationContent}</div>}
  </div>;
});
