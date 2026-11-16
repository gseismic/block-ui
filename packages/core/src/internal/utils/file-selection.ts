export type FileSelectionOptions = { accept?: string | undefined; multiple?: boolean | undefined; maxSizeBytes?: number | undefined };
export type FileRejectionCode = 'type' | 'size' | 'multiple';
export type FileRejection = { file: File; code: FileRejectionCode; message: string };

export function fileAcceptRules({ accept, maxSizeBytes }: FileSelectionOptions) {
  if (maxSizeBytes !== undefined && (!Number.isSafeInteger(maxSizeBytes) || maxSizeBytes < 0)) throw new RangeError('maxSizeBytes 必须为非负安全整数。');
  const rules = [...new Set((accept ?? '').split(',').map(rule => rule.trim().toLowerCase()).filter(Boolean))];
  if (rules.some(rule => !/^\.[^\s,]+$/.test(rule) && !/^[\w!#$&^.+-]+\/(?:[\w!#$&^.+-]+|\*)$/.test(rule))) throw new TypeError('accept 需要扩展名、MIME 或类型通配，以逗号分隔。');
  return rules;
}

/** 名称/MIME/大小提示性校验，不读取内容，也不修改文件对象。 */
export function selectFiles(files: readonly File[], options: FileSelectionOptions) {
  const rules = fileAcceptRules(options), accepted: File[] = [], rejected: FileRejection[] = [];
  for (const file of files) {
    if (!options.multiple && files.length > 1) { rejected.push({ file, code: 'multiple', message: '一次只能选择一个文件。' }); continue; }
    const name = file.name.toLowerCase(), type = file.type.toLowerCase();
    if (rules.length && !rules.some(rule => rule.startsWith('.') ? name.endsWith(rule) : rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : type === rule)) {
      rejected.push({ file, code: 'type', message: '文件类型不符合要求。' }); continue;
    }
    if (options.maxSizeBytes !== undefined && file.size > options.maxSizeBytes) { rejected.push({ file, code: 'size', message: `文件超过 ${options.maxSizeBytes} 字节限制。` }); continue; }
    accepted.push(file);
  }
  return { accepted, rejected };
}
