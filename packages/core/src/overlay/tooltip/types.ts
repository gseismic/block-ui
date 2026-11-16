import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import type { LayerPlacement } from '../../internal/behavior/use-anchored-layer.js';
import type { OpenStateProps } from '../../internal/behavior/use-open-state.js';

export type TooltipOpenReason = 'hover' | 'focus' | 'escape' | 'outside' | 'focus-out';
export type TooltipTriggerProps = Pick<HTMLAttributes<HTMLElement>, 'onPointerEnter' | 'onPointerLeave' | 'onPointerDown' | 'onKeyDown' | 'onFocus' | 'onBlur' | 'aria-describedby'> & {
  ref: (element: HTMLElement | null) => void;
};
export type TooltipProps = OpenStateProps<TooltipOpenReason> & {
  text: string;
  children: (props: TooltipTriggerProps) => ReactNode;
  placement?: LayerPlacement | undefined;
  delayMs?: number | undefined;
  maxWidth?: number | string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
};
