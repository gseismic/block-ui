import type { CSSProperties, HTMLAttributes, MouseEvent, ReactNode } from 'react';
import type { ControlSize } from '../../internal/types/appearance.js';

export type BreadcrumbItem = {
  key: string;
  label: string;
  href?: string | undefined;
  target?: string | undefined;
  rel?: string | undefined;
};
export type BreadcrumbStyle = CSSProperties & Partial<Record<
  `--bu-breadcrumb-${'fg' | 'muted' | 'gap'}`, string
>>;
export type BreadcrumbProps = Omit<HTMLAttributes<HTMLElement>, 'children' | 'style' | 'dangerouslySetInnerHTML'> & {
  items: readonly BreadcrumbItem[];
  label?: string | undefined;
  separator?: ReactNode;
  collapseAfter?: number | undefined;
  expandLabel?: string | undefined;
  size?: ControlSize | undefined;
  onNavigate?: ((key: string, event: MouseEvent<HTMLAnchorElement>) => void) | undefined;
  style?: BreadcrumbStyle | undefined;
};
