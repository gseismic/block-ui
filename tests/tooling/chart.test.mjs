import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

const source = new URL('../../packages/core/src/data/data-table-chart/series.ts', import.meta.url);
const output = await build({ entryPoints: [source.pathname], bundle: true, write: false, format: 'esm' });
const { project, readPoints, sector } = await import('data:text/javascript;base64,' + Buffer.from(output.outputFiles[0].contents).toString('base64'));

test('读数保留零和缺失，忽略原型字段，不改写行', () => {
  const first = Object.freeze({ key: 'a', value: 0, name: '零' });
  const inherited = Object.assign(Object.create({ value: 8, name: '原型' }), { key: 'b' });
  const points = readPoints([first, inherited], 'name', 'value');
  assert.deepEqual(points, [{ key: 'a', label: '零', value: 0 }, { key: 'b', label: 'b', value: null }]);
  assert.equal(project(points).count, 1);
  assert.throws(() => readPoints([{ key: 'b', value: false }], 'key', 'value'), /rows\[0\].value/);
});
test('正负极值保持零线和方向，极小数值仍能算出比例', () => {
  const limit = Number.MAX_VALUE;
  const { y } = project([{ value: -limit }, { value: limit }]);
  assert.deepEqual([-limit, 0, limit].map(y), [100, 50, 0]);
  const small = Number.MIN_VALUE;
  const { ratio } = project([{ value: small }, { value: null }, { value: 3 * small }]);
  assert.equal(ratio(small), .25);
  assert.match(sector(.25, .75), /A100 100 0 1 1/);
  assert.match(sector(0, .25), /A100 100 0 0 1/);
});
