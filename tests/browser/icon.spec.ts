import { test, expect } from '@playwright/test';

test.describe('Icon 真实消费', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/fixture');
    await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  });

  test('装饰/命名语义、内部 title/alt 隔离、字符串转义与 ref', async ({ page }) => {
    const region = page.getByTestId('graphic-fixture');
    await expect(region.getByRole('img')).toHaveCount(3);
    const decorative = page.getByTestId('graphic-decorative');
    await expect(decorative).toHaveAttribute('aria-hidden', 'true');
    await expect(decorative).not.toHaveAttribute('role');
    await expect(decorative).toHaveAttribute('title', '原生说明');
    await expect(decorative).toHaveClass(/consumer-icon/);
    await expect(page.getByTestId('graphic-labelled')).toHaveAccessibleName('报告已生成');
    await expect(page.getByTestId('graphic-labelled')).toHaveAttribute('role', 'img');
    await expect(page.getByTestId('graphic-blank-label')).toHaveAttribute('aria-hidden', 'true');
    await expect(region.getByRole('img', { name: '图形内部标题' })).toHaveCount(0);
    await expect(region.getByRole('img', { name: '内部图片名称' })).toHaveCount(0);
    await expect(page.getByTestId('graphic-image')).toHaveAccessibleName('图片状态');
    await expect(page.getByTestId('graphic-image').locator('img')).toHaveCSS('width', '16px');
    await expect(page.getByTestId('graphic-text')).toHaveText('★');
    await expect(page.getByTestId('graphic-escaped')).toHaveText('<svg onload="alert(1)">');
    await expect(page.getByTestId('graphic-escaped').locator('svg')).toHaveCount(0);
    await page.getByRole('button', { name: '读取图形 ref' }).click();
    await expect(page.getByTestId('graphic-result')).toHaveText('SPAN');
  });

  test('尺寸/非法值回退和直接 SVG 描边保留原生层叠', async ({ page }) => {
    for (const [index, size] of [12, 16, 20, 24, 31.5, 16, 16, 16, 16].entries()) {
      const icon = page.getByTestId(`graphic-size-${index}`);
      await expect(icon).toHaveCSS('width', `${size}px`);
      await expect(icon).toHaveCSS('height', `${size}px`);
      await expect(icon.locator('svg')).toHaveCSS('width', `${size}px`);
      await expect(icon.locator('svg')).toHaveCSS('height', `${size}px`);
    }
    await expect(page.getByTestId('graphic-stroke').locator('svg')).toHaveCSS('stroke-width', '4px');
    await expect(page.getByTestId('graphic-stroke-zero').locator('svg')).toHaveCSS('stroke-width', '0px');
    for (const id of ['graphic-stroke-invalid', 'graphic-stroke-nan', 'graphic-reset']) {
      await expect(page.getByTestId(id).locator('svg')).toHaveCSS('stroke-width', '2px');
      await expect(page.getByTestId(id)).not.toHaveAttribute('data-stroke-width');
    }
    await expect(page.getByTestId('graphic-explicit-path').locator('svg')).toHaveCSS('stroke-width', '4px');
    await expect(page.getByTestId('graphic-explicit-path').locator('path')).toHaveCSS('stroke-width', '3px');
    await expect(page.getByTestId('graphic-reset')).toHaveCSS('width', '16px');
    await expect(page.getByTestId('graphic-plain-svg')).toHaveCSS('width', '27px');
    await expect(page.getByTestId('graphic-plain-svg')).toHaveCSS('height', '29px');
    await expect(page.getByTestId('graphic-plain-svg')).toHaveCSS('stroke-width', '5px');
  });

  test('继承颜色、标准 style/变量、深色主题和按钮的键盘/名称', async ({ page }) => {
    await expect(page.getByTestId('graphic-inherit')).toHaveCSS('color', 'rgb(21, 128, 61)');
    await expect(page.getByTestId('graphic-inherit').locator('svg')).toHaveCSS('stroke', 'rgb(21, 128, 61)');
    await expect(page.getByTestId('graphic-color')).toHaveCSS('color', 'rgb(109, 40, 217)');
    await expect(page.getByTestId('graphic-style')).toHaveCSS('color', 'rgb(190, 18, 60)');
    await expect(page.getByTestId('graphic-style')).toHaveCSS('width', '28px');
    await expect(page.getByTestId('graphic-style').locator('svg')).toHaveCSS('stroke-width', '3px');
    await expect(page.getByTestId('graphic-dark')).toHaveCSS('color', 'rgb(248, 250, 252)');
    const save = page.getByRole('button', { name: '图形组合保存', exact: true });
    const favorite = page.getByRole('button', { name: '图形组合收藏', exact: true });
    await page.getByRole('button', { name: '读取图形 ref' }).focus();
    await page.keyboard.press('Tab');
    await expect(save).toBeFocused();
    await save.press('Enter');
    await expect(page.getByTestId('graphic-result')).toHaveText('保存');
    await page.keyboard.press('Tab');
    await expect(favorite).toBeFocused();
    await favorite.press('Space');
    await expect(page.getByTestId('graphic-result')).toHaveText('收藏');
    await expect(favorite.locator('.bu-icon')).toHaveCSS('width', '16px');
  });
});

for (const width of [1280, 390]) {
  test(`Icon 五组代码/UI、按钮、描边和主题 ${width}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/icon');
    const comparisons = page.locator('.example-comparison');
    await expect(comparisons).toHaveCount(5);
    for (const comparison of await comparisons.all()) {
      const code = comparison.locator('.example-source');
      const preview = comparison.locator('.example-preview');
      await expect(code).toContainText('<Icon');
      await expect(preview).toBeVisible();
      const sourceBox = (await code.boundingBox())!;
      const previewBox = (await preview.boundingBox())!;
      if (width > 760) {
        expect(sourceBox.x + sourceBox.width).toBeLessThanOrEqual(previewBox.x);
        expect(Math.abs(sourceBox.y - previewBox.y)).toBeLessThan(1);
      } else expect(sourceBox.y + sourceBox.height).toBeLessThanOrEqual(previewBox.y);
    }
    await page.getByRole('button', { name: '切换报告状态' }).click();
    await expect(page.getByRole('status')).toHaveText('报告已归档');
    await expect(page.getByRole('img', { name: '报告文件', exact: true })).toHaveCSS('width', '24px');
    await expect(page.getByRole('img', { name: '重要标记', exact: true })).toHaveText('★');
    const stroke = page.getByRole('img', { name: '描边预览' }).locator('svg');
    await expect(stroke).toHaveCSS('stroke-width', '1.5px');
    await page.getByRole('checkbox', { name: '加粗描边' }).check();
    await expect(stroke).toHaveCSS('stroke-width', '3px');
    await page.getByRole('button', { name: '保存报告', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('已保存报告');
    const favorite = page.getByRole('button', { name: '收藏报告', exact: true });
    await favorite.click();
    await expect(favorite).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('status')).toHaveText('报告已收藏');
    await favorite.click();
    await expect(page.getByRole('status')).toHaveText('已取消收藏');
    await expect(page.getByRole('img', { name: '深色报告图形' })).toHaveCSS('color', 'rgb(248, 250, 252)');
    await expect(page.locator('.example-theme')).toHaveCSS('background-color', 'rgb(30, 41, 59)');
    await expect(page.getByRole('img', { name: '品牌报告图形' })).toHaveCSS('color', 'rgb(109, 40, 217)');
    await expect(page.getByRole('img', { name: '局部报告图形' })).toHaveCSS('width', '28px');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}
