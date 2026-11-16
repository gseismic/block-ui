import { renderToString } from 'react-dom/server';
import { FileUpload } from 'block-ui/file-upload';
const markup = renderToString(<FileUpload files={[{ key: 'a', name: 'a.csv', sizeBytes: 0, status: 'uploading', progress: 0 }]} onFilesSelect={() => {}} />);
if (!markup.includes('0 B') || !markup.includes('aria-valuenow="0"')) throw new Error('FileUpload 丢失零字节或零进度。');
let threw = false; try { renderToString(<FileUpload files={[]} onFilesSelect={() => {}} maxSizeBytes={-1} />); } catch { threw = true; }
if (!threw) throw new Error('FileUpload 未拒绝非法大小约束。');
console.log('FileUpload SSR：零值与非法约束通过。');
