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

async function withComponents(names, dependencies, sources, check) {
  const root = await mkdtemp(path.join(tmpdir(), 'block-ui-component-graph-'));
  try {
    for (const name of names) {
      const directory = path.join(root, 'actions', name);
      await mkdir(directory, { recursive: true });
      await writeFile(path.join(directory, 'component.meta.json'), JSON.stringify({
        id: name, name, layer: 2, domain: 'actions', entry: `block-ui/${name}`, css: `block-ui/${name}/style.css`,
        budgetGzipBytes: 3072, dependencies: dependencies[name] ?? [],
      }));
      await writeFile(path.join(directory, 'index.ts'), sources[`${name}/index.ts`] ?? 'export {};');
      await writeFile(path.join(directory, 'style.css'), sources[`${name}/style.css`] ?? '');
    }
    await check(await inspectSource(root));
  } finally { await rm(root, { recursive: true, force: true }); }
}

test('拒绝跨 TS 与 CSS 文件形成的组件环', async () => {
  await withComponents(['A', 'B'], { A: ['B'], B: ['A'] }, {
    'A/index.ts': 'export * from "../B/index.js";',
    'B/style.css': '@import "../A/style.css";',
  }, result => {
    assert.equal(result.edges, 2);
    assert.ok(result.errors.some(error => error.includes('组件图') && error.includes('依赖环')));
  });
});

test('拒绝三个组件跨不同文件形成的环', async () => {
  await withComponents(['A', 'B', 'C'], { A: ['B'], B: ['C'], C: ['A'] }, {
    'A/index.ts': 'export * from "../B/index.js";',
    'B/style.css': '@import url(../C/style.css);',
    'C/index.ts': 'export * from "../A/index.js";',
  }, result => assert.ok(result.errors.some(error => error.includes('组件图') && error.includes('依赖环'))));
});

test('允许跨文件的无环组件图和同组件内部引用', async () => {
  await withComponents(['A', 'B', 'C'], { A: ['B', 'C'], B: ['C'] }, {
    'A/index.ts': 'import "./style.css"; export * from "../B/index.js";',
    'A/style.css': '@import "../C/style.css";',
    'B/style.css': '@import "../C/style.css";',
  }, result => assert.deepEqual(result.errors, []));
});

test('仍拒绝单个组件内部的文件环', async () => {
  await withComponents(['A'], {}, { 'A/style.css': '@import "./style.css";' }, result => {
    assert.ok(result.errors.some(error => error.includes('依赖环')));
    assert.ok(result.errors.every(error => !error.includes('组件图')));
  });
});
