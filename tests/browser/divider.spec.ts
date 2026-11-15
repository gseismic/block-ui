import { test, expect } from '@playwright/test';

test.describe('Divider 真实消费', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/fixture');
    await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  });

  test('原生hr、带字命名/ref/事件、装饰和Tab顺序', async ({ page }) => {
    const basic = page.getByTestId('divider-default');
    expect(await basic.evaluate(element => element.tagName)).toBe('HR');
    await expect(basic).toHaveRole('separator');
    await expect(basic).toHaveCSS('border-top-width', '1px');
    await page.getByRole('button', { name: '分隔前操作', exact: true }).focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: '分隔后操作', exact: true })).toBeFocused();
    const labelled = page.getByRole('separator', { name: '报告分段', exact: true });
    await expect(labelled).toHaveClass(/consumer-divider/);
    await expect(labelled).toHaveAttribute('aria-orientation', 'horizontal');
    await expect(labelled).not.toHaveAttribute('tabindex');
    await labelled.click(); await expect(page.getByTestId('divider-event')).toHaveText('DIV');
    await page.getByRole('button', { name: '读取分隔根' }).click();
    await expect(page.getByTestId('divider-event')).toHaveText('DIV');
    await expect(page.getByRole('separator', { name: '显式分隔名', exact: true })).toBeVisible();
    await expect(page.getByRole('separator', { name: '外部分隔名', exact: true })).toBeVisible();
    const hidden = page.getByTestId('divider-decorative');
    await expect(hidden).toHaveAttribute('aria-hidden', 'true');
    expect(await hidden.ariaSnapshot()).toBe('');
  });

  test('空label省略且保留0，inset边界、竖线拉伸与逻辑位置', async ({ page }) => {
    const zero = page.getByTestId('divider-zero');
    await expect(zero).toHaveAccessibleName('0'); await expect(zero).toHaveText('0');
    for (const empty of await page.locator('[data-testid^="divider-empty-"]').all()) {
      expect(await empty.evaluate(element => element.tagName)).toBe('HR');
      await expect(empty).not.toHaveAttribute('aria-labelledby');
    }
    for (const invalid of await page.locator('[data-testid^="divider-invalid-inset-"]').all()) {
      await expect(invalid).toHaveCSS('margin-left', '0px');
    }
    const inset = page.getByTestId('divider-inset');
    await expect(inset).toHaveCSS('margin-inline-start', '16px');
    expect((await inset.boundingBox())!.width).toBeCloseTo(208, 1);
    const vertical = page.getByTestId('divider-vertical');
    await expect(vertical).toHaveAttribute('aria-orientation', 'vertical');
    expect((await vertical.boundingBox())!.height).toBeCloseTo(44, 1);
    expect((await vertical.boundingBox())!.width).toBeCloseTo(1, 1);
    const labelled = page.getByTestId('divider-vertical-label');
    await expect(labelled).toHaveCSS('flex-direction', 'column');
    expect(await labelled.evaluate(element => parseFloat(getComputedStyle(element, '::before').height))).toBeGreaterThan(10);
    for (const position of ['start', 'center', 'end']) {
      const root = page.getByTestId(`divider-rtl-${position}`);
      const parent = (await root.boundingBox())!, label = (await root.locator('span').boundingBox())!;
      const offset = label.x + label.width / 2 - parent.x - parent.width / 2;
      if (position === 'start') expect(offset).toBeGreaterThan(40);
      else if (position === 'end') expect(offset).toBeLessThan(-40);
      else expect(Math.abs(offset)).toBeLessThan(1);
    }
  });

  test('长label保留完整内容，文字可换行且线不撑破窄区', async ({ page }) => {
    const root = page.getByTestId('divider-long');
    await expect(root).toHaveAccessibleName('unbroken-report-identifier'.repeat(10));
    expect(await root.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    expect((await root.boundingBox())!.height).toBeGreaterThan(24);
    await expect(root.locator('span')).toHaveCSS('white-space', 'normal');
  });

  test('主题、文字对比、局部颜色/线宽与实例隔离', async ({ page }) => {
    const custom = page.getByTestId('divider-custom');
    await expect(custom).toHaveCSS('color', 'rgb(109, 40, 217)');
    await expect(custom).toHaveCSS('margin-left', '4px');
    const line = await custom.evaluate(element => {
      const style = getComputedStyle(element, '::before'); return { color: style.borderTopColor, width: style.borderTopWidth };
    });
    expect(line).toEqual({ color: 'rgb(109, 40, 217)', width: '3px' });
    const reset = page.getByTestId('divider-reset');
    expect(await reset.evaluate(element => getComputedStyle(element, '::before').borderTopWidth)).toBe('1px');
    expect(await reset.evaluate(element => getComputedStyle(element, '::before').borderTopColor)).toBe('rgb(148, 163, 184)');
    await expect(reset).toHaveCSS('color', 'rgb(71, 85, 105)');
    await expect(page.getByTestId('divider-dark')).toHaveCSS('color', 'rgb(203, 213, 225)');
    await expect(page.getByTestId('divider-tone')).toHaveCSS('color', 'rgb(248, 250, 252)');
  });
});

for (const width of [1280, 390]) {
  test(`Divider 四组代码/UI与报告、方向、主题 ${width}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 900 }); await page.goto('/divider');
    const comparisons = page.locator('.example-comparison'); await expect(comparisons).toHaveCount(4);
    for (const comparison of await comparisons.all()) {
      const source = comparison.locator('.example-source'), preview = comparison.locator('.example-preview');
      await expect(source).toContainText('<Divider'); await expect(preview).toBeVisible();
      expect((await source.textContent())!.split('\n').length).toBeGreaterThan(1);
      const a = (await source.boundingBox())!, b = (await preview.boundingBox())!;
      if (width > 760) { expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1); }
      else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
    }
    await page.getByRole('button', { name: '阅读下一段', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('已阅读下一段');
    await expect(page.getByRole('separator', { name: '本期重点', exact: true })).toBeVisible();
    const vertical = page.getByTestId('divider-example-vertical');
    expect((await vertical.boundingBox())!.height).toBeCloseTo(32, 1);
    await page.getByRole('button', { name: '预览报告', exact: true }).focus(); await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: '导出报告', exact: true })).toBeFocused();
    await page.keyboard.press('Enter'); await expect(page.getByRole('status')).toHaveText('已导出报告');
    await expect(page.getByRole('separator', { name: '深色强调', exact: true })).toHaveCSS('color', 'rgb(248, 250, 252)');
    await expect(page.getByTestId('divider-example-custom')).toHaveCSS('color', 'rgb(109, 40, 217)');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}
