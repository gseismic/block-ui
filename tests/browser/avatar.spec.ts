import { test, expect, type Locator } from '@playwright/test';

const frame = (image: Locator) => image.locator('..');

test.describe('Avatar 真实消费', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  });

  test('完整姓名、Unicode字素缩写与装饰模式，SSR和浏览器一致', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.reload(); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
    const normal = frame(page.getByTestId('avatar-default'));
    await expect(normal).toHaveAccessibleName('Ada Lovelace'); await expect(normal).toHaveText('AL');
    for (const [id, expected] of [['chinese', '张小'], ['combining', 'ÉC'], ['emoji', '👩‍💻A'], ['flag', '🇨🇳'], ['uppercase', 'SS']]) {
      await expect(frame(page.getByTestId(`avatar-${id}`))).toHaveText(expected!);
    }
    for (const id of ['avatar-decorative', 'avatar-decorative-photo']) {
      const image = page.getByTestId(id); await expect(image).toHaveAttribute('alt', ''); await expect(image).toHaveAttribute('aria-hidden', 'true');
      expect(await frame(image).ariaSnapshot()).toBe('');
    }
    expect(errors).toEqual([]);
  });

  test('照片失败回退缩写，更换src恢复，ref/原生事件保持img语义', async ({ page }) => {
    const image = page.getByTestId('avatar-changing');
    await expect(frame(image)).toHaveText('GH'); await expect(frame(image)).toHaveAccessibleName('Grace Hopper');
    await expect(frame(image)).toHaveClass(/consumer-avatar/); await expect(image).toHaveAttribute('id', 'avatar-current');
    await page.getByRole('button', { name: '读取头像节点' }).click(); await expect(page.getByTestId('avatar-event')).toHaveText('IMG:Grace Hopper');
    await page.getByRole('button', { name: '恢复成员照片' }).click();
    await expect(image).toHaveJSProperty('naturalWidth', 64); await expect(image).toHaveAccessibleName('Grace Hopper');
    await expect(frame(image)).not.toHaveAttribute('data-error'); await expect(page.getByTestId('avatar-event')).toHaveText('load:IMG');
    await page.getByRole('button', { name: '破坏成员照片' }).click(); await expect(frame(image)).toHaveText('GH');
    await expect(page.getByTestId('avatar-event')).toHaveText('error:IMG');
    await page.getByRole('button', { name: '读取头像节点' }).click(); await expect(page.getByTestId('avatar-event')).toHaveText('IMG:Grace Hopper');
  });

  test('尺寸/非法值、圆方形、最小字阶和组合CSS顺序/主题/隔离', async ({ page }) => {
    for (const [size, font] of [[24, '12px'], [32, '12.8px'], [40, '16px'], [48, '19.2px']] as const) {
      const root = frame(page.getByTestId(`avatar-size-${size}`)); const box = (await root.boundingBox())!;
      expect(box.width).toBeCloseTo(size, 1); expect(box.height).toBeCloseTo(size, 1);
      await expect(root).toHaveCSS('border-radius', '50%');
      await expect(root.locator('.bu-image__fallback')).toHaveCSS('font-size', font);
    }
    for (const image of await page.locator('[data-testid^="avatar-invalid-"]').all()) {
      const box = (await frame(image).boundingBox())!; expect(box.width).toBeCloseTo(32, 1); expect(box.height).toBeCloseTo(32, 1);
    }
    await expect(frame(page.getByTestId('avatar-square'))).toHaveCSS('border-radius', '8px');
    const custom = frame(page.getByTestId('avatar-custom'));
    await expect(custom).toHaveCSS('background-color', 'rgb(109, 40, 217)'); await expect(custom).toHaveCSS('color', 'rgb(255, 255, 255)');
    await expect(custom).toHaveCSS('border-radius', '12px'); await expect(custom.locator('.bu-image__fallback')).toHaveCSS('font-size', '18px');
    const reset = frame(page.getByTestId('avatar-reset'));
    await expect(reset).toHaveCSS('background-color', 'rgb(241, 245, 249)'); await expect(reset).toHaveCSS('color', 'rgb(51, 65, 85)');
    const dark = frame(page.getByTestId('avatar-dark'));
    await expect(dark).toHaveCSS('background-color', 'rgb(51, 65, 85)'); await expect(dark).toHaveCSS('color', 'rgb(226, 232, 240)');
  });

  test('宿主按钮名称与键盘保持，触屏头像24px不影响按钮44px', async ({ page, browser }) => {
    const button = page.getByRole('button', { name: '打开成员', exact: true });
    await expect(button).toHaveAccessibleName('打开成员'); await button.focus(); await page.keyboard.press('Enter');
    await expect(page.getByTestId('avatar-event')).toHaveText('已打开成员');
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    try {
      const mobile = await context.newPage(); await mobile.goto(new URL('/avatar', page.url()).href);
      const button = mobile.getByRole('button', { name: '打开团队', exact: true });
      await expect(button).toBeVisible();
      const box = (await button.boundingBox())!, avatar = (await button.locator('.bu-avatar').boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44);
      expect(avatar.width).toBeCloseTo(24, 1); expect(avatar.height).toBeCloseTo(24, 1);
      await button.tap(); await expect(mobile.getByRole('status')).toHaveText('已打开团队');
    } finally { await context.close(); }
  });
});

for (const width of [1280, 390]) {
  test(`Avatar 四组代码/UI、照片恢复与宿主操作 ${width}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 900 }); await page.goto('/avatar');
    const comparisons = page.locator('.example-comparison'); await expect(comparisons).toHaveCount(4);
    for (const comparison of await comparisons.all()) {
      const source = comparison.locator('.example-source'), preview = comparison.locator('.example-preview');
      await expect(source).toContainText('<Avatar'); await expect(preview).toBeVisible();
      const a = (await source.boundingBox())!, b = (await preview.boundingBox())!;
      if (width > 760) { expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1); }
      else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
    }
    await page.getByRole('button', { name: '查看成员资料', exact: true }).click(); await expect(page.getByRole('status')).toHaveText('已查看 Ada Lovelace');
    const grace = page.getByRole('img', { name: 'Grace Hopper', exact: true }); await grace.scrollIntoViewIfNeeded(); await expect(grace).toHaveText('GH');
    await page.getByRole('button', { name: '恢复头像', exact: true }).click(); await expect(grace).toHaveJSProperty('naturalWidth', 64);
    await expect(page.getByRole('status')).toHaveText('头像已恢复');
    await page.getByRole('button', { name: '模拟头像失败', exact: true }).click(); await expect(grace).toHaveText('GH');
    for (const size of [24, 32, 40, 48]) expect((await frame(page.getByTestId(`avatar-example-${size}`)).boundingBox())!.width).toBeCloseTo(size, 1);
    await page.getByRole('button', { name: '打开团队', exact: true }).press('Enter'); await expect(page.getByRole('status')).toHaveText('已打开团队');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}
