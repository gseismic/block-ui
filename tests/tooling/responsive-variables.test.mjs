import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../../packages/core/src/internal/utils/responsive-variables.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } });
const { responsiveVariables } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
const scalar = value => typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' ? String(value) : undefined;

test('响应式值保留零和false，单值只设置base', () => {
  assert.deepEqual(responsiveVariables('gap', 0, scalar), { '--_bu-gap-base': '0' });
  assert.deepEqual(responsiveVariables('wrap', false, scalar), { '--_bu-wrap-base': 'false' });
  assert.deepEqual(responsiveVariables('direction', 'row', scalar), { '--_bu-direction-base': 'row' });
});
test('只取命名断点自有字段，不复制未知、原型或数组内容', () => {
  const input = Object.assign(Object.create({ base: 'parent' }), { md: 'row', lg: undefined, xl: 'unknown' });
  assert.deepEqual(responsiveVariables('direction', input, scalar), { '--_bu-direction-md': 'row' });
  assert.deepEqual(responsiveVariables('direction', ['row', 'column'], scalar), {});
  assert.deepEqual(responsiveVariables('direction', null, scalar), {});
});
test('序列化拒绝的点不产生变量，保留前后有效点供CSS继承', () => {
  const gap = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 ? `${value}px` : undefined;
  assert.deepEqual(responsiveVariables('gap', { base: 0, sm: -1, md: NaN, lg: 24 }, gap), { '--_bu-gap-base': '0px', '--_bu-gap-lg': '24px' });
  assert.deepEqual(responsiveVariables('gap', Infinity, gap), {});
});
