import type { AriaAttributes, CSSProperties, HTMLAttributes, MouseEventHandler, ReactNode, Ref, RefObject } from 'react';
import type { LayerPlacement } from '../../internal/behavior/use-anchored-layer.js';
import type { OpenStateProps } from '../../internal/behavior/use-open-state.js';

export type PopoverPlacement = LayerPlacement;
export type PopoverOpenReason = 'trigger' | 'escape' | 'outside' | 'focus-out' | 'content';
export type PopoverTriggerProps = {
  ref: (element: HTMLElement | null) => void;
  id: string;
  'aria-expanded': boolean;
  'aria-controls': string;
  'aria-haspopup': AriaAttributes['aria-haspopup'];
  onClick: MouseEventHandler<HTMLElement>;
};
export type PopoverPart = 'panel' | 'arrow';
export type PopoverProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'dangerouslySetInnerHTML' | 'popover' | 'role' | 'aria-label' | 'aria-labelledby'> & OpenStateProps<PopoverOpenReason> & {
  trigger: (props: PopoverTriggerProps) => ReactNode;
  children: ReactNode | ((props: { close: () => void }) => ReactNode);
  label?: string | undefined;
  labelledBy?: string | undefined;
  panelRole?: 'dialog' | 'listbox' | 'menu' | 'region' | undefined;
  placement?: PopoverPlacement | undefined;
  offset?: number | undefined;
  maxWidth?: number | string | undefined;
  arrow?: boolean | undefined;
  closeOnOutside?: boolean | undefined;
  closeOnFocusOut?: boolean | undefined;
  closeOnEscape?: boolean | undefined;
  initialFocusRef?: RefObject<HTMLElement | null> | undefined;
  returnFocus?: boolean | undefined;
  ref?: Ref<HTMLDivElement> | undefined;
  partClassNames?: Partial<Record<PopoverPart, string>> | undefined;
  partStyles?: Partial<Record<PopoverPart, CSSProperties>> | undefined;
};
