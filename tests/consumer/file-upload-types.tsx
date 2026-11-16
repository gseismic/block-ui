import { createRef } from 'react';
import { FileUpload } from 'block-ui/file-upload';
<FileUpload files={[]} onFilesSelect={files => files.forEach(file => file.arrayBuffer())} ref={createRef<HTMLInputElement>()} />;
// @ts-expect-error 选择必须交由宿主处理
<FileUpload files={[]} />;
// @ts-expect-error 状态不能自造已上传标记
<FileUpload files={[{ key: 'a', name: 'a', sizeBytes: 0, status: 'success' }]} onFilesSelect={() => {}} />;
