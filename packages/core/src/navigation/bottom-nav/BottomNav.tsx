import { forwardRef } from 'react';
import { Link } from '../../actions/link/index.js';
import { Badge } from '../../content/badge/index.js';
import { collectionKeys } from '../../internal/utils/collection-keys.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { BottomNavProps } from './types.js';

/** 普通导航链接保留原生行为；宿主显式为固定导航预留内容空间。 */
export const BottomNav = forwardRef<HTMLElement, BottomNavProps>(function BottomNav({ items, currentKey, label = '底部导航', renderIcon, onNavigate,
  position = 'fixed', safeArea = true, className, style, ...native }, ref) {
  collectionKeys(items, undefined, 'BottomNav.items');
  if (!['fixed', 'sticky'].includes(position) || typeof label !== 'string' || !label.trim() || (currentKey !== null && typeof currentKey !== 'string')) throw new TypeError('BottomNav 的定位、名称或当前 key 无效。');
  for (const item of items) if (!item || !item.key.trim() || typeof item.label !== 'string' || !item.label.trim() || typeof item.href !== 'string' || (item.badge !== undefined && typeof item.badge !== 'string')) throw new TypeError('BottomNav 项目需要非空 key/label、href 和可选文字 badge。');
  return <nav {...native} ref={ref} aria-label={native['aria-label'] ?? label} className={classNames('bu-bottom-nav', className)}
    data-position={position} data-safe-area={safeArea ? '' : undefined} style={style}>
    <ul className="bu-bottom-nav__list">{items.map(item => <li key={item.key} className="bu-bottom-nav__item">
      <Link className="bu-bottom-nav__link" href={item.href} target={item.target} rel={item.rel} tone="neutral" underline="none"
        aria-current={currentKey === item.key ? 'page' : undefined} onClick={event => onNavigate?.(item.key, event)}>
        {renderIcon && <span className="bu-bottom-nav__icon" aria-hidden="true">{renderIcon(item.key)}</span>}
        <span>{item.label}</span>{item.badge !== undefined && <Badge text={item.badge} />}
      </Link>
    </li>)}</ul>
  </nav>;
});
