import { useId, useImperativeHandle, useRef, useState } from 'react';
import { Button } from '../../actions/button/index.js';
import { Progress } from '../../feedback/progress/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import { collectionKeys } from '../../internal/utils/collection-keys.js';
import { fileAcceptRules, selectFiles } from '../../internal/utils/file-selection.js';
import type { FileRejection, FileUploadProps } from './types.js';

const statusText = { queued: '待上传', uploading: '上传中', done: '已完成', error: '上传失败' };
function sizeText(size: number) { return size < 1024 ? `${size} B` : size < 1024 * 1024 ? `${(size / 1024).toFixed(1)} KB` : `${(size / (1024 * 1024)).toFixed(1)} MB`; }
export function FileUpload({ files, onFilesSelect, onFilesReject, onRemove, onRetry, label = '附件', selectLabel = '选择文件', accept, multiple = false,
  maxSizeBytes, variant = 'button', showSize = true, disabled = false, ref, className, ...native }: FileUploadProps) {
  collectionKeys(files, undefined, 'FileUpload.files'); fileAcceptRules({ accept, maxSizeBytes });
  if (!label.trim() || !selectLabel.trim() || !['button', 'dropzone'].includes(variant) || typeof onFilesSelect !== 'function') throw new TypeError('FileUpload 需要名称、合法 variant 与 onFilesSelect。');
  for (const file of files) if (!file.name?.trim() || !Number.isSafeInteger(file.sizeBytes) || file.sizeBytes < 0 || !Object.hasOwn(statusText, file.status) || file.progress !== undefined && (!Number.isFinite(file.progress) || file.progress < 0 || file.progress > 100)) throw new TypeError('FileUpload 文件元数据无效。');
  const input = useRef<HTMLInputElement>(null), depth = useRef(0), id = useId(); useImperativeHandle(ref, () => input.current!, []);
  const [errors, setErrors] = useState<FileRejection[]>([]), [dragging, setDragging] = useState(false);
  const isDisabled = () => disabled || !input.current || input.current.matches(':disabled');
  const receive = (incoming: File[]) => {
    if (isDisabled() || !incoming.length) return;
    const result = selectFiles(incoming, { accept, multiple, maxSizeBytes }); setErrors(result.rejected);
    if (result.rejected.length) onFilesReject?.(result.rejected);
    if (result.accepted.length) onFilesSelect(result.accepted);
  };
  return <div {...native} className={classNames('bu-file-upload', className)} role="group" aria-label={label} aria-disabled={disabled || undefined}>
    <div className="bu-file-upload__select" data-variant={variant} data-dragging={dragging || undefined}
      onDragEnter={event => { if (variant === 'dropzone' && !isDisabled() && event.dataTransfer.types.includes('Files')) { event.preventDefault(); depth.current++; setDragging(true); } }}
      onDragLeave={() => { depth.current = Math.max(0, depth.current - 1); if (!depth.current) setDragging(false); }}
      onDragOver={event => { if (variant === 'dropzone' && !isDisabled() && event.dataTransfer.types.includes('Files')) { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; } }}
      onDrop={event => { depth.current = 0; setDragging(false); if (variant !== 'dropzone' || isDisabled() || !event.dataTransfer.types.includes('Files')) return; event.preventDefault(); receive(Array.from(event.dataTransfer.files)); }}>
      <input ref={input} type="file" hidden accept={accept} multiple={multiple} disabled={disabled} aria-label={label}
        onChange={event => { const incoming = Array.from(event.currentTarget.files ?? []); event.currentTarget.value = ''; receive(incoming); }} />
      <Button disabled={disabled} aria-describedby={`${id}-help`} onClick={() => { if (!isDisabled()) input.current?.click(); }}>{selectLabel}</Button>
      {variant === 'dropzone' && <p>也可以将文件拖到这里</p>}
      <p id={`${id}-help`} className="bu-file-upload__help">{accept ? `允许：${accept}` : '文件类型不限'}{maxSizeBytes !== undefined ? `；每个文件最多 ${sizeText(maxSizeBytes)}` : ''}{multiple ? '；可选择多个文件' : '；一次选择一个文件'}</p>
    </div>
    {!!errors.length && <ul className="bu-file-upload__errors" role="alert">{errors.map((error, index) => <li key={index}>{error.file.name}：{error.message}</li>)}</ul>}
    <ul className="bu-file-upload__files" aria-label={`${label}文件列表`}>{files.map(file => <li key={file.key} className="bu-file-upload__file">
      <div><strong>{file.name}</strong>{showSize && <span> · {sizeText(file.sizeBytes)}</span>}<span> · {statusText[file.status]}</span></div>
      {file.status === 'uploading' && <Progress label={`${file.name}上传进度`} value={file.progress ?? null} showValue />}
      {file.status === 'error' && <p className="bu-file-upload__error">{file.error || '上传失败，请重试。'}</p>}
      <div className="bu-file-upload__actions">{file.status === 'error' && onRetry && <Button variant="outline" disabled={disabled} onClick={() => onRetry(file.key)}>重试 {file.name}</Button>}
        {onRemove && <Button variant="ghost" disabled={disabled} onClick={() => onRemove(file.key)}>移除 {file.name}</Button>}</div>
    </li>)}</ul>
  </div>;
}
