import { mkdir, copyFile, readFile, access, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { filesIn } from './files.mjs';
import { inspectSource } from './architecture.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = path.join(root, 'packages/core/src'), output = path.join(root, 'packages/core/dist');
const architecture = await inspectSource(source);
if (architecture.errors.length) throw new Error(architecture.errors.join('\n'));
// 只清理本脚本固定的生成目录，不删除源码或宿主文件。
await rm(output, { recursive: true, force: true });
const result = spawnSync('pnpm', ['exec', 'tsc', '-p', 'packages/core/tsconfig.json'], { cwd: root, stdio: 'inherit' });
if (result.status !== 0) process.exit(result.status ?? 1);
for (const file of (await filesIn(source)).filter(file => file.endsWith('.css'))) {
  const target = path.join(output, path.relative(source, file));
  await mkdir(path.dirname(target), { recursive: true });
  await copyFile(file, target);
}
const pkg = JSON.parse(await readFile(path.join(root, 'packages/core/package.json'), 'utf8'));
for (const value of Object.values(pkg.exports)) {
  for (const target of typeof value === 'string' ? [value] : Object.values(value)) await access(path.resolve(output, '..', target));
}
console.log('构建完成：ESM、类型和独立 CSS 导出已核验。');
