import { expect, test, type Locator, type Page } from '@playwright/test';
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { formDevices } from './form-example-devices';

const button = (root: Page | Locator, name: string) => root.getByRole('button', { name, exact: true });
const range = (root: Page | Locator, name: string) => root.getByRole('slider', { name, exact: true });
async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
}

for (const { name, width, height, touch } of formDevices) {
  test.describe(name, () => {
    test.use({ viewport: { width, height }, isMobile: touch, hasTouch: touch });
    test('在消息中看图、定位、选房、查表、比较、返回排名', async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto('/');
      await page.getByRole('link', { name: '在聊天中比较五套房源' }).click();
      const app = page.getByRole('article', { name: 'Agent 回复' });
      const choose = async (label: string) => {
        const control = button(app, label);
        if (touch) await control.tap(); else await control.press('Enter');
        await fits(page);
      };
      await expect(app.getByRole('heading', { name: '房源对比' })).toBeVisible();
      await expect(app.getByRole('checkbox', { name: /^对比 / })).toHaveCount(5);
      await choose('预览 松庭里');
      await expect(page.getByRole('dialog')).toContainText('松庭里');
      await button(page, '下一套').click();
      await expect(page.getByRole('dialog')).toContainText('青禾里');
      await page.keyboard.press('Escape');
      await app.getByRole('checkbox', { name: '对比 松庭里' }).check();
      await app.getByRole('checkbox', { name: '对比 滨河公馆' }).check();
      await choose('地图');
      await choose('定位 湖畔云栖');
      await expect(app).toContainText('湖景公园 · 低密社区');
      await choose('表格');
      await expect(app.locator('tbody tr')).toHaveCount(5);
      await choose('对比已选');
      await expect(app.locator('tbody tr')).toHaveCount(2);
      await expect(app.locator('tbody')).toContainText('松庭里');
      await expect(app.locator('tbody')).toContainText('滨河公馆');
      await choose('返回全部');
      await choose('排名');
      await expect(app).toContainText('81.6');
      await choose('图文');
      await expect(app.getByRole('checkbox', { checked: true })).toHaveCount(2);
      expect(errors).toEqual([]);
    });

    test('主动提交并调整权重再次分析，保留前一轮选择与结论', async ({ page }) => {
      await page.goto('/house-comparison');
      const submit = button(page, '让 Agent 进一步分析');
      await expect(submit).toBeDisabled();
      for (const name of ['滨河公馆', '松庭里']) {
        await page.getByRole('checkbox', { name: '对比 ' + name }).check();
      }
      await button(page, '对比已选').click();
      await expect(page.getByRole('article', { name: '模拟 Agent 分析' })).toHaveCount(0);
      if (touch) {
        expect((await submit.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await submit.tap();
      } else await submit.press('Enter');
      const first = page.getByRole('region', { name: '第 1 轮房源分析' });
      await expect(first).toBeFocused();
      await expect(first.getByRole('heading')).toContainText('松庭里得分最高，81.6 分');
      await expect(first).toContainText('领先滨河公馆 2.3 分，优势主要来自价格');
      await expect(first.getByRole('listitem')).toContainText('总价高 65 万，面积大 10 ㎡，通勤少 11 分钟，环境评分低 6 分');
      await first.getByText('查看提交数据').click();
      const snapshot = await first.innerText();
      await fits(page);
      await first.getByRole('link', { name: /返回房源调整/ }).click();
      await expect(page.getByRole('article', { name: 'Agent 回复' })).toBeFocused();
      await expect(page.locator('tbody tr')).toHaveCount(2);
      await button(page, '筛选与权重').click();
      await range(page, '价格权重').press('Home');
      await range(page, '环境权重').press('Home');
      await range(page, '最小面积').press('ArrowRight');
      await submit.click();
      const second = page.getByRole('region', { name: '第 2 轮房源分析' });
      await expect(second).toBeFocused();
      await expect(second.getByRole('heading')).toContainText('滨河公馆得分最高，79.0 分');
      await expect(second).toContainText('领先松庭里 11.0 分，优势主要来自交通');
      await second.getByText('查看提交数据').click();
      expect(JSON.parse(await second.locator('pre').innerText())).toEqual({
        homeIds: ['river', 'pine'], filters: { budget: 600, area: 61, commute: 60 },
        weights: { price: 0, transit: 35, environment: 0 },
      });
      await fits(page);
      await button(page, '重置').click();
      expect(await first.innerText()).toBe(snapshot);
      await expect(submit).toBeDisabled();
    });
  });
}

test('键盘勾选后图文和排名同步高亮，选择不推移相邻卡片', async ({ page }) => {
  await page.goto('/house-comparison');
  const checkbox = page.getByRole('checkbox', { name: '对比 松庭里' });
  const item = page.getByRole('listitem').filter({ has: checkbox });
  const border = () => item.evaluate(el => getComputedStyle(el).borderColor);
  const initial = await border();
  const next = button(page, '预览 青禾里');
  const before = await next.boundingBox();
  await checkbox.press('Space');
  await expect(checkbox).toBeChecked();
  expect(await border()).not.toBe(initial);
  expect(await next.boundingBox()).toEqual(before);
  await button(page, '排名').click();
  await expect(checkbox).toBeChecked();
  const selected = await border();
  await checkbox.press('Space');
  expect(await border()).not.toBe(selected);
  await button(page, '筛选与权重').click();
  await page.getByText('综合分如何计算？').press('Enter');
  await expect(page.getByText(/价格分为全部房源最低价/)).toBeVisible();
});

test('真实过滤组合、权重、零权重和重置', async ({ page }) => {
  await page.goto('/house-comparison');
  await button(page, '筛选与权重').click();
  const app = page.getByRole('article');
  await range(page, '预算上限').press('Home');
  await range(page, '最小面积').press('End');
  await range(page, '最长通勤').press('Home');
  await expect(app).toContainText('没有符合条件的房源');
  await button(page, '清除筛选').click();
  await expect(app.getByRole('checkbox', { name: /^对比 / })).toHaveCount(5);
  await range(page, '交通权重').press('Home');
  await range(page, '价格权重').press('Home');
  await button(app, '表格').click();
  await expect(page.locator('tbody tr').first()).toContainText('湖畔云栖');
  await range(page, '环境权重').press('Home');
  await expect(app).toContainText('等权');
  await expect(page.locator('tbody')).not.toContainText('NaN');
  await button(page, '重置').click();
  await button(page, '筛选与权重').click();
  await expect(range(page, '价格权重')).toHaveValue('40');
  await expect(range(page, '交通权重')).toHaveValue('35');
  await expect(range(page, '环境权重')).toHaveValue('25');
});

test('断网打开聊天示例，改变消息宽度保留已选项', async ({ page, context }) => {
  const network: string[] = [];
  page.on('request', req => { if (/^http/.test(req.url())) network.push(req.url()); });
  await context.setOffline(true);
  await page.goto(pathToFileURL(resolve('examples/html/index.html')).href);
  await page.getByRole('link', { name: '在聊天中比较五套房源' }).click();
  const checked = page.getByRole('checkbox', { name: '对比 松庭里' });
  await checked.check();
  for (const size of ['手机', '平板', '自适应']) {
    await button(page, size).click();
    await expect(checked).toBeChecked();
    expect(await page.locator('.chat-embed').evaluate(el => el.scrollWidth <= el.clientWidth)).toBeTruthy();
  }
  await expect.poll(() => page.locator('img').first().evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole('checkbox', { name: '对比 青禾里' }).check();
  await button(page, '让 Agent 进一步分析').click();
  await expect(page.getByRole('article', { name: '模拟 Agent 分析' })).toContainText('松庭里得分最高');
  await page.getByRole('link', { name: /数值分析/ }).click();
  await expect(page.getByRole('heading', { name: '上半年看房量' })).toBeVisible();
  expect(network).toEqual([]);
});

// 单独消费打包后的应用，刻意不导入示例页样式，验证聊天宿主任意宽度与多个实例。
test('同页两个消息互不干扰，支持空集合和替换记录', async ({ page }) => {
  const { consumer } = JSON.parse(readFileSync('.artifacts/consumer-result.json', 'utf8'));
  const built = await build({
    absWorkingDir: consumer, bundle: true, write: false, outdir: 'test-embed', jsx: 'automatic',
    loader: { '.webp': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"' },
    stdin: { loader: 'tsx', resolveDir: consumer, contents: `
      import { createRoot } from 'react-dom/client';
      import { HouseComparison } from './shared/HouseComparison.js';
      import { homes } from './shared/homes.js';
      const root = createRoot(document.querySelector('main'));
      function render(rows) {
        root.render(<><div id="first"><HouseComparison homes={rows}/></div>
          <div id="second"><HouseComparison homes={homes}/></div></>);
      }
      render(homes);
      document.querySelector('#clear').onclick = () => render([]);
      document.querySelector('#replace').onclick = () => render([{ ...homes[2], name: "新房源", price: 820 }]);
    ` },
  });
  await page.setContent('<button id="clear">移除</button><button id="replace">换一批</button><main style="width:295px"></main>');
  await page.addStyleTag({ content: built.outputFiles.find(file => file.path.endsWith('.css'))!.text });
  await page.addScriptTag({ content: built.outputFiles.find(file => file.path.endsWith('.js'))!.text });
  const first = page.locator('#first'), second = page.locator('#second');
  await first.getByRole('checkbox', { name: '对比 松庭里' }).check();
  await expect(second.getByRole('checkbox', { checked: true })).toHaveCount(0);
  for (const name of ['表格', '排名', '地图', '图文']) {
    await button(first, name).click();
    expect(await first.evaluate(el => el.scrollWidth <= el.clientWidth)).toBeTruthy();
    await expect(second.getByRole('checkbox', { name: '对比 松庭里' })).toBeVisible();
  }
  // 只调整面积，新的最高价变动仍应更新预算的默认上限。
  await button(first, '筛选与权重').click();
  await range(first, '最小面积').press('ArrowRight');
  await expect(range(first, '最小面积')).toHaveValue('61');
  await page.locator('#clear').click();
  await expect(first).toContainText('暂无房源');
  await page.locator('#replace').click();
  await expect(first).toContainText('新房源');
  await expect(range(first, '预算上限')).toHaveValue('820');
  await expect(first.getByRole('checkbox', { checked: true })).toHaveCount(0);
  await expect(second).toContainText('松庭里');
});

test('筛选暂时隐藏勾选项，清除条件后仍可对比', async ({ page }) => {
  await page.goto('/house-comparison');
  await page.getByRole('checkbox', { name: '对比 松庭里' }).check();
  await page.getByRole('checkbox', { name: '对比 湖畔云栖' }).check();
  await button(page, '对比已选').click();
  await button(page, '筛选与权重').click();
  const budget = range(page, '预算上限');
  await budget.evaluate(el => {
    const input = el as HTMLInputElement;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, '450');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(page.getByText(/另有 1 套已选房源/)).toBeVisible();
  await expect(button(page, '对比已选')).toBeDisabled();
  await budget.press('End');
  await expect(button(page, '对比已选')).toBeEnabled();
  await button(page, '对比已选').click();
  await expect(page.locator('tbody tr')).toHaveCount(2);
  await expect(page.locator('tbody')).toContainText('湖畔云栖');
});

test('手机触控、横向表格与紧凑排名', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage();
    await page.goto('/house-comparison');
    await button(page, '筛选与权重').tap();
    for (const target of [button(page, '筛选与权重'), button(page, '地图'), range(page, '价格权重')]) {
      expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    await button(page, '排名').tap();
    const label = page.getByRole('list', { name: '综合排名' }).getByText('对比', { exact: true }).first();
    expect((await label.boundingBox())!.height).toBeLessThan(32);
    await button(page, '表格').tap();
    const scroller = page.getByRole('region', { name: '横向滚动查看各项指标' });
    expect(await scroller.evaluate(el => {
      el.scrollLeft = el.scrollWidth;
      return el.scrollLeft > 0;
    })).toBeTruthy();
    await fits(page);
  } finally { await context.close(); }
});
