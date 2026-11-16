import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export type AccordionItem = { key: string; title: string; disabled?: boolean | undefined };
export type AccordionStyle = CSSProperties & Partial<Record<`--bu-accordion-${'fg' | 'border' | 'gap' | 'radius' | 'padding'}`, string>>;
type ExpansionProps =
  | { expandedKeys?: undefined; defaultExpandedKeys?: readonly string[] | undefined }
  | ({ expandedKeys: readonly string[]; defaultExpandedKeys?: never } & (
      | { onExpandedChange: (keys: string[]) => void }
      | { readOnly: true }
      | { disabled: true }
    ));
export type AccordionProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'style' | 'dangerouslySetInnerHTML'> & ExpansionProps & {
  items: readonly AccordionItem[];
  renderContent: (key: string) => ReactNode;
  onExpandedChange?: ((keys: string[]) => void) | undefined;
  readOnly?: boolean | undefined;
  disabled?: boolean | undefined;
  mode?: 'single' | 'multiple' | undefined;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  mountPolicy?: 'keepMounted' | 'unmount' | undefined;
  region?: boolean | undefined;
  variant?: 'divided' | 'cards' | undefined;
  iconPlacement?: 'start' | 'end' | undefined;
  partStyles?: Partial<Record<'heading' | 'trigger' | 'panel', CSSProperties>> | undefined;
  partClassNames?: Partial<Record<'heading' | 'trigger' | 'panel', string>> | undefined;
  style?: AccordionStyle | undefined;
};
