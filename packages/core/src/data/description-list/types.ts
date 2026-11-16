import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import type { ResponsiveValue } from '../../internal/types/responsive.js';
export type { ResponsiveValue } from '../../internal/types/responsive.js';

export type DescriptionListItem = { key: string; label: string; value: ReactNode };
export type DescriptionListPart = 'item' | 'label' | 'value';
export type DescriptionListStyle = CSSProperties & Partial<Record<`--bu-description-list-${'fg' | 'muted' | 'border' | 'gap' | 'label-width'}`, string>>;
export type DescriptionListProps = Omit<HTMLAttributes<HTMLDListElement>, 'children' | 'style' | 'dangerouslySetInnerHTML'> & {
  items: readonly DescriptionListItem[];
  renderValue?: ((item: DescriptionListItem, index: number) => ReactNode) | undefined;
  columns?: ResponsiveValue<number> | undefined;
  labelPlacement?: 'start' | 'top' | undefined;
  labelWidth?: number | undefined;
  emptyText?: ReactNode;
  bordered?: boolean | undefined;
  style?: DescriptionListStyle | undefined;
  partClassNames?: Partial<Record<DescriptionListPart, string>> | undefined;
  partStyles?: Partial<Record<DescriptionListPart, CSSProperties>> | undefined;
};
