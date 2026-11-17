import { useRef } from 'react';
import { Button } from '../../actions/button/index.js';
import { Drawer } from '../drawer/index.js';
import { useOpenState } from '../../internal/behavior/use-open-state.js';
import { collectionKeys } from '../../internal/utils/collection-keys.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { ActionSheetProps } from './types.js';

/** 动作只上报宿主；preventDefault 保留面板，受控调用方可拒绝关闭。 */
export function ActionSheet({ actions, title = '操作', cancelLabel = '取消', onAction, open, defaultOpen, onOpenChange, className, showCloseButton = false, ...drawer }: ActionSheetProps) {
  const [visible, change] = useOpenState({ open, defaultOpen, onOpenChange }), cancel = useRef<HTMLButtonElement>(null);
  collectionKeys(actions, undefined, 'ActionSheet.actions');
  for (const action of actions) if (!action || !action.key.trim() || typeof action.label !== 'string' || !action.label.trim()) throw new TypeError('ActionSheet 动作需要非空 key 和 label。');
  if (typeof cancelLabel !== 'string' || !cancelLabel.trim()) throw new TypeError('ActionSheet.cancelLabel 不能为空。');
  return <Drawer {...drawer} open={visible} onOpenChange={change} title={title} placement="bottom" initialFocusRef={cancel}
    showCloseButton={showCloseButton} className={classNames('bu-action-sheet', className)}
    footer={<Button ref={cancel} fullWidth variant="outline" onClick={() => change(false, 'cancel')}>{cancelLabel}</Button>}>
    <ul className="bu-action-sheet__actions">{actions.map(action => <li key={action.key}>
      <Button fullWidth variant="ghost" tone={action.tone ?? 'neutral'} disabled={action.disabled} onClick={event => {
        onAction?.(action.key, event);
        if (!event.defaultPrevented) change(false, 'action');
      }}><span className="bu-action-sheet__label">{action.label}{action.description && <span className="bu-action-sheet__description">{action.description}</span>}</span></Button>
    </li>)}</ul>
  </Drawer>;
}
