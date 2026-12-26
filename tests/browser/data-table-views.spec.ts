import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { formDevices } from './form-example-devices';

for (const { name, width, height, touch } of formDevices) {
  test(`${name} 的三种视图保留同一份数据和筛选结果`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
    try {
      const page = await context.newPage();
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto('/data-table-views');
      const table = page.getByRole('table', { name: '报告记录' });
      const cards = page.getByRole('figure');
      const view = page.getByRole('group', { name: '报告视图' });
      const gridButton = view.getByRole('button', { name: '卡片' });
      const tableButton = view.getByRole('button', { name: '表格' });
      const search = page.getByRole('searchbox', { name: '搜索报告名称' });

      await expect(table.getByRole('columnheader')).toHaveText(['报告名称', '记录数', '状态', '负责人']);
      const tableRows = table.locator('tbody tr');
      await expect(tableRows).toHaveCount(3);
      const expected = await tableRows.evaluateAll(rows => rows.map(row => Array.from(row.querySelectorAll('td'), cell => cell.textContent)));
      if (touch) {
        for (const control of [search, gridButton, tableButton]) expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await gridButton.tap();
      } else {
        await gridButton.press('Space');
        await expect(gridButton).toBeFocused();
      }
      await expect(gridButton).toHaveAttribute('aria-pressed', 'true');
      await expect(cards).toHaveAccessibleName('报告记录');
      const items = cards.getByRole('listitem');
      await expect(items).toHaveCount(3);
      expect(await items.evaluateAll(rows => rows.map(row => Array.from(row.querySelectorAll('dd'), cell => cell.textContent)))).toEqual(expected);
      await expect(items.nth(1).locator('dd')).toHaveText(['存货周转分析', '0', '待复核', '—']);
      const first = (await items.first().boundingBox())!;
      const second = (await items.nth(1).boundingBox())!;
      if (width < 500) expect(second.y).toBeGreaterThan(first.y);
      else expect(second.y).toBe(first.y);

      const listButton = view.getByRole('button', { name: '列表' });
      if (touch) await listButton.tap();
      else await listButton.press('Enter');
      const list = page.locator('.bu-data-table-list');
      await expect(list).toHaveAccessibleName('报告记录');
      expect(await list.getByRole('listitem').evaluateAll(rows => rows.map(row =>
        Array.from(row.querySelectorAll('dd'), cell => cell.textContent)))).toEqual(expected);
      await search.fill('存货');
      await expect(list.locator('dd')).toHaveText(['存货周转分析', '0', '待复核', '—']);
      await gridButton.click();
      await expect(items).toHaveCount(1);
      if (touch) await tableButton.tap();
      else await tableButton.press('Enter');
      await expect(search).toHaveValue('存货');
      await expect(tableRows).toHaveCount(1);
      await expect(tableRows.first().getByRole('cell')).toHaveText(['存货周转分析', '0', '待复核', '—']);
      await search.fill('不存在的报告');
      await expect(table.getByText('没有符合条件的记录。')).toBeVisible();
      if (touch) await gridButton.tap();
      else await gridButton.press('Enter');
      await expect(cards.getByText('没有符合条件的记录。')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await listButton.click();
      await expect(list.getByText('没有符合条件的记录。')).toBeVisible();
      await search.clear();
      await expect(list.getByRole('listitem')).toHaveCount(3);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test('离线目录可打开示例并用同一份数据切换视图', async ({ page, context }) => {
  const requests: string[] = [];
  page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
  await context.setOffline(true);
  await page.goto(pathToFileURL(resolve('examples/html/index.html')).href);
  await page.getByRole('link', { name: '报告的表格、卡片与列表视图' }).click();
  await expect(page.getByRole('table', { name: '报告记录' })).toBeVisible();
  await page.getByRole('button', { name: '卡片' }).click();
  await expect(page.getByRole('figure').getByRole('listitem')).toHaveCount(3);
  await page.getByRole('button', { name: '列表' }).click();
  await expect(page.locator('.bu-data-table-list dd')).toHaveCount(12);
  await page.getByText('查看数据和接入代码', { exact: true }).click();
  await expect(page.getByLabel('视图接入代码')).toContainText('<DataTableCards {...data} />');
  expect(requests).toEqual([]);
});
