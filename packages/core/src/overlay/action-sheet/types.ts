import type { MouseEvent } from 'react';
import type { ButtonProps } from '../../actions/button/index.js';
import type { DrawerProps } from '../drawer/index.js';
import type { OpenStateProps } from '../../internal/behavior/use-open-state.js';

export type ActionSheetAction = { key: string; label: string; description?: string | undefined; disabled?: boolean | undefined; tone?: ButtonProps['tone'] };
export type ActionSheetOpenReason = Parameters<NonNullable<DrawerProps['onOpenChange']>>[1] | 'action' | 'cancel';
export type ActionSheetProps = Omit<DrawerProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'children' | 'footer' | 'title' | 'placement' | 'initialFocusRef'> & OpenStateProps<ActionSheetOpenReason> & {
  title?: string | undefined;
  actions: readonly ActionSheetAction[];
  cancelLabel?: string | undefined;
  onAction?: ((key: string, event: MouseEvent<HTMLButtonElement>) => void) | undefined;
};
