import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { formDevices } from './form-example-devices';

for (const { name, width, height, touch } of formDevices) {
  test.describe(name, () => {
    test.use({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
    test('四种视图保持月份、原值与占比', async ({ page }) => {
      await page.goto('/numeric-views');
      const choose = async (label: string) => {
        const button = page.getByRole('button', { name: label, exact: true });
        if (touch) await button.tap(); else await button.press('Enter');
        await expect(button).toHaveAttribute('aria-pressed', 'true');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
      };
      await expect(page.locator('.bu-chart__dot')).toHaveCount(6);
      expect(await page.locator('.bu-chart__scroll').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      await page.getByRole('button', { name: /4月.*56/ }).press('Space');
      await choose('表格');
      await expect(page.getByRole('checkbox', { name: '选择 4月' })).toBeChecked();
      await expect(page.locator('tbody tr td:last-child')).toHaveText(['32', '24', '48', '56', '40', '80']);
      await page.getByRole('checkbox', { name: '选择 6月' }).check();
      await choose('柱状图');
      await expect(page.locator('.bu-chart__bar')).toHaveCount(6);
      await expect(page.locator('.bu-chart__column[data-active]')).toHaveText('6月');
      await page.locator('.bu-chart__bar').nth(3).click();
      await choose('饼图');
      await expect(page.locator('.bu-chart__pie path')).toHaveCount(6);
      await expect(page.getByRole('button', { name: /4月.*56.*20.0%/ })).toHaveAttribute('aria-pressed', 'true');
      const pie = (await page.locator('.bu-chart__pie').boundingBox())!;
      const spot = { x: pie.width * .60, y: pie.height * .2 };
      if (touch) await page.locator('.bu-chart__pie').tap({ position: spot });
      else await page.locator('.bu-chart__pie').click({ position: spot });
      await choose('折线图');
      await expect(page.getByRole('status')).toHaveText('1月 · 32 组，占上半年的 11.4%');
    });
  });
}
test('离线看房量示例可以选月份', async ({ page, context }) => {
  await context.setOffline(true);
  await page.goto(pathToFileURL(resolve('examples/html/index.html')).href);
  await page.getByRole('link', { name: '看房量的表格与三种图表' }).click();
  await page.getByRole('button', { name: '饼图' }).click();
  await page.getByRole('button', { name: /5月.*40/ }).click();
  await expect(page.getByRole('status')).toContainText('14.3%');
});
