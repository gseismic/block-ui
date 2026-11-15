import { fileURLToPath } from 'node:url';
import { inspectSource } from './architecture.mjs';

const result = await inspectSource(fileURLToPath(new URL('../packages/core/src', import.meta.url)));
if (result.errors.length) throw new Error(result.errors.join('\n'));
console.log(`架构检查通过：${result.components.length} 个组件，${result.modules} 个模块，${result.edges} 条依赖。`);
