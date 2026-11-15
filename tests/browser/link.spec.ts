import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.describe('Link 原生消费', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/fixture');
    await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  });

  test('真实 anchor、原生 Enter 导航、ref 和取消导航', async ({ page }) => {
    const link = page.getByTestId('link-native');
    await expect(link).toHaveAttribute('href', '#link-destination');
    await expect(link).toHaveAttribute('title', '报告摘要');
    await expect(link).not.toHaveAttribute('rel');
    await page.getByRole('button', { name: '聚焦链接', exact: true }).click();
    await expect(link).toBeFocused();
    await link.press('Enter');
    await expect(page).toHaveURL(/\/fixture#link-destination$/);
    await expect(page.getByTestId('link-feedback')).toHaveText('A:#link-destination');
    await expect(page.locator('#link-destination')).toBeFocused();
    const before = page.url();
    await page.getByTestId('link-cancel').click();
    await expect(page.getByTestId('link-feedback')).toHaveText('已取消:true');
    expect(page.url()).toBe(before);
    await page.getByTestId('link-cancel').press('Enter');
    expect(page.url()).toBe(before);
    await expect(page.getByTestId('link-rich')).toHaveAccessibleName('富内容摘要');
    await expect(page.getByTestId('link-rich')).toHaveAttribute('aria-current', 'location');
    await expect(page.getByTestId('link-rich')).toHaveClass(/consumer-link/);
    await expect(page.getByTestId('link-rich').locator('svg')).toHaveCount(1);
  });

  test('新窗口 token 合并、大小写和实际 opener/referrer 隔离', async ({ page }) => {
    await expect(page.getByTestId('link-blank')).toHaveAttribute('rel', 'nofollow NOOPENER sponsored noreferrer');
    await expect(page.getByTestId('link-blank')).toHaveAccessibleName('目录（新窗口）');
    await expect(page.getByTestId('link-blank-default')).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(page.getByTestId('link-blank-case')).toHaveAttribute('target', '_BLANK');
    await expect(page.getByTestId('link-blank-case')).toHaveAttribute('rel', 'NoReferrer NoOpener');
    await expect(page.getByTestId('link-named')).toHaveAttribute('rel', 'opener nofollow');
    await expect(page.getByTestId('link-named')).toHaveAttribute('target', 'report-preview');
    await expect(page.getByTestId('link-self')).toHaveAttribute('rel', 'nofollow  opener');
    for (const id of ['link-blank', 'link-blank-case']) {
      const popupPromise = page.waitForEvent('popup');
      await page.getByTestId(id).click();
      const popup = await popupPromise;
      await expect(popup).toHaveTitle('block-ui 使用例子');
      expect(await popup.evaluate(() => window.opener === null)).toBe(true);
      expect(await popup.evaluate(() => document.referrer)).toBe('');
      await popup.close();
    }
    await expect(page).toHaveURL(/\/fixture$/);
  });

  test('原生 download 实际下载指定文件与内容', async ({ page }) => {
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('link-download').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('summary.txt');
    expect(await readFile((await download.path())!, 'utf8')).toBe('report-summary');
    expect(await download.failure()).toBeNull();
    await expect(page).toHaveURL(/\/fixture$/);
  });

  test('下划线、键盘焦点、状态颜色、主题与实例隔离', async ({ page }) => {
    const native = page.getByTestId('link-native');
    await expect(native).toHaveCSS('text-decoration-line', 'none');
    await native.hover();
    await expect(native).toHaveCSS('text-decoration-line', 'underline');
    await expect(page.getByTestId('link-always')).toHaveCSS('text-decoration-line', 'underline');
    const none = page.getByTestId('link-none');
    await none.hover();
    await expect(none).toHaveCSS('text-decoration-line', 'none');
    for (const [tone, color] of Object.entries({ neutral: 'rgb(51, 65, 85)', primary: 'rgb(29, 78, 216)', success: 'rgb(21, 128, 61)', warning: 'rgb(146, 64, 14)', danger: 'rgb(185, 28, 28)' })) {
      await expect(page.getByTestId(`link-${tone}`)).toHaveCSS('color', color);
    }
    await expect(page.getByTestId('link-reset')).toHaveCSS('color', 'rgb(29, 78, 216)');
    await page.getByTestId('link-reset').hover();
    await expect(page.getByTestId('link-reset')).toHaveCSS('color', 'rgb(29, 78, 216)');
    await expect(page.getByTestId('link-direct-style')).toHaveCSS('color', 'rgb(190, 18, 60)');
    await expect(page.getByTestId('link-direct-style')).toHaveCSS('font-size', '18px');
    await expect(page.getByTestId('link-dark')).toHaveCSS('color', 'rgb(147, 197, 253)');
    const custom = page.getByTestId('link-custom');
    await expect(custom).toHaveCSS('color', 'rgb(109, 40, 217)');
    await custom.hover();
    await expect(custom).toHaveCSS('color', 'rgb(91, 33, 182)');
    await page.mouse.down();
    await expect(custom).toHaveCSS('color', 'rgb(76, 29, 149)');
    await page.mouse.up();
    await custom.focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(custom).toBeFocused();
    await expect(custom).toHaveCSS('outline-color', 'rgb(124, 58, 237)');
    await expect(custom).toHaveCSS('outline-style', 'solid');
    await expect(custom).toHaveCSS('outline-width', '2px');
    await expect(custom).toHaveCSS('text-decoration-line', 'underline');
    const plain = page.getByTestId('link-plain');
    await expect(plain).not.toHaveClass(/bu-link/);
    await expect(plain).toHaveCSS('text-decoration-line', 'underline');
    await expect(plain).toHaveCSS('text-underline-offset', 'auto');
  });
});

for (const width of [1280, 390]) {
  test(`Link 五组独立示例逐组交互与代码/UI 布局 ${width}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/link');
    const comparisons = page.locator('.example-comparison');
    await expect(comparisons).toHaveCount(5);
    for (const comparison of await comparisons.all()) {
      const code = comparison.locator('.example-source');
      const preview = comparison.locator('.example-preview');
      await expect(code).toContainText('<Link');
      await expect(preview).toBeVisible();
      const sourceBox = (await code.boundingBox())!;
      const previewBox = (await preview.boundingBox())!;
      if (width > 760) {
        expect(sourceBox.x + sourceBox.width).toBeLessThanOrEqual(previewBox.x);
        expect(Math.abs(sourceBox.y - previewBox.y)).toBeLessThan(1);
      } else {
        expect(sourceBox.y + sourceBox.height).toBeLessThanOrEqual(previewBox.y);
      }
    }
    await page.getByRole('link', { name: '阅读季度摘要' }).press('Enter');
    await expect(page).toHaveURL(/\/link#report-summary$/);
    await expect(page.locator('#report-summary')).toBeFocused();
    await page.getByRole('link', { name: '在当前视图查看详情' }).click();
    await expect(page.getByRole('status')).toHaveText('已在当前视图打开报告详情');
    await expect(page).toHaveURL(/#report-summary$/);
    const popupPromise = page.waitForEvent('popup');
    await page.getByRole('link', { name: '打开组件目录（新窗口）' }).click();
    const popup = await popupPromise;
    await expect(popup).toHaveTitle('block-ui 使用例子');
    await popup.close();
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('link', { name: '下载报告摘要' }).click();
    expect((await downloadPromise).suggestedFilename()).toBe('summary.txt');
    await page.getByRole('link', { name: '阅读带图标的摘要' }).click();
    await expect(page).toHaveURL(/#report-summary$/);
    await expect(page.getByRole('link', { name: '常驻下划线' })).toHaveCSS('text-decoration-line', 'underline');
    await page.getByRole('link', { name: '简洁链接' }).hover();
    await expect(page.getByRole('link', { name: '简洁链接' })).toHaveCSS('text-decoration-line', 'none');
    await expect(page.getByRole('link', { name: '深色主题摘要' })).toHaveCSS('color', 'rgb(147, 197, 253)');
    await expect(page.locator('.example-theme')).toHaveCSS('background-color', 'rgb(30, 41, 59)');
    await page.getByRole('link', { name: '品牌摘要' }).hover();
    await expect(page.getByRole('link', { name: '品牌摘要' })).toHaveCSS('color', 'rgb(91, 33, 182)');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}
