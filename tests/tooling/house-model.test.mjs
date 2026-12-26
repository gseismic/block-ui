import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../../examples/basic/shared/', import.meta.url));
const bundle = await build({
  stdin: { contents: "export * from './house-model.ts'; export {homes} from './homes.ts';", resolveDir: dir },
  bundle: true, write: false, format: 'esm', loader: { '.webp': 'empty' },
});
const { rankHomes, homes, defaultFilters } = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64'));

test('使用实际五套示例数据验证初始评分、顺序及输入不变性', () => {
  const before = structuredClone(homes);
  const ranked = rankHomes(homes);
  assert.deepEqual(ranked.map(h => h.key), ['pine', 'park', 'maple', 'river', 'lake']);
  assert.deepEqual(ranked.map(h => h.rank), [1, 2, 3, 4, 5]);
  assert.equal(ranked[0].score, 81.6);
  assert.deepEqual(homes, before);
});
test('筛选包含边界，移除最便宜的房源不会改变其余评分', () => {
  const rows = rankHomes(homes, { budget: 420, area: 98, commute: 32 });
  assert.deepEqual(rows.map(row => row.key), ['pine']);
  assert.equal(rows[0].score, rankHomes(homes)[0].score);
  assert.deepEqual(rankHomes(homes, { budget: 419, area: 98, commute: 32 }), []);
  assert.deepEqual(rankHomes([]), []);
});
test('单一权重分别选出最低价、最短通勤与最高环境分，全零时按等权', () => {
  const first = (price, transit, environment) => rankHomes(homes, undefined, { price, transit, environment })[0].key;
  assert.equal(first(100, 0, 0), 'maple');
  assert.equal(first(0, 100, 0), 'park');
  assert.equal(first(0, 0, 100), 'lake');
  assert.deepEqual(rankHomes(homes, undefined, { price: 0, transit: 0, environment: 0 }),
    rankHomes(homes, undefined, { price: 1, transit: 1, environment: 1 }));
});
test('同分优先低价，新数据默认全部可见，超长通勤分不为负数', () => {
  const data = [960, 805].map((price, i) => ({ ...homes[0], key: String(i), price, area: 45, commute: 110 }));
  const result = rankHomes(data, defaultFilters(data), { price: 0, transit: 1, environment: 0 });
  assert.deepEqual(result.map(row => row.price), [805, 960]);
  assert.equal(result[0].score, 0);
});
