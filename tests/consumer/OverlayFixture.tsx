import { useState } from 'react';
import { Popover, type PopoverPlacement } from 'block-ui/popover';
import { Dialog } from 'block-ui/dialog';
import { Tooltip } from 'block-ui/tooltip';

/** 真实安装包的浮层交互回归；边界组合保留在测试夹具中。 */
export function OverlayFixture() {
  const [open, setOpen] = useState(false), [outside, setOutside] = useState(true);
  const [requests, setRequests] = useState<string[]>([]), [tips, setTips] = useState<string[]>([]);
  const [placement, setPlacement] = useState<PopoverPlacement>('bottom');
  const [outer, setOuter] = useState(false), [inner, setInner] = useState(false);
  const [nativeLocked, setNativeLocked] = useState(false), [nativeRequests, setNativeRequests] = useState<string[]>([]);
  return <section aria-label="浮层回归">
    <Tooltip text="回归操作的补充说明" delayMs={30} onOpenChange={(next, reason) => setTips(values => [...values, `${next}:${reason}`])}>
      {props => <button {...props}>回归说明触发器</button>}
    </Tooltip>
    <output data-testid="tooltip-requests">{tips.join(',')}</output>
    <label><input type="checkbox" checked={outside} onChange={event => setOutside(event.currentTarget.checked)} />指针外部关闭</label>
    <Popover label="拒绝关闭回归" open={open} closeOnOutside={outside}
      onOpenChange={(next, reason) => { if (next) setOpen(true); else setRequests(values => [...values, reason]); }}
      trigger={props => <button {...props}>回归受控浮层</button>}>
      <button>面板内操作</button>
    </Popover>
    <button>回归外部操作</button><button>另一个外部操作</button>
    <output data-testid="popover-requests">{requests.join(',')}</output>
    <label>箭头方向<select aria-label="箭头方向" value={placement} onChange={event => setPlacement(event.currentTarget.value as PopoverPlacement)}>
      {(['top', 'bottom', 'left', 'right', 'top-start', 'top-end', 'bottom-start', 'bottom-end', 'left-start', 'left-end', 'right-start', 'right-end'] as const)
        .map(value => <option key={value} value={value}>{value}</option>)}
    </select></label>
    <Popover label="箭头定位回归" placement={placement} arrow style={{ width: 260 }}
      trigger={props => <button {...props}>回归箭头触发器</button>}>
      <p>箭头应随触发器对齐。</p><button>保留面板操作</button>
    </Popover>
    <button onClick={() => setOuter(true)}>打开回归外窗</button>
    <Dialog title="回归外层窗口" open={outer} onOpenChange={setOuter}>
      <Popover label="禁止 Esc 的内浮层" closeOnEscape={false} trigger={props => <button {...props}>打开回归内浮层</button>}>
        {({ close }) => <button onClick={close}>关闭回归内浮层</button>}
      </Popover>
      <button onClick={() => setInner(true)}>打开回归内窗</button>
      <Dialog title="回归内层窗口" open={inner} onOpenChange={(next, reason) => { setNativeRequests(values => [...values, reason]); if (!nativeLocked) setInner(next); }}>
        <label><input type="checkbox" checked={nativeLocked} onChange={event => setNativeLocked(event.currentTarget.checked)} />拒绝内窗关闭</label>
        <output data-testid="native-dialog-requests">{nativeRequests.join(',')}</output>
        <form method="dialog"><button type="submit">提交回归内窗</button></form>
      </Dialog>
    </Dialog>
  </section>;
}
