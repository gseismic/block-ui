import { createRef } from 'react';
import { Popover } from 'block-ui/popover';
import { Dialog } from 'block-ui/dialog';
import { Tooltip } from 'block-ui/tooltip';
<Popover label="说明" ref={createRef<HTMLDivElement>()} trigger={props => <button {...props}>展开</button>}>{({ close }) => <button onClick={close}>完成</button>}</Popover>;
<Dialog title="编辑" open={false} onOpenChange={() => {}} initialFocusRef={createRef<HTMLInputElement>()} ref={createRef<HTMLDialogElement>()}>内容</Dialog>;
<Tooltip text="补充说明">{props => <button {...props}>帮助</button>}</Tooltip>;
// @ts-expect-error 受控窗口不能缺少宿主回调
<Dialog title="编辑" open>内容</Dialog>;
// @ts-expect-error 状态不能混用
<Popover open defaultOpen onOpenChange={() => {}} trigger={props => <button {...props}>说明</button>}>内容</Popover>;
// @ts-expect-error 说明仅支持非交互文本
<Tooltip text={<button>操作</button>}>{props => <button {...props}>说明</button>}</Tooltip>;
