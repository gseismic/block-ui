import { test, expect } from '@playwright/test';

test.describe('Stack 真实消费', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/fixture');
    await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  });

  test('默认布局、原生语义/ref/事件、列表和导航', async ({ page }) => {
    const basic = page.getByTestId('stack-default');
    await expect(basic).toHaveCSS('display', 'flex');
    await expect(basic).toHaveCSS('flex-direction', 'column');
    await expect(basic).toHaveCSS('gap', '16px');
    await expect(basic).toHaveCSS('align-items', 'stretch');
    await expect(basic).toHaveCSS('justify-content', 'flex-start');
    await expect(basic).toHaveCSS('flex-wrap', 'nowrap');
    const section = page.getByRole('region', { name: '原生布局', exact: true });
    expect(await section.evaluate(el => el.tagName)).toBe('SECTION');
    await expect(section).toHaveClass(/consumer-stack/);
    await page.getByRole('button', { name: '聚焦原生布局' }).click();
    await expect(section).toBeFocused();
    await section.getByRole('button').press('Enter');
    await expect(page.getByTestId('stack-event')).toHaveText('SECTION');
    const list = page.getByRole('list', { name: '布局列表' });
    await expect(list.getByRole('listitem')).toHaveCount(2);
    expect(await list.evaluate(el => parseFloat(getComputedStyle(el).paddingInlineStart))).toBeGreaterThan(0);
    await page.getByRole('navigation', { name: '布局导航' }).getByRole('link').press('Enter');
    await expect(page).toHaveURL(/#stack-end$/);
    const rtl = page.getByTestId('stack-rtl');
    const first = (await rtl.locator('span').nth(0).boundingBox())!, second = (await rtl.locator('span').nth(1).boundingBox())!;
    expect(first.x).toBeGreaterThan(second.x);
  });

  test('逐断点继承，保留0/false、输入、焦点和Tab顺序', async ({ page }) => {
    const stack = page.getByTestId('stack-responsive');
    const input = page.getByRole('textbox', { name: '布局草稿' });
    await input.fill('缩放后保留的草稿');
    for (const width of [390, 639, 640, 767, 768, 1023, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(stack).toHaveCSS('flex-direction', width >= 768 ? 'row' : 'column');
      await expect(stack).toHaveCSS('gap', width >= 1024 ? '24px' : width >= 640 ? '8px' : '0px');
      await expect(stack).toHaveCSS('align-items', width >= 1024 ? 'flex-end' : width >= 768 ? 'center' : 'flex-start');
      await expect(stack).toHaveCSS('justify-content', width >= 1024 ? 'flex-end' : width >= 768 ? 'space-between' : 'flex-start');
      await expect(stack).toHaveCSS('flex-wrap', width >= 1024 || width < 640 ? 'nowrap' : 'wrap');
      await expect(input).toHaveValue('缩放后保留的草稿');
      await expect(input).toBeFocused();
    }
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: '布局后续操作' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(input).toBeFocused();
  });

  test('嵌套隔离、style优先级、空响应式与非法gap回退', async ({ page }) => {
    const nested = page.getByTestId('stack-nested');
    await expect(nested).toHaveCSS('flex-direction', 'column');
    await expect(nested).toHaveCSS('gap', '16px');
    await expect(nested).toHaveCSS('align-items', 'stretch');
    await expect(nested).toHaveCSS('justify-content', 'flex-start');
    await expect(nested).toHaveCSS('flex-wrap', 'nowrap');
    const invalid = page.getByTestId('stack-invalid-enum');
    await expect(invalid).toHaveCSS('flex-direction', 'column');
    await expect(invalid).toHaveCSS('align-items', 'stretch');
    await expect(invalid).toHaveCSS('justify-content', 'flex-start');
    await expect(invalid).toHaveCSS('flex-wrap', 'nowrap');
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(page.getByTestId('stack-style')).toHaveCSS('gap', '3px');
      await expect(page.getByTestId('stack-style')).toHaveCSS('flex-direction', 'row');
      for (const id of ['stack-empty-responsive', 'stack-invalid-gap', 'stack-infinite-gap']) {
        await expect(page.getByTestId(id)).toHaveCSS('gap', '16px');
      }
      await expect(page.getByTestId('stack-empty-responsive')).toHaveCSS('flex-direction', 'column');
      await expect(page.getByTestId('stack-zero-gap')).toHaveCSS('gap', '0px');
      await expect(page.getByTestId('stack-zero-gap')).toHaveCSS('flex-wrap', 'nowrap');
    }
  });

  test('长词可收缩，原生控件固有最小宽度保留', async ({ page }) => {
    const row = page.getByTestId('stack-native-controls');
    const button = (await page.getByTestId('stack-preserved-button').boundingBox())!;
    const baseline = (await page.getByTestId('stack-button-baseline').boundingBox())!;
    expect(button.width).toBeGreaterThanOrEqual(baseline.width);
    expect(await row.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    const long = page.getByTestId('stack-long');
    expect(await long.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect((await long.boundingBox())!.height).toBeGreaterThan(24);
  });

  test('触屏子按钮仍至少44px并按原顺序换行', async ({ browser, page }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    try {
      const mobile = await context.newPage();
      await mobile.goto(new URL('/fixture', page.url()).href);
      await expect(mobile.locator('main')).toHaveAttribute('data-ready', 'true');
      const stack = mobile.getByTestId('stack-coarse');
      const buttons = await stack.getByRole('button').all();
      expect(buttons).toHaveLength(3);
      const boxes = [];
      for (const button of buttons) {
        const box = (await button.boundingBox())!; boxes.push(box);
        expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44);
      }
      expect(boxes[2]!.y).toBeGreaterThan(boxes[0]!.y);
      expect(await stack.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    } finally { await context.close(); }
  });
});

for (const width of [1280, 390]) {
  test(`Stack 五组代码/UI、筛选、换行、语义和嵌套 ${width}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/stack');
    const comparisons = page.locator('.example-comparison');
    await expect(comparisons).toHaveCount(5);
    for (const comparison of await comparisons.all()) {
      const source = comparison.locator('.example-source'), preview = comparison.locator('.example-preview');
      await expect(source).toContainText('<Stack'); await expect(preview).toBeVisible();
      const a = (await source.boundingBox())!, b = (await preview.boundingBox())!;
      if (width > 760) {
        expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1);
      } else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
    }
    await page.getByRole('button', { name: '打开报告', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('已打开季度报告');
    const responsive = page.getByTestId('stack-example-responsive');
    await expect(responsive).toHaveCSS('flex-direction', width >= 768 ? 'row' : 'column');
    const input = page.getByRole('textbox', { name: '筛选报告' });
    await input.fill('年度');
    await page.setViewportSize({ width: width === 390 ? 1280 : 390, height: 900 });
    await expect(input).toHaveValue('年度'); await expect(input).toBeFocused();
    await page.setViewportSize({ width, height: 900 });
    await page.getByRole('button', { name: '筛选', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('已筛选：年度');
    const chips = page.getByTestId('stack-example-wrap').locator(':scope > div');
    const first = (await chips.nth(0).boundingBox())!, last = (await chips.nth(2).boundingBox())!;
    if (width === 390) expect(last.y).toBeGreaterThan(first.y); else expect(Math.abs(last.y - first.y)).toBeLessThan(1);
    await page.getByRole('navigation', { name: '报告章节' }).getByRole('link', { name: '报告摘要' }).press('Enter');
    await expect(page).toHaveURL(/#stack-details$/);
    const nested = page.getByTestId('stack-example-nested').locator(':scope > .bu-stack');
    await expect(nested.nth(0)).toHaveCSS('flex-direction', 'column');
    await expect(nested.nth(0)).toHaveCSS('gap', '16px');
    await expect(nested.nth(1)).toHaveCSS('gap', '0px');
    await expect(page.getByTestId('stack-example-style')).toHaveCSS('gap', '4px');
    await expect(page.getByTestId('stack-example-style')).toHaveCSS('flex-direction', 'row');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}
