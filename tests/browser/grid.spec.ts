import { test, expect, type Locator } from '@playwright/test';

async function columns(grid: Locator) {
  return grid.evaluate(element => getComputedStyle(element).gridTemplateColumns.split(/\s+/).length);
}

test.describe('Grid 真实消费', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/fixture');
    await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  });

  test('默认单列、原生属性/ref/事件及零内容', async ({ page }) => {
    const basic = page.getByTestId('grid-default');
    await expect(basic).toHaveCSS('display', 'grid');
    await expect(basic).toHaveCSS('gap', '16px');
    expect(await columns(basic)).toBe(1);
    await expect(basic).toHaveText('默认甲默认乙0');
    const native = page.getByLabel('原生网格', { exact: true });
    expect(await native.evaluate(element => element.tagName)).toBe('DIV');
    await expect(native).toHaveClass(/consumer-grid/);
    await page.getByRole('button', { name: '聚焦原生网格' }).click();
    await expect(native).toBeFocused();
    await native.getByRole('button').press('Enter');
    await expect(page.getByTestId('grid-event')).toHaveText('DIV');
  });

  test('逐断点沿用有效列数/间距，保留草稿、焦点和Tab', async ({ page }) => {
    const grid = page.getByTestId('grid-responsive');
    const input = page.getByRole('textbox', { name: '网格草稿', exact: true });
    await input.fill('缩放后的草稿');
    for (const width of [390, 639, 640, 767, 768, 1023, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await columns(grid)).toBe(width >= 1024 ? 3 : width >= 640 ? 2 : 1);
      await expect(grid).toHaveCSS('gap', width >= 1024 ? '24px' : width >= 640 ? '8px' : '0px');
      await expect(input).toHaveValue('缩放后的草稿');
      await expect(input).toBeFocused();
    }
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: '网格后续操作' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(input).toBeFocused();
  });

  test('auto-fit按容器排列、单项填满、超宽最小项在窄区仍可阅读', async ({ page }) => {
    const auto = page.getByTestId('grid-auto');
    expect(await columns(auto)).toBe(3);
    await auto.evaluate(element => { (element as HTMLElement).style.width = '240px'; });
    expect(await columns(auto)).toBe(1);
    const single = page.getByTestId('grid-auto-single');
    expect((await single.locator('span').boundingBox())!.width).toBeCloseTo(600, 1);
    const narrow = page.getByTestId('grid-auto-narrow');
    expect(await columns(narrow)).toBe(1);
    expect(await narrow.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    expect((await narrow.locator('span').first().boundingBox())!.height).toBeGreaterThan(24);
    const long = page.getByTestId('grid-long');
    expect(await columns(long)).toBe(2);
    expect(await long.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
  });

  test('嵌套隔离、style优先级与非法值回退', async ({ page }) => {
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const nested = page.getByTestId('grid-nested');
      expect(await columns(nested)).toBe(1); await expect(nested).toHaveCSS('gap', '16px');
      const style = page.getByTestId('grid-style');
      expect(await columns(style)).toBe(2); await expect(style).toHaveCSS('gap', '3px');
      const boxes = await style.locator('span').all();
      expect((await boxes[1]!.boundingBox())!.width / (await boxes[0]!.boundingBox())!.width).toBeCloseTo(2, 1);
      for (const prefix of ['grid-invalid-columns', 'grid-invalid-min']) {
        for (const grid of await page.locator(`[data-testid^="${prefix}-"]`).all()) {
          expect(await columns(grid)).toBe(1); await expect(grid).toHaveCSS('gap', '16px');
        }
      }
      expect(await columns(page.getByTestId('grid-empty'))).toBe(1);
      await expect(page.getByTestId('grid-empty')).toHaveCSS('gap', '16px');
    }
  });

  test('宿主切换模式保留原生输入，RTL保留DOM与键盘顺序', async ({ page }) => {
    const input = page.getByRole('textbox', { name: '模式草稿', exact: true });
    await input.fill('模式切换后保留');
    await page.getByRole('checkbox', { name: '自动网格', exact: true }).evaluate(element => (element as HTMLInputElement).click());
    await expect(page.getByTestId('grid-mode')).toHaveAttribute('data-auto-fit', '');
    await expect(input).toHaveValue('模式切换后保留'); await expect(input).toBeFocused();
    await page.getByRole('checkbox', { name: '自动网格', exact: true }).evaluate(element => (element as HTMLInputElement).click());
    await expect(page.getByTestId('grid-mode')).not.toHaveAttribute('data-auto-fit');
    await expect(input).toHaveValue('模式切换后保留'); await expect(input).toBeFocused();
    const buttons = page.getByTestId('grid-rtl').getByRole('button');
    expect((await buttons.nth(0).boundingBox())!.x).toBeGreaterThan((await buttons.nth(1).boundingBox())!.x);
    await buttons.nth(0).focus(); await page.keyboard.press('Tab'); await expect(buttons.nth(1)).toBeFocused();
  });

  test('触屏原生子按钮仍保留44px命中尺寸', async ({ browser, page }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    try {
      const mobile = await context.newPage();
      await mobile.goto(new URL('/fixture', page.url()).href);
      await expect(mobile.locator('main')).toHaveAttribute('data-ready', 'true');
      const grid = mobile.getByTestId('grid-coarse');
      for (const button of await grid.getByRole('button').all()) {
        const box = (await button.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44);
      }
      expect(await grid.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    } finally { await context.close(); }
  });
});

for (const width of [1280, 390]) {
  test(`Grid 四组代码/UI、报告、响应式、收窄和嵌套 ${width}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 900 }); await page.goto('/grid');
    const comparisons = page.locator('.example-comparison'); await expect(comparisons).toHaveCount(4);
    for (const comparison of await comparisons.all()) {
      const source = comparison.locator('.example-source'), preview = comparison.locator('.example-preview');
      await expect(source).toContainText('<Grid'); await expect(preview).toBeVisible();
      const a = (await source.boundingBox())!, b = (await preview.boundingBox())!;
      if (width > 760) { expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1); }
      else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
    }
    await page.getByRole('button', { name: '查看报告', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('已打开网格报告');
    expect(await columns(page.getByTestId('grid-example-responsive'))).toBe(width >= 1024 ? 3 : 1);
    await page.getByRole('checkbox', { name: '收窄目录' }).check();
    const auto = page.getByTestId('grid-example-auto');
    await expect(auto).toHaveCSS('width', '220px'); expect(await columns(auto)).toBe(1);
    expect(await auto.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    const nested = page.getByTestId('grid-example-nested').locator(':scope > .bu-grid');
    expect(await columns(nested.nth(0))).toBe(1); await expect(nested.nth(0)).toHaveCSS('gap', '16px');
    await expect(nested.nth(1)).toHaveCSS('gap', '0px');
    await expect(page.getByTestId('grid-example-style')).toHaveCSS('gap', '4px');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}
