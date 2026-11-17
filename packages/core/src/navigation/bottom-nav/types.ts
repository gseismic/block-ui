import type { CSSProperties, HTMLAttributes, MouseEvent, ReactNode } from 'react';

export type BottomNavItem = { key: string; label: string; href: string; badge?: string | undefined; target?: string | undefined; rel?: string | undefined };
export type BottomNavStyle = CSSProperties & Partial<Record<`--bu-bottom-nav-${'bg' | 'fg' | 'current-bg' | 'height'}`, string>>;
export type BottomNavProps = Omit<HTMLAttributes<HTMLElement>, 'children' | 'style' | 'dangerouslySetInnerHTML'> & {
  items: readonly BottomNavItem[];
  currentKey: string | null;
  label?: string | undefined;
  renderIcon?: ((key: string) => ReactNode) | undefined;
  onNavigate?: ((key: string, event: MouseEvent<HTMLAnchorElement>) => void) | undefined;
  position?: 'fixed' | 'sticky' | undefined;
  safeArea?: boolean | undefined;
  style?: BottomNavStyle | undefined;
};
