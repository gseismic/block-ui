import type { CSSProperties, HTMLAttributes, MouseEvent } from 'react';

export type NavListItem = {
  key: string; label: string; href: string;
  children?: readonly NavListItem[] | undefined;
  target?: string | undefined;
  rel?: string | undefined;
};
export type NavListStyle = CSSProperties & Partial<Record<`--bu-nav-list-${'fg' | 'gap' | 'indent' | 'current-bg'}`, string>>;
type ExpansionProps =
  | { expandedKeys?: undefined; defaultExpandedKeys?: readonly string[] | undefined }
  | ({ expandedKeys: readonly string[]; defaultExpandedKeys?: never } & (
      | { onExpandedChange: (keys: string[]) => void }
      | { readOnly: true }
    ));
export type NavListProps = Omit<HTMLAttributes<HTMLElement>, 'children' | 'style' | 'dangerouslySetInnerHTML'> & ExpansionProps & {
  items: readonly NavListItem[];
  label?: string | undefined;
  currentKey?: string | null | undefined;
  onNavigate?: ((key: string, event: MouseEvent<HTMLAnchorElement>) => void) | undefined;
  onExpandedChange?: ((keys: string[]) => void) | undefined;
  readOnly?: boolean | undefined;
  orientation?: 'vertical' | 'horizontal' | undefined;
  indent?: number | undefined;
  showGroupHeadings?: boolean | undefined;
  style?: NavListStyle | undefined;
};
