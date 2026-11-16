import type { CSSProperties, HTMLAttributes, LiHTMLAttributes, ReactNode, Ref } from 'react';
import type { CollectionKeySource } from '../../internal/types/collection.js';

export type ListStyle = CSSProperties & Partial<Record<`--bu-list-${'fg' | 'gap' | 'border'}`, string>>;
type ListBase<Item> = Omit<HTMLAttributes<HTMLUListElement | HTMLOListElement>, 'children' | 'style' | 'dangerouslySetInnerHTML'> & CollectionKeySource<Item> & {
  items: readonly Item[];
  label?: string | undefined;
  renderItem?: ((item: Item, index: number) => ReactNode) | undefined;
  getItemProps?: ((item: Item, index: number) => Omit<LiHTMLAttributes<HTMLLIElement>, 'children' | 'dangerouslySetInnerHTML'>) | undefined;
  variant?: 'plain' | 'divided' | undefined;
  orientation?: 'vertical' | 'horizontal' | undefined;
  gap?: number | undefined;
  style?: ListStyle | undefined;
};
export type ListProps<Item> = ListBase<Item> & (
  | { as?: 'ul' | undefined; ref?: Ref<HTMLUListElement> | undefined; start?: never; reversed?: never; type?: never }
  | { as: 'ol'; ref?: Ref<HTMLOListElement> | undefined; start?: number | undefined; reversed?: boolean | undefined; type?: '1' | 'a' | 'A' | 'i' | 'I' | undefined }
);
