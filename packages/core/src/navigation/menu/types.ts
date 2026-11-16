import type { CSSProperties, KeyboardEventHandler, MouseEvent, ReactNode } from 'react';
import type { OpenStateProps } from '../../internal/behavior/use-open-state.js';
import type { PopoverOpenReason, PopoverPlacement, PopoverTriggerProps } from '../../overlay/popover/index.js';

export type MenuItem = { key: string; label: string; disabled?: boolean | undefined; href?: string | undefined; group?: string | undefined; shortcut?: string | undefined };
export type MenuOpenReason = PopoverOpenReason | 'action';
export type MenuProps = OpenStateProps<MenuOpenReason> & {
  label: string;
  items: readonly MenuItem[];
  trigger?: ((props: PopoverTriggerProps & { disabled: boolean; onKeyDown: KeyboardEventHandler<HTMLElement> }) => ReactNode) | undefined;
  onAction?: ((key: string, event: MouseEvent<HTMLElement>) => void) | undefined;
  placement?: PopoverPlacement | undefined;
  disabled?: boolean | undefined;
  showShortcuts?: boolean | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
};
