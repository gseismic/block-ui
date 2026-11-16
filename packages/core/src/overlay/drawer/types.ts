import type { DialogProps } from '../dialog/index.js';
export type DrawerProps = DialogProps & {
  placement?: 'start' | 'end' | 'bottom' | undefined;
  bottomHeight?: number | string | undefined;
};
