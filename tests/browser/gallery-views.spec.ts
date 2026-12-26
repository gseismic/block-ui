import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { formDevices } from './form-example-devices';

for (const { name, width, height, touch } of formDevices) {
  test.describe(name, () => {
    test.use({ viewport: { width, height }, isMobile: touch, hasTouch: touch });
    test('收藏随记录切换，三种图文布局和预览均可用', async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto('/gallery-views');
      const gallery = page.getByRole('region', { name: '房源集合' });
      const rows = gallery.getByRole('listitem');
      await expect(rows).toHaveCount(5);
      const first = rows.first().locator('img');
      const next = rows.nth(1).locator('img');
      const titles = await rows.locator('strong').allTextContents();
      const alt = await rows.locator('img').evaluateAll(items => items.map(el => el.alt));
      const descriptions = await rows.locator('p').allTextContents();
      const click = async (label: string) => {
        const button = page.getByRole('button', { name: label, exact: true });
        if (touch) await button.tap(); else await button.press('Space');
      };
      await expect.poll(async () => (await first.boundingBox())!.height - (await next.boundingBox())!.height).toBeCloseTo(0, 0);
      await click('收藏 松庭里');
      for (const label of ['瀑布流', '图文列表', '相册']) {
        await click(label);
        await expect(rows.locator('strong')).toHaveText(titles);
        await expect(rows.locator('p')).toHaveText(descriptions);
        expect(await rows.locator('img').evaluateAll(items => items.map(el => el.alt))).toEqual(alt);
        await expect(page.getByRole('button', { name: '收藏 松庭里' })).toHaveAttribute('aria-pressed', 'true');
        if (label === '瀑布流') {
          await expect.poll(async () => (await next.boundingBox())!.height - (await first.boundingBox())!.height).toBeGreaterThan(15);
          expect((await rows.nth(1).boundingBox())!.x !== (await rows.first().boundingBox())!.x ||
            (await rows.last().boundingBox())!.x > (await rows.first().boundingBox())!.x).toBeTruthy();
        }
        if (label === '图文列表') expect((await rows.first().locator('strong').boundingBox())!.x).toBeGreaterThan((await first.boundingBox())!.x);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
      }
      await click('预览 松庭里');
      const dialog = page.getByRole('dialog', { name: '松庭里' });
      await expect(dialog).toBeVisible();
      await expect.poll(() => dialog.locator('img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
      await page.keyboard.press('Escape');
      await expect(dialog).not.toBeVisible();
      if (!touch) await expect(page.getByRole('button', { name: '预览 松庭里' })).toBeFocused();
      await page.getByLabel(/只看收藏/).check();
      await expect(rows).toHaveCount(1);
      await click('收藏 松庭里');
      await expect(gallery).toContainText('还没有收藏');
      await page.getByLabel(/只看收藏/).uncheck();
      await expect(rows).toHaveCount(5);
      expect(errors).toEqual([]);
    });
  });
}

test('断网打开目录、瀑布流与全部图片', async ({ page, context }) => {
  const network: string[] = [];
  page.on('request', req => { if (/^http/.test(req.url())) network.push(req.url()); });
  await context.setOffline(true);
  await page.goto(pathToFileURL(resolve('examples/html/index.html')).href);
  await page.getByRole('link', { name: '房源相册、瀑布流与图文列表' }).click();
  await page.getByRole('button', { name: '瀑布流' }).click();
  await expect.poll(() => page.locator('img').evaluateAll(imgs => imgs.filter(i => i.naturalWidth > 0).length)).toBe(5);
  expect(network).toEqual([]);
});

test('图片加载异常仍显示替代文字和收藏操作', async ({ page }) => {
  await page.goto('/gallery-views');
  const item = page.getByRole('listitem').first();
  const img = item.locator('img');
  const alt = await img.getAttribute('alt');
  await img.evaluate(el => { el.src = 'data:image/webp;base64,AA=='; });
  await expect(item.getByText(alt!, { exact: true })).toBeVisible();
  await item.getByRole('button', { name: '收藏 松庭里' }).click();
  await expect(item.getByText('★ 已收藏')).toBeVisible();
});
