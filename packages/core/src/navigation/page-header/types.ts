import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import type { BreadcrumbItem, BreadcrumbProps } from '../breadcrumb/index.js';

export type PageHeaderStyle = CSSProperties & Partial<Record<`--bu-page-header-${'fg' | 'bg' | 'border' | 'gap' | 'padding' | 'sticky-offset'}`, string>>;
type PageHeaderPart = 'breadcrumbs' | 'heading' | 'subtitle' | 'status' | 'actions';
export type PageHeaderProps = Omit<HTMLAttributes<HTMLElement>, 'children' | 'title' | 'style' | 'dangerouslySetInnerHTML'> & {
  title: string;
  subtitle?: string | undefined;
  breadcrumbs?: readonly BreadcrumbItem[] | undefined;
  breadcrumbLabel?: string | undefined;
  onNavigate?: BreadcrumbProps['onNavigate'];
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  actions?: ReactNode;
  actionsLabel?: string | undefined;
  status?: ReactNode;
  align?: 'start' | 'center' | 'end' | undefined;
  sticky?: boolean | undefined;
  separator?: boolean | undefined;
  partStyles?: Partial<Record<PageHeaderPart, CSSProperties>> | undefined;
  partClassNames?: Partial<Record<PageHeaderPart, string>> | undefined;
  style?: PageHeaderStyle | undefined;
};
