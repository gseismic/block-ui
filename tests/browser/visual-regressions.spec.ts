import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/fixture');
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
});

test('嵌套配色保持密度、风格和自定义尺寸，显式密度仍可覆盖', async ({ page }) => {
  for (const [id, height, radius, padding] of [
    ['compact-base', 32, 4, 12], ['compact-dark', 32, 4, 12], ['compact-light', 32, 4, 12],
    ['comfortable', 40, 8, 16], ['soft-dark', 48, 12, 16], ['custom-dark', 36, 10, 6],
  ] as const) {
    const controls = page.getByTestId(id).locator('button, input');
    await expect(controls).toHaveCount(2);
    for (const control of await controls.all()) {
      expect((await control.boundingBox())!.height).toBe(height);
      await expect(control).toHaveCSS('border-radius', `${radius}px`);
      await expect(control).toHaveCSS('padding-left', `${padding}px`);
    }
  }
  await expect(page.getByTestId('compact-dark').locator('input')).toHaveCSS('color', 'rgb(248, 250, 252)');
  await expect(page.getByTestId('compact-light').locator('input')).toHaveCSS('color', 'rgb(15, 23, 42)');
  await expect(page.getByTestId('custom-dark').locator('button')).toHaveCSS('gap', '6px');
});

test('加载指示器在 LTR、显式 RTL 和继承 RTL 中均居中', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const id of ['loading-ltr', 'loading-rtl', 'loading-inherited-rtl']) {
    const button = page.getByTestId(id);
    await expect(button).toBeDisabled();
    await expect(button).toHaveAccessibleName('保存');
    const outer = (await button.boundingBox())!, spinner = (await button.locator('.bu-button__busy').boundingBox())!;
    expect(Math.abs(spinner.x + spinner.width / 2 - outer.x - outer.width / 2)).toBeLessThan(1);
    expect(Math.abs(spinner.y + spinner.height / 2 - outer.y - outer.height / 2)).toBeLessThan(1);
  }
});

test('空条件图标不占空间，数字零和真实 SVG 保留', async ({ page }) => {
  const width = (await page.getByTestId('icon-absent').boundingBox())!.width;
  for (let index = 0; index < 5; index++) {
    const button = page.getByTestId(`conditional-icon-${index}`);
    await expect(button.locator('.bu-button__icon')).toHaveCount(0);
    const outer = (await button.boundingBox())!, label = (await button.locator('.bu-button__label').boundingBox())!;
    expect(outer.width).toBe(width);
    expect(Math.abs(label.x + label.width / 2 - outer.x - outer.width / 2)).toBeLessThan(1);
  }
  await expect(page.getByTestId('conditional-icon-5').locator('.bu-button__icon')).toHaveText('0');
  await expect(page.getByTestId('icon').locator('.bu-button__icon svg')).toHaveCount(1);
});
