import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
const output = await build({ entryPoints: [new URL('../../packages/core/src/internal/utils/file-selection.ts', import.meta.url).pathname], bundle: true, write: false, format: 'esm', platform: 'node', target: 'es2022' });
const { selectFiles, fileAcceptRules } = await import(`data:text/javascript;base64,${Buffer.from(output.outputFiles[0].contents).toString('base64')}`);
test('扩展名大小写、MIME 与空 MIME 的部分接受', () => {
  const files = [new File(['a'], 'REPORT.CSV'), new File(['a'], 'photo.bin', { type: 'image/png' }), new File(['a'], 'unknown.bin')];
  const result = selectFiles(files, { accept: '.csv,image/*', multiple: true });
  assert.deepEqual(result.accepted, files.slice(0, 2)); assert.equal(result.rejected[0].code, 'type'); assert.equal(result.rejected[0].file, files[2]);
});
test('大小上限包含等值与零字节，不修改文件', () => {
  const empty = new File([], 'empty.txt'), exact = new File(['1234'], 'exact.txt'), large = new File(['12345'], 'large.txt');
  assert.deepEqual(selectFiles([empty], { maxSizeBytes: 0 }).accepted, [empty]);
  const result = selectFiles([empty, exact, large], { multiple: true, maxSizeBytes: 4 }); assert.deepEqual(result.accepted, [empty, exact]); assert.equal(result.rejected[0].code, 'size'); assert.equal(large.size, 5);
});
test('单选多文件整体拒绝且非法约束明确报错', () => {
  const result = selectFiles([new File([], 'a'), new File([], 'b')], {}); assert.equal(result.accepted.length, 0); assert.deepEqual(result.rejected.map(item => item.code), ['multiple', 'multiple']);
  for (const options of [{ accept: '*.csv' }, { maxSizeBytes: -1 }, { maxSizeBytes: Infinity }]) assert.throws(() => fileAcceptRules(options));
});
