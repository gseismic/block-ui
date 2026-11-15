import { test, expect } from '@playwright/test';

test.describe('Heading 真实消费', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/fixture');
    await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  });

  test('六级原生标题、独立字号、ref、富文本与原生链接', async ({ page }) => {
    for (const level of [1, 2, 3, 4, 5, 6]) {
      const heading = page.getByRole('heading', { name: `语义标题 ${level}`, level });
      expect(await heading.evaluate(el => el.tagName)).toBe(`H${level}`);
      await expect(heading).toHaveCSS('font-size', '20px');
      await expect(heading).toHaveCSS('font-weight', '600');
    }
    const pageSize = page.getByRole('heading', { name: '三级页面字号', level: 3 });
    expect(await pageSize.evaluate(el => el.tagName)).toBe('H3');
    await expect(pageSize).toHaveCSS('font-size', '28px');
    const heading = page.getByTestId('heading-ref');
    await expect(heading).toHaveClass(/consumer-heading/);
    await expect(heading).toHaveAttribute('title', '原生说明');
    await expect(heading.locator('strong')).toHaveText('重点');
    await page.getByRole('button', { name: '聚焦原生标题' }).click();
    await expect(heading).toBeFocused();
    await heading.getByRole('link', { name: '明细链接' }).press('Enter');
    await expect(page).toHaveURL(/#heading-end$/);
    await expect(page.getByTestId('heading-empty')).toBeEmpty();
    await expect(page.getByTestId('heading-zero')).toHaveText('0');
  });

  test('字重、逻辑对齐、RTL、主题与变量/标准样式隔离', async ({ page }) => {
    await expect(page.getByTestId('heading-regular')).toHaveCSS('font-weight', '400');
    await expect(page.getByTestId('heading-medium')).toHaveCSS('font-weight', '500');
    await expect(page.getByTestId('heading-bold')).toHaveCSS('font-weight', '700');
    for (const id of ['heading-regular', 'heading-medium', 'heading-bold']) {
      const positions = await page.getByTestId(id).evaluate(el => {
        const range = document.createRange(); range.selectNodeContents(el);
        const text = range.getBoundingClientRect(), box = el.getBoundingClientRect();
        return { textLeft: text.left, textRight: text.right, left: box.left, right: box.right };
      });
      if (id === 'heading-regular') expect(Math.abs((positions.textLeft + positions.textRight) - (positions.left + positions.right))).toBeLessThan(2);
      else expect(Math.abs(positions.textRight - positions.right)).toBeLessThan(1);
    }
    await expect(page.getByTestId('heading-bold')).toHaveCSS('direction', 'rtl');
    await expect(page.getByTestId('heading-custom')).toHaveCSS('color', 'rgb(109, 40, 217)');
    await expect(page.getByTestId('heading-direct')).toHaveCSS('font-size', '31px');
    await expect(page.getByTestId('heading-direct')).toHaveCSS('font-weight', '400');
    await expect(page.getByTestId('heading-direct')).toHaveCSS('color', 'rgb(21, 128, 61)');
    await expect(page.getByTestId('heading-reset')).toHaveCSS('color', 'rgb(15, 23, 42)');
    await expect(page.getByTestId('heading-dark')).toHaveCSS('color', 'rgb(248, 250, 252)');
    await expect(page.getByTestId('heading-region')).toHaveCSS('font-size', '22px');
    await expect(page.getByTestId('heading-region-page')).toHaveCSS('font-size', '34px');
    await expect(page.getByTestId('heading-density')).toHaveCSS('font-size', '20px');
    await expect(page.getByTestId('heading-plain')).not.toHaveClass(/bu-heading/);
    await expect(page.getByTestId('heading-plain')).not.toHaveCSS('margin-top', '0px');
  });

  test('截断保留完整原文，展开后可换行，父级 nowrap 不改变默认', async ({ page }) => {
    const full = '2026 年度经营报告与客户增长、收入结构、成本分析和后续行动的详细说明'.repeat(3);
    const heading = page.getByTestId('heading-truncate');
    await expect(heading).toHaveText(full);
    await expect(heading).toHaveCSS('text-overflow', 'ellipsis');
    expect((await heading.boundingBox())!.height).toBe(26);
    expect(await heading.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
    await page.getByRole('button', { name: '切换标题展开' }).click();
    expect((await heading.boundingBox())!.height).toBeGreaterThan(26);
    expect(await heading.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await expect(heading).toHaveText(full);
    await expect(page.getByTestId('heading-wrap')).toHaveCSS('white-space', 'normal');
    expect((await page.getByTestId('heading-wrap').boundingBox())!.height).toBeGreaterThan(26);
  });
});

for (const width of [1280, 390]) {
  test(`Heading 四组代码/UI、语义独立、展开与主题 ${width}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/heading');
    const comparisons = page.locator('.example-comparison');
    await expect(comparisons).toHaveCount(4);
    for (const comparison of await comparisons.all()) {
      const source = comparison.locator('.example-source'), preview = comparison.locator('.example-preview');
      await expect(source).toContainText('<Heading'); await expect(preview).toBeVisible();
      const a = (await source.boundingBox())!, b = (await preview.boundingBox())!;
      if (width > 760) {
        expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1);
      } else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
    }
    await expect(page.getByRole('heading', { name: '季度经营报告', level: 1 })).toHaveCSS('font-size', '28px');
    await expect(page.getByRole('heading', { name: '收入概览', level: 2 })).toHaveCSS('font-size', '20px');
    await page.getByRole('link', { name: '跳到长标题' }).press('Enter');
    await expect(page).toHaveURL(/#heading-example-title$/);
    const independent = page.getByRole('heading', { name: '复核结论', level: 3 });
    await expect(independent).toHaveCSS('font-size', '28px');
    await page.getByRole('checkbox', { name: '使用页面字号' }).uncheck();
    await expect(independent).toHaveCSS('font-size', '20px');
    expect(await independent.evaluate(el => el.tagName)).toBe('H3');
    const long = page.getByTestId('heading-example-long'), original = await long.textContent();
    expect((await long.boundingBox())!.height).toBe(26);
    await page.getByRole('button', { name: '展开标题' }).click();
    await expect(page.getByRole('button', { name: '收起标题' })).toHaveAttribute('aria-expanded', 'true');
    expect((await long.boundingBox())!.height).toBeGreaterThan(26);
    expect(await long.textContent()).toBe(original);
    await page.getByRole('button', { name: '收起标题' }).click();
    expect((await long.boundingBox())!.height).toBe(26);
    await expect(page.getByRole('heading', { name: '深色章节标题' })).toHaveCSS('color', 'rgb(248, 250, 252)');
    await expect(page.locator('.example-theme')).toHaveCSS('background-color', 'rgb(30, 41, 59)');
    await expect(page.getByRole('heading', { name: '品牌章节标题' })).toHaveCSS('color', 'rgb(109, 40, 217)');
    await expect(page.getByRole('heading', { name: '末端对齐标题' })).toHaveCSS('text-align', 'end');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}
