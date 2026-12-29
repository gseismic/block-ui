import { expect, test } from '@playwright/test';
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

test('独立宿主只收到主动提交的有效选择，等待时防重复，失败后可重试', async ({ page }) => {
  const { consumer } = JSON.parse(readFileSync('.artifacts/consumer-result.json', 'utf8'));
  const built = await build({
    absWorkingDir: consumer, bundle: true, write: false, outdir: 'test-embed', jsx: 'automatic',
    loader: { '.webp': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"' },
    stdin: { loader: 'tsx', resolveDir: consumer, contents: `
      import { createRoot } from 'react-dom/client';
      import { HouseComparison } from './shared/HouseComparison.js';
      import { homes } from './shared/homes.js';
      function requestAnalysis(request) {
        const log = document.querySelector('body > ol');
        log.appendChild(document.createElement('li')).textContent = JSON.stringify(request);
        if (log.children.length > 1) return;
        // 模拟宿主改写收到的参数，不能影响组件状态或下一次提交。
        Reflect.set(request.weights, 'price', 0);
        Reflect.set(request.filters, 'budget', 0);
        Reflect.set(request.homeIds, 'length', 0);
        return new Promise((_, reject) => {
          document.querySelector('#fail').onclick = () => reject(new Error('模拟失败'));
        });
      }
      createRoot(document.querySelector('main')).render(<>
        <div id="app"><HouseComparison homes={homes} onRequestAnalysis={requestAnalysis} /></div>
        <div id="local"><HouseComparison homes={homes} /></div>
      </>);
    ` },
  });
  await page.setContent('<main style="width:295px"></main><button id="fail">拒绝</button><ol></ol>');
  await page.addStyleTag({ content: built.outputFiles.find(file => file.path.endsWith('.css'))!.text });
  await page.addScriptTag({ content: built.outputFiles.find(file => file.path.endsWith('.js'))!.text });
  const app = page.locator('#app');
  const submit = page.getByRole('button', { name: '让 Agent 进一步分析', exact: true });
  const calls = page.locator('body > ol > li');
  const check = (name: string) => app.getByRole('checkbox', { name: '对比 ' + name }).check();
  const local = page.locator('#local');
  await local.getByRole('checkbox', { name: '对比 松庭里' }).check();
  await local.getByRole('checkbox', { name: '对比 青禾里' }).check();
  await expect(local.getByRole('button', { name: /Agent/ })).toHaveCount(0);
  await check('湖畔云栖');
  await expect(submit).toBeDisabled();
  await check('青禾里');
  await expect(submit).toBeEnabled();
  await app.getByRole('button', { name: '筛选与权重' }).click();
  await app.getByRole('slider', { name: '预算上限' }).press('PageDown');
  await expect(submit).toBeDisabled();
  await app.getByRole('slider', { name: '价格权重' }).press('ArrowLeft');
  await check('松庭里');
  await expect(calls).toHaveCount(0);
  expect(await app.evaluate(el => el.scrollWidth <= el.clientWidth)).toBeTruthy();
  await submit.click();
  const pending = app.getByRole('button', { name: /正在提交/ });
  await expect(pending).toBeDisabled();
  await check('枫桥新苑');
  await expect(pending).toHaveAccessibleDescription(/^松庭里、青禾里 本轮已选定/);
  await app.getByRole('checkbox', { name: '对比 枫桥新苑' }).uncheck();
  await pending.evaluate(el => (el as HTMLButtonElement).click());
  await expect(calls).toHaveCount(1);
  const expected = {
    homeIds: ['pine', 'park'], filters: { budget: 540, area: 60, commute: 60 },
    weights: { price: 39, transit: 35, environment: 25 },
  };
  expect(JSON.parse(await calls.first().innerText())).toEqual(expected);
  await page.locator('#fail').click();
  await expect(app.getByRole('alert')).toBeVisible();
  await submit.click();
  await expect(calls).toHaveCount(2);
  expect(JSON.parse(await calls.last().innerText())).toEqual(expected);
  await expect(app.getByRole('alert')).toHaveCount(0);
  await expect(submit).toBeEnabled();
});
