import { Dialog } from '../dialog/index.js';
import { useOpenState } from '../../internal/behavior/use-open-state.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { DrawerProps } from './types.js';

/** 绘制侧栏或底部面板，完整复用 Dialog 的模态生命周期。 */
export function Drawer({ placement = 'end', width, size = 'md', bottomHeight = 'auto', open, defaultOpen, onOpenChange, style, className, ...dialog }: DrawerProps) {
  const [visible, change] = useOpenState({ open, defaultOpen, onOpenChange });
  if (!['start', 'end', 'bottom'].includes(placement)) throw new TypeError('Drawer.placement 无效。');
  const panelWidth = width ?? ({ sm: 320, md: 400, lg: 560, full: '100vw' } as const)[size];
  return <Dialog {...dialog} open={visible} onOpenChange={change} size={size} width={placement === 'bottom' ? '100%' : panelWidth}
    data-placement={placement} className={classNames('bu-drawer', className)} style={{ ...(placement === 'bottom' ? { height: bottomHeight } : {}), ...style }} />;
}
