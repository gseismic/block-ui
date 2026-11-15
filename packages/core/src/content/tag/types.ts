import type { CSSProperties, HTMLAttributes, MouseEvent, MouseEventHandler, ReactNode } from 'react';
import type { ControlSize, Tone } from '../../internal/types/appearance.js';
export type { Tone } from '../../internal/types/appearance.js';

export type TagKey = string | number;
export type TagRemoveHandler = (itemKey: TagKey | undefined, event: MouseEvent<HTMLButtonElement>) => void;
export type TagStyle = CSSProperties & Partial<Record<`--bu-tag-${'fg' | 'bg' | 'border' | 'radius'}`, string>>;
type ClickProps =
  | { onClick?: undefined; selected?: undefined }
  | { onClick: MouseEventHandler<HTMLButtonElement>; selected?: boolean | undefined }
  | { disabled: true; selected: boolean; onClick?: MouseEventHandler<HTMLButtonElement> | undefined };
type RemoveProps =
  | { removable?: false | undefined; onRemove?: undefined; removeLabel?: undefined }
  | { removable: true; onRemove: TagRemoveHandler; removeLabel?: string | undefined }
  | { disabled: true; removable: true; onRemove?: TagRemoveHandler | undefined; removeLabel?: string | undefined };
export type TagProps = Omit<HTMLAttributes<HTMLSpanElement>,
  'children' | 'onClick' | 'style' | 'tabIndex' | 'aria-pressed' | 'aria-disabled' | 'dangerouslySetInnerHTML'> & {
  children: ReactNode;
  itemKey?: TagKey | undefined;
  disabled?: boolean | undefined;
  tone?: Tone | undefined;
  variant?: 'soft' | 'solid' | 'outline' | undefined;
  size?: ControlSize | undefined;
  style?: TagStyle | undefined;
  tabIndex?: never;
  'aria-pressed'?: never;
  'aria-disabled'?: never;
} & ClickProps & RemoveProps;
