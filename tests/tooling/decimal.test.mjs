import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
const source = await readFile(new URL('../../packages/core/src/internal/utils/decimal.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } });
const { isDecimal, parseDecimalDraft, compareDecimal, decimalIssue, stepDecimal, formatDecimal } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

test('十进制只接受有界普通记法，数值和指数不混入业务值', () => {
  for (const value of ['0', '-0', '001.20', '9'.repeat(1000)]) assert.equal(isDecimal(value), true);
  for (const value of [null, 1, NaN, Infinity, '', '1e3', '+1', '.5', '1.', ' 1', 'NaN', '9'.repeat(1001)]) assert.equal(isDecimal(value), false);
});
test('草稿允许临时负号和小数点，但仅完整编辑能提交', () => {
  for (const value of ['-', '+', '.', '-.', '1,000', '1e2']) assert.equal(parseDecimalDraft(value), undefined);
  assert.equal(parseDecimalDraft(''), null); assert.equal(parseDecimalDraft('  '), null);
  assert.equal(parseDecimalDraft(' +0001.20 '), '1.20'); assert.equal(parseDecimalDraft('-.50'), '-0.50'); assert.equal(parseDecimalDraft('1.'), '1');
});
test('超安全整数和极小小数的比较不丢位', () => {
  assert.equal(compareDecimal('9007199254740993.000001', '9007199254740993.000002'), -1);
  assert.equal(compareDecimal('-9007199254740993', '-9007199254740992'), -1);
  assert.equal(compareDecimal('000.1000', '0.1'), 0); assert.equal(compareDecimal('-0', '0.00'), 0);
  assert.equal(compareDecimal('0.' + '0'.repeat(990) + '1', '0'), 1);
});
test('范围与步长使用精确网格，空值只有required约束', () => {
  assert.equal(decimalIssue('0.3', undefined, undefined, '0.1'), undefined);
  assert.equal(decimalIssue('0.30000000000000000001', undefined, undefined, '0.1'), 'step');
  assert.equal(decimalIssue('-0.2', '-0.3', '0.3', '0.1'), undefined);
  assert.equal(decimalIssue('-0.31', '-0.3'), 'min'); assert.equal(decimalIssue('0.31', undefined, '0.3'), 'max');
  assert.equal(decimalIssue(null), undefined); assert.equal(decimalIssue(null, undefined, undefined, undefined, true), 'required');
});
test('步进处理负数方向、非格点、范围外值与空值，不夹到非法上限', () => {
  assert.equal(stepDecimal('9007199254740993.10', 1, undefined, undefined, '0.01'), '9007199254740993.11');
  assert.equal(stepDecimal('-0.3', 1, undefined, undefined, '0.2'), '-0.2'); assert.equal(stepDecimal('-0.3', -1, undefined, undefined, '0.2'), '-0.4');
  assert.equal(stepDecimal('1.3', 1, '0', '2', '0.2'), '1.4'); assert.equal(stepDecimal('1.3', -1, '0', '2', '0.2'), '1.2');
  assert.equal(stepDecimal('3', -1, '0', '1.3', '0.2'), '1.2'); assert.equal(stepDecimal('1.2', 1, '0', '1.3', '0.2'), null);
  assert.equal(stepDecimal(null, 1, '1.1', '1.3', '0.2'), '1.1'); assert.equal(stepDecimal(null, -1, undefined, '-0.1', '0.2'), '-0.2');
  assert.equal(stepDecimal(null, 1, '-0.1', '0.1', '0.2'), '0.1'); assert.equal(stepDecimal(null, -1, '-0.1', '0.1', '0.2'), '-0.1');
});
test('显示精确舍入、进位和负半数，保持传入业务值不变', () => {
  const value = '9007199254740993.995'; assert.equal(formatDecimal(value, true, 2), '9,007,199,254,740,994.00'); assert.equal(value, '9007199254740993.995');
  assert.equal(formatDecimal('-1.005', false, 2), '-1.01'); assert.equal(formatDecimal('-0.005', true, 2), '-0.01');
  assert.equal(formatDecimal('-0.004', false, 2), '0.00'); assert.equal(formatDecimal('9.9', false, 0), '10');
  assert.equal(formatDecimal('1.2', false, 4), '1.2000'); assert.equal(formatDecimal(null, true, 2), '');
});
test('步进输出维持资源边界且保留完整小数', () => {
  assert.equal(stepDecimal('9'.repeat(1000), 1), null);
  assert.equal(stepDecimal('0.00000000000000000001', 1, undefined, undefined, '0.00000000000000000001'), '0.00000000000000000002');
});
test('独立整数分币参照覆盖正负网格与双向步进', () => {
  const cents = value => (value < 0 ? '-' : '') + Math.floor(Math.abs(value) / 100) + '.' + String(Math.abs(value) % 100).padStart(2, '0');
  for (let unit = -30; unit <= 230; unit++) {
    const q = (unit + 31) / 7;
    for (const direction of [-1, 1]) {
      const target = -31 + (direction === 1 ? Math.floor(q) + 1 : Math.ceil(q) - 1) * 7;
      const result = stepDecimal(cents(unit), direction, '-0.31', '2.39', '0.07');
      if (target > 239 || target < -31) assert.equal(result, null);
      else { assert.equal(compareDecimal(result, cents(target)), 0); assert.equal(decimalIssue(result, '-0.31', '2.39', '0.07'), undefined); }
    }
  }
});
