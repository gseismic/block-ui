import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import type { ControlSize } from '../../internal/types/appearance.js';

export type TabsItem = { key: string; label: string; disabled?: boolean | undefined };
export type TabsStyle = CSSProperties & Partial<Record<
  `--bu-tabs-${'fg' | 'muted' | 'accent' | 'border' | 'gap' | 'radius' | 'focus'}`, string
>>;
type ValueProps =
  | { value?: undefined; defaultValue?: string | null | undefined }
  | ({ value: string | null; defaultValue?: never } & (
      | { onValueChange: (key: string) => void }
      | { readOnly: true }
      | { disabled: true }
    ));
export type TabsProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'style' | 'defaultValue' | 'dangerouslySetInnerHTML'> & ValueProps & {
  label: string;
  items: readonly TabsItem[];
  renderPanel: (key: string) => ReactNode;
  onValueChange?: ((key: string) => void) | undefined;
  readOnly?: boolean | undefined;
  disabled?: boolean | undefined;
  activationMode?: 'manual' | 'automatic' | undefined;
  mountPolicy?: 'keepMounted' | 'unmount' | undefined;
  orientation?: 'horizontal' | 'vertical' | undefined;
  variant?: 'line' | 'pill' | undefined;
  size?: ControlSize | undefined;
  partClassNames?: Partial<Record<'list' | 'panel', string>> | undefined;
  partStyles?: Partial<Record<'list' | 'panel', CSSProperties>> | undefined;
  style?: TabsStyle | undefined;
};
