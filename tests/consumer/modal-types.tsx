import { createRef } from 'react';
import { Drawer } from 'block-ui/drawer';
import { ConfirmDialog } from 'block-ui/confirm-dialog';
<Drawer title="详情" placement="bottom" bottomHeight={240} ref={createRef<HTMLDialogElement>()}>正文</Drawer>;
<ConfirmDialog title="归档" message="核对后继续" confirmLabel="归档" onConfirm={() => {}} />;
// @ts-expect-error 确认必须有明确意图处理
<ConfirmDialog title="归档" message="核对" confirmLabel="归档" />;
// @ts-expect-error 受控状态必须有宿主回调
<Drawer title="详情" open>正文</Drawer>;
