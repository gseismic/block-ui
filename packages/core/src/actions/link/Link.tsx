import { forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { LinkProps } from './types.js';

function secureRel(target: string | undefined, rel: string | undefined) {
  if (!/^_blank$/i.test(target ?? '')) return rel;
  const seen = new Set<string>();
  const tokens = (rel ?? '').split(/[\t\n\f\r ]+/).filter(token => {
    const lower = token.toLowerCase();
    if (!token || lower === 'opener' || seen.has(lower)) return false;
    seen.add(lower);
    return true;
  });
  for (const token of ['noopener', 'noreferrer']) if (!seen.has(token)) tokens.push(token);
  return tokens.join(' ');
}

/** 浏览器负责导航与键盘激活；宿主可通过原生 onClick 取消或接管导航。 */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { children, target, rel, underline = 'hover', tone = 'primary', showExternal = false, className, ...anchor }, ref,
) {
  return <a {...anchor} ref={ref} target={target} rel={secureRel(target, rel)}
    className={classNames('bu-link', className)} data-underline={underline} data-tone={tone}>
    {children}{showExternal && <span className="bu-link__external" aria-hidden="true">↗</span>}
  </a>;
});
