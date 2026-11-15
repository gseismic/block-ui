import { test, expect } from '@playwright/test';

test.describe('Text 真实消费', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/fixture');
    await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  });

  test('span/p 语义、原生 ref/属性、富文本与空值', async ({ page }) => {
    const text = page.getByTestId('text-native');
    expect(await text.evaluate(el => el.tagName)).toBe('SPAN');
    await expect(text).toHaveAttribute('title', '原生文字说明');
    await expect(text).toHaveClass(/consumer-text/);
    await expect(text.locator('strong')).toHaveText('重点');
    await expect(text.getByRole('link')).toHaveAccessibleName('查看明细');
    await page.getByRole('button', { name: '读取文字 ref' }).click();
    await expect(page.getByTestId('text-result')).toHaveText('SPAN');
    await page.getByRole('button', { name: '切换文字语义' }).click();
    expect(await text.evaluate(el => el.tagName)).toBe('P');
    await page.getByRole('button', { name: '读取文字 ref' }).click();
    await expect(page.getByTestId('text-result')).toHaveText('P');
    await text.getByRole('link').press('Enter');
    await expect(page).toHaveURL(/#text-destination$/);
    await expect(page.getByTestId('text-zero')).toHaveText('0');
    await expect(page.getByTestId('text-empty')).toBeEmpty();
    await expect(page.getByTestId('text-null')).toBeEmpty();
  });

  test('字号/字重、颜色主题、style 与实例变量隔离', async ({ page }) => {
    await expect(page.getByTestId('text-native')).toHaveCSS('font-size', '16px');
    await expect(page.getByTestId('text-native')).toHaveCSS('font-weight', '400');
    await expect(page.getByTestId('text-caption')).toHaveCSS('font-size', '12px');
    await expect(page.getByTestId('text-caption')).toHaveCSS('color', 'rgb(71, 85, 105)');
    await expect(page.getByTestId('text-lead')).toHaveCSS('font-size', '20px');
    await expect(page.getByTestId('text-lead')).toHaveCSS('font-weight', '600');
    await expect(page.getByTestId('text-bold')).toHaveCSS('font-weight', '700');
    await expect(page.getByTestId('text-bold')).toHaveCSS('color', 'rgb(185, 28, 28)');
    await expect(page.getByTestId('text-medium')).toHaveCSS('font-weight', '500');
    await expect(page.getByTestId('text-custom')).toHaveCSS('color', 'rgb(109, 40, 217)');
    await expect(page.getByTestId('text-direct')).toHaveCSS('color', 'rgb(21, 128, 61)');
    await expect(page.getByTestId('text-direct')).toHaveCSS('font-size', '21px');
    await expect(page.getByTestId('text-reset')).toHaveCSS('color', 'rgb(15, 23, 42)');
    await expect(page.getByTestId('text-dark')).toHaveCSS('color', 'rgb(248, 250, 252)');
    await expect(page.getByTestId('text-dark-muted')).toHaveCSS('color', 'rgb(203, 213, 225)');
    await expect(page.getByTestId('text-dark-danger')).toHaveCSS('color', 'rgb(252, 165, 165)');
    for (const id of ['text-compact', 'text-compact-dark', 'text-compact-light']) {
      await expect(page.getByTestId(id)).toHaveCSS('font-size', '14px');
    }
    await expect(page.getByTestId('text-comfortable')).toHaveCSS('font-size', '16px');
    await expect(page.getByTestId('text-region-body')).toHaveCSS('font-size', '19px');
    await expect(page.getByTestId('text-region-body')).toHaveCSS('line-height', '30.4px');
    await expect(page.getByTestId('text-region-caption')).toHaveCSS('font-size', '13px');
    await expect(page.getByTestId('text-region-lead')).toHaveCSS('font-size', '22px');
    await expect(page.getByTestId('text-plain')).toHaveCSS('color', 'rgb(10, 20, 30)');
    await expect(page.getByTestId('text-plain')).not.toHaveClass(/bu-text/);
    await expect(page.getByTestId('text-plain')).not.toHaveCSS('margin-top', '0px');
  });

  test('长词换行、局部不换行滚动及标准 pre-wrap 保留换行', async ({ page }) => {
    const wrapped = page.getByTestId('text-wrapped');
    expect(await wrapped.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect((await wrapped.boundingBox())!.height).toBeGreaterThan(24);
    await expect(page.getByTestId('text-nowrap')).toHaveCSS('white-space', 'nowrap');
    expect(await page.getByTestId('text-nowrap-container').evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
    const pre = page.getByTestId('text-pre');
    await expect(pre).toHaveCSS('white-space', 'pre-wrap');
    expect(await pre.textContent()).toBe('第一行\n第二行');
    expect((await pre.boundingBox())!.height).toBe(48);
  });

  test('显式截行保留完整内容、展开移除限制、异常值和选择', async ({ page }) => {
    const full = '本期报告保留完整原始内容，用户可以展开阅读并选择文字。'.repeat(8);
    const clamp = page.getByTestId('text-clamp');
    expect((await clamp.boundingBox())!.height).toBe(48);
    await expect(clamp).toHaveText(full);
    expect(await clamp.evaluate(el => getComputedStyle(el).userSelect)).not.toBe('none');
    const selected = await clamp.evaluate(el => {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(el); selection?.removeAllRanges(); selection?.addRange(range);
      const value = selection?.toString(); selection?.removeAllRanges(); return value;
    });
    expect(selected).toBe(full);
    await page.getByRole('button', { name: '切换摘要展开' }).click();
    expect((await clamp.boundingBox())!.height).toBeGreaterThan(48);
    await expect(clamp).toHaveCSS('-webkit-line-clamp', 'none');
    await page.getByRole('button', { name: '切换摘要展开' }).click();
    expect((await clamp.boundingBox())!.height).toBe(48);
    const one = page.getByTestId('text-clamp-one');
    expect((await one.boundingBox())!.height).toBe(24);
    await expect(one).toHaveCSS('white-space', 'normal');
    for (let index = 0; index < 5; index++) {
      const invalid = page.getByTestId(`text-invalid-clamp-${index}`);
      await expect(invalid).toHaveCSS('-webkit-line-clamp', 'none');
      expect((await invalid.boundingBox())!.height).toBeGreaterThan(48);
    }
  });
});

for (const width of [1280, 390]) {
  test(`Text 五组代码/UI、导航、换行和展开 ${width}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/text');
    const comparisons = page.locator('.example-comparison');
    await expect(comparisons).toHaveCount(5);
    for (const comparison of await comparisons.all()) {
      const code = comparison.locator('.example-source'), preview = comparison.locator('.example-preview');
      await expect(code).toContainText('<Text');
      await expect(preview).toBeVisible();
      const a = (await code.boundingBox())!, b = (await preview.boundingBox())!;
      if (width > 760) {
        expect(a.x + a.width).toBeLessThanOrEqual(b.x);
        expect(Math.abs(a.y - b.y)).toBeLessThan(1);
      } else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
    }
    await page.getByRole('link', { name: '阅读本期摘要' }).press('Enter');
    await expect(page).toHaveURL(/\/text#text-example-summary$/);
    await expect(page.getByText('季度经营摘要', { exact: true })).toHaveCSS('font-size', '20px');
    await expect(page.getByText('季度经营摘要', { exact: true })).toHaveCSS('font-weight', '600');
    await expect(page.getByText('更新时间：2026-11-16', { exact: true })).toHaveCSS('font-size', '12px');
    const wrapped = page.getByTestId('text-example-wrapped');
    expect(await wrapped.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(await page.locator('.example-nowrap').evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
    const clamp = page.getByTestId('text-example-clamp');
    const original = await clamp.textContent();
    expect((await clamp.boundingBox())!.height).toBe(48);
    await page.getByRole('button', { name: '展开摘要' }).click();
    const collapse = page.getByRole('button', { name: '收起摘要' });
    await expect(collapse).toHaveAttribute('aria-expanded', 'true');
    expect((await clamp.boundingBox())!.height).toBeGreaterThan(48);
    expect(await clamp.textContent()).toBe(original);
    await collapse.click();
    expect((await clamp.boundingBox())!.height).toBe(48);
    await expect(page.getByText('深色区域正文', { exact: true })).toHaveCSS('color', 'rgb(248, 250, 252)');
    await expect(page.locator('.example-theme')).toHaveCSS('background-color', 'rgb(30, 41, 59)');
    await expect(page.getByText('品牌说明文字', { exact: true })).toHaveCSS('color', 'rgb(109, 40, 217)');
    await expect(page.getByText('紧凑区域正文', { exact: true })).toHaveCSS('font-size', '14px');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}
