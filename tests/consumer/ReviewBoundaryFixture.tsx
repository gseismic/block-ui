import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Combobox } from 'block-ui/combobox';
import { MultiSelect } from 'block-ui/multi-select';
import { Dialog } from 'block-ui/dialog';
import { Popover } from 'block-ui/popover';
import { FileUpload } from 'block-ui/file-upload';
import { PriceText } from 'block-ui/price-text';
import { NumberText } from 'block-ui/number-text';

const items = [{ key: 'month', label: '月度报告' }, { key: 'quarter', label: '季度报告' }];

function TransientDialog({ onReady }: { onReady: () => void }) {
  useLayoutEffect(onReady, [onReady]);
  return <Dialog defaultOpen title="短暂窗口"><button>短暂操作</button></Dialog>;
}

function FocusUpdatingDialogs() {
  const [alternate, setAlternate] = useState(false), updated = useRef(false);
  const first = useRef<HTMLButtonElement>(null), second = useRef<HTMLButtonElement>(null);
  return <Dialog defaultOpen title="焦点更新外窗" onFocus={() => {
    if (!updated.current) { updated.current = true; flushSync(() => setAlternate(true)); }
  }}><Dialog defaultOpen title="焦点更新中窗">
    <Dialog defaultOpen title="焦点更新内窗" initialFocusRef={alternate ? second : first}>
      <button ref={first}>初始内窗焦点</button><button ref={second}>更新后的内窗焦点</button>
    </Dialog>
  </Dialog></Dialog>;
}

/** 真实安装包的边界回归；宿主状态与原生表单/事件一起验证。 */
export function ReviewBoundaryFixture() {
  const [cancelReset, setCancelReset] = useState(true), [nested, setNested] = useState(false), [transient, setTransient] = useState(false);
  const [focusUpdating, setFocusUpdating] = useState(false);
  const outerFocus = useRef<HTMLButtonElement>(null), innerFocus = useRef<HTMLButtonElement>(null);
  const [modalEvents, setModalEvents] = useState<string[]>([]);
  const [backdrop, setBackdrop] = useState(false), [popover, setPopover] = useState(false);
  const [rejectPopover, setRejectPopover] = useState(false), [preventBackdrop, setPreventBackdrop] = useState(false);
  const [outsideEvents, setOutsideEvents] = useState<string[]>([]);
  const [groupDisabled, setGroupDisabled] = useState(true), [fileCount, setFileCount] = useState(0), [rejectCount, setRejectCount] = useState(0);
  return <main style={{ padding: 24, color: 'rgb(0, 0, 128)' }}>
    <label><input type="checkbox" checked={cancelReset} onChange={event => setCancelReset(event.currentTarget.checked)} />取消选择重置</label>
    <form id="boundary-combo" onReset={event => { if (cancelReset) event.preventDefault(); }}>
      <Combobox label="重置单选" items={items} name="report" defaultValue="month" />
      <button type="reset">重置单选表单</button>
    </form>
    <form id="boundary-multi" onReset={event => { if (cancelReset) event.preventDefault(); }}>
      <MultiSelect label="重置多选" items={items} name="report" defaultSelectedKeys={['month']} />
      <button type="reset">重置多选表单</button>
    </form>
    <button onClick={() => setNested(true)}>同时挂载嵌套窗口</button>
    <button onClick={() => setTransient(true)}>挂载后立即卸载窗口</button>
    <button onClick={() => setFocusUpdating(true)}>初焦时更新内窗配置</button>
    {focusUpdating && <FocusUpdatingDialogs />}
    {transient && <TransientDialog onReady={() => setTransient(false)} />}
    {nested && <Dialog defaultOpen title="同时打开外窗" initialFocusRef={outerFocus}
      onOpenChange={(next, reason) => { if (!next) setModalEvents(events => [...events, `outer:${reason}`]); }}>
      <button ref={outerFocus}>外窗焦点</button>
      <Dialog defaultOpen title="同时打开内窗" initialFocusRef={innerFocus}
        onOpenChange={(next, reason) => { if (!next) setModalEvents(events => [...events, `inner:${reason}`]); }}>
        <button ref={innerFocus}>内窗焦点</button>
        <button onClick={() => setNested(false)}>卸载嵌套窗口</button>
      </Dialog>
    </Dialog>}
    <output data-testid="modal-events">{modalEvents.join(',')}</output>
    <button onClick={() => { setOutsideEvents([]); setBackdrop(true); }}>打开遮罩回归窗口</button>
    <Dialog title="遮罩回归窗口" open={backdrop} closeOnOutside onOpenChange={(next, reason) => {
      setBackdrop(next); if (!next) setOutsideEvents(events => [...events, `dialog:${reason}`]);
    }} onPointerDown={event => { if (preventBackdrop && event.target === event.currentTarget) event.preventDefault(); }}>
      <label><input type="checkbox" checked={rejectPopover} onChange={event => setRejectPopover(event.currentTarget.checked)} />拒绝浮层关闭</label>
      <label><input type="checkbox" checked={preventBackdrop} onChange={event => setPreventBackdrop(event.currentTarget.checked)} />阻止遮罩按下</label>
      <Popover label="遮罩内浮层" open={popover} onOpenChange={(next, reason) => {
        if (!next) setOutsideEvents(events => [...events, `popover:${reason}`]);
        if (next || !rejectPopover) setPopover(next);
      }} trigger={props => <button {...props}>打开遮罩内浮层</button>}><button>浮层内操作</button></Popover>
    </Dialog>
    <output data-testid="outside-events">{outsideEvents.join(',')}</output>
    <button onClick={() => setGroupDisabled(value => !value)}>切换附件组禁用</button>
    <fieldset disabled={groupDisabled}><legend>附件组</legend>
      <FileUpload label="分组附件" variant="dropzone" files={[]} accept=".csv"
        onFilesSelect={files => setFileCount(value => value + files.length)} onFilesReject={() => setRejectCount(value => value + 1)} />
    </fieldset>
    <output data-testid="file-events">{fileCount}:{rejectCount}</output>
    <PriceText data-testid="boundary-price" amount="12.50" locale="en-US" currency="USD" style={{ '--bu-price-text-fg': 'rgb(255, 0, 0)' }} />
    <PriceText data-testid="boundary-price-default" amount="1" locale="en-US" currency="USD" />
    <div style={{ '--bu-price-text-fg': 'rgb(255, 0, 0)' } as React.CSSProperties}>
      <PriceText data-testid="boundary-price-isolated" amount="2" locale="en-US" currency="USD" />
    </div>
    <NumberText data-testid="boundary-number" value="12.50" locale="en-US" />
    <NumberText data-testid="boundary-compact" value="1234.5" locale="en-US" notation="compact" fractionDigits={2} />
  </main>;
}
