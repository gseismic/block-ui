import type { AnchorHTMLAttributes, CSSProperties } from 'react';
import type { Tone } from '../../internal/types/appearance.js';

export type LinkStyle = CSSProperties & Partial<Record<
  '--bu-link-fg' | '--bu-link-hover-fg' | '--bu-link-active-fg' | '--bu-link-focus', string
>>;

/** 原生链接；新窗口统一隔离 opener 并抑制 referrer，不提供伪禁用状态。 */
export type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>,
  'href' | 'style' | 'dangerouslySetInnerHTML'> & {
  href: string;
  underline?: 'hover' | 'always' | 'none' | undefined;
  tone?: Tone | undefined;
  showExternal?: boolean | undefined;
  style?: LinkStyle | undefined;
};
