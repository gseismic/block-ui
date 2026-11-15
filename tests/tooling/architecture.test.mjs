import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { validateGraph, inspectSource } from '../../scripts/architecture.mjs';

const node = (id, layer, dependencies = []) => ({ id, owner: id, layer, component: layer >= 2, dependencies });
test('允许声明的跨层与同层复用', () => {
  assert.deepEqual(validateGraph([node('SearchField',3,['Input']),node('Input',2,['Button']),node('Button',2)], [['SearchField','Input'],['Input','Button']]), []);
});
test('拒绝反向耦合、未声明依赖和循环，包括类型/CSS 解析后得到的边', () => {
  const errors = validateGraph([node('Base',2),node('Panel',4,['Base'])], [['Base','Panel'],['Panel','Base']]);
  assert.ok(errors.some(value => value.includes('向上依赖')));
  assert.ok(errors.some(value => value.includes('未声明')));
  assert.ok(errors.some(value => value.includes('依赖环')));
});
test('拒绝不在目录的目标', () => {
  assert.ok(validateGraph([node('Button',2)], [['Button','Missing']]).some(value => value.includes('未定义')));
});

test('扫描真实类型导入与无引号 CSS url，不能绕过分层', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'block-ui-architecture-'));
  try {
    await mkdir(path.join(root,'actions/button'),{recursive:true});
    await mkdir(path.join(root,'internal/types'),{recursive:true});
    await writeFile(path.join(root,'actions/button/component.meta.json'),JSON.stringify({id:'C001',name:'Button',layer:2,domain:'actions',entry:'block-ui/button',css:'block-ui/button/style.css',budgetGzipBytes:3072,dependencies:[]}));
    await writeFile(path.join(root,'actions/button/index.ts'),'export type ButtonProps = { label: string };');
    await writeFile(path.join(root,'actions/button/style.css'),'.bu-button { color: blue; }');
    await writeFile(path.join(root,'internal/types/bad.ts'),'export type Bad = import("../../actions/button/index.js").ButtonProps;');
    await writeFile(path.join(root,'internal/types/bad.css'),'@import url(../../actions/button/style.css);');
    const result = await inspectSource(root);
    assert.equal(result.edges, 2);
    assert.equal(result.errors.filter(error=>error.includes('向上依赖')).length, 2);
  } finally { await rm(root,{recursive:true,force:true}); }
});
