import { forwardRef, useId } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { AlertProps, AlertSeverity } from './types.js';

const meaning: Record<AlertSeverity,string> = {info:'信息',success:'成功',warning:'警告',error:'错误'};
const symbols: Record<AlertSeverity,string> = {info:'i',success:'✓',warning:'!',error:'×'};
/** 播报强度由宿主明确选择；关闭只发送意图，不自行移除。 */
export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { children, title, severity, label = '提示', announcement = 'off', variant = 'soft', icon, showIcon = true, actions,
    closable = false, onClose, closeLabel = '关闭提示', className, ...native }, ref,
) {
  const id = useId();
  if (!['info','success','warning','error'].includes(severity)) throw new TypeError('Alert.severity 无效。');
  if (title !== undefined && (typeof title !== 'string' || !title.trim())) throw new TypeError('Alert.title 必须是非空字符串。');
  if ((children === null || children === undefined || children === false || children === '') && !title) throw new TypeError('Alert 需要标题或正文。');
  if (typeof label !== 'string' || !label.trim() || typeof closeLabel !== 'string' || !closeLabel.trim()) throw new TypeError('Alert 的区域及关闭名称必须非空。');
  if (!['off','polite','assertive'].includes(announcement) || !['soft','outlined'].includes(variant)) throw new TypeError('Alert 的播报或外观配置无效。');
  if (closable && typeof onClose !== 'function') throw new TypeError('Alert.closable 需要 onClose。');
  return <div {...native} ref={ref} className={classNames('bu-alert',className)} data-severity={severity} data-variant={variant}
    role={announcement === 'off' ? 'region' : announcement === 'polite' ? 'status' : 'alert'} aria-live={announcement} aria-atomic={announcement !== 'off' || undefined}
    aria-labelledby={native['aria-labelledby'] ?? (title ? id : undefined)} aria-label={native['aria-label'] ?? (title ? undefined : label)}>
    {showIcon && <span className="bu-alert__icon" aria-hidden="true">{icon ?? symbols[severity]}</span>}
    <div className="bu-alert__body">{title !== undefined && <div className="bu-alert__title" id={id}>{title}</div>}
      <div className="bu-alert__message"><span className="bu-alert__sr">{meaning[severity]}：</span>{children}</div>
      {actions !== undefined && actions !== null && actions !== false && <div className="bu-alert__actions">{actions}</div>}
    </div>
    {closable && <button className="bu-alert__close" type="button" aria-label={closeLabel} onClick={event=>{if(!event.defaultPrevented)onClose?.(event);}}><span aria-hidden="true">×</span></button>}
  </div>;
});
