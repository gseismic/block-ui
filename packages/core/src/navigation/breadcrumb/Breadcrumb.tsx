import { forwardRef, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { Link } from '../../actions/link/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { BreadcrumbProps } from './types.js';

/** 默认完整路径；显式折叠只添加本地展开行为，不引入菜单或路由器。 */
export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { items, label = '面包屑', separator = '/', collapseAfter, expandLabel, size = 'sm', onNavigate, className, ...native }, ref,
) {
  const root = useRef<HTMLElement>(null), focusExpanded = useRef(false);
  const [expanded, setExpanded] = useState(false);
  useImperativeHandle(ref, () => root.current!, []);
  useLayoutEffect(() => {
    if (!focusExpanded.current) return;
    focusExpanded.current = false;
    root.current?.querySelector<HTMLElement>('[data-bu-breadcrumb-index="1"] > .bu-breadcrumb__item')?.focus();
  }, [expanded]);
  if (typeof label !== 'string' || !label.trim()) throw new TypeError('Breadcrumb.label 必须是非空字符串。');
  if (!Array.isArray(items)) throw new TypeError('Breadcrumb.items 必须是数组。');
  const keys = new Set<string>();
  for (const item of items) {
    if (!item || typeof item.key !== 'string' || keys.has(item.key) || typeof item.label !== 'string' || !item.label.trim()) throw new TypeError('Breadcrumb.items 需要唯一字符串 key 和非空 label。');
    if (item.href !== undefined && typeof item.href !== 'string') throw new TypeError('Breadcrumb.href 必须是字符串。');
    keys.add(item.key);
  }
  if (collapseAfter !== undefined && (!Number.isSafeInteger(collapseAfter) || collapseAfter < 3)) throw new RangeError('Breadcrumb.collapseAfter 必须是至少 3 的安全整数。');
  if (!['sm', 'md', 'lg'].includes(size)) throw new TypeError('Breadcrumb.size 无效。');
  const folded = !expanded && collapseAfter !== undefined && items.length > collapseAfter;
  const hiddenCount = folded ? items.length - collapseAfter + 1 : 0;
  return <nav {...native} ref={root} aria-label={native['aria-label'] ?? label}
    className={classNames('bu-breadcrumb', className)} data-size={size}>
    <ol className="bu-breadcrumb__list">{items.map((item, index) => {
      if (folded && index > 1 && index <= hiddenCount) return null;
      if (folded && index === 1) return <li key={item.key}>
        <span className="bu-breadcrumb__separator" aria-hidden="true">{separator}</span>
        <button className="bu-breadcrumb__expand" type="button" aria-label={expandLabel ?? `展开中间 ${hiddenCount} 级路径`}
          onClick={() => { focusExpanded.current = true; setExpanded(true); }}>…</button>
      </li>;
      const current = index === items.length - 1;
      return <li key={item.key} data-bu-breadcrumb-index={index}>
        {index > 0 && <span className="bu-breadcrumb__separator" aria-hidden="true">{separator}</span>}
        {!current && item.href !== undefined
          ? <Link className="bu-breadcrumb__item" href={item.href} target={item.target} rel={item.rel} tone="neutral"
              onClick={event => onNavigate?.(item.key, event)}>{item.label}</Link>
          : <span className="bu-breadcrumb__item" aria-current={current ? 'page' : undefined} tabIndex={-1}>{item.label}</span>}
      </li>;
    })}</ol>
  </nav>;
});
