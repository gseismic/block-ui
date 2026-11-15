import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/fixture');
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  expect(errors).toEqual([]);
});

test('IconButton 名称、装饰图形、原生键盘/表单/ref 与默认值', async ({ page }) => {
  const button = page.getByRole('button', { name: '图标动作', exact: true });
  await expect(button).toHaveAccessibleName('图标动作');
  await expect(button.getByRole('img')).toHaveCount(0);
  await expect(button.locator('svg').locator('..')).toHaveAttribute('aria-hidden', 'true');
  await expect(button).toHaveAttribute('data-variant', 'ghost');
  await expect(button).toHaveAttribute('data-tone', 'neutral');
  await expect(button).toHaveAttribute('type', 'button');
  await button.click();
  await button.press('Enter');
  await button.press('Space');
  await expect(page.getByTestId('icon-count')).toHaveText('3');
  await expect(page.getByTestId('icon-submits')).toHaveText('0');
  await page.getByRole('button', { name: '图标提交', exact: true }).click();
  await expect(page.getByTestId('icon-submits')).toHaveText('1');
  await page.getByRole('button', { name: '聚焦图标动作', exact: true }).click();
  await expect(button).toBeFocused();
});

test('IconButton 忙碌/禁用阻止激活，尺寸和圆形跨状态保持', async ({ page }) => {
  const busy = page.getByTestId('icon-busy'), disabled = page.getByTestId('icon-disabled');
  const size = (await busy.boundingBox())!;
  for (const button of [busy, disabled]) {
    await expect(button).toBeDisabled();
    await expect(button).toHaveCSS('border-radius', '9999px');
    await button.evaluate((node: HTMLButtonElement) => node.click());
  }
  await expect(busy).toHaveAccessibleName('忙碌图标');
  await expect(busy).toHaveAttribute('aria-busy', 'true');
  await expect(page.getByTestId('icon-count')).toHaveText('0');
  await page.getByRole('button', { name: '切换图标忙碌', exact: true }).click();
  await expect(busy).toBeEnabled();
  const ready = (await busy.boundingBox())!;
  expect(ready.width).toBe(size.width);
  expect(ready.height).toBe(size.height);
  await busy.hover();
  await expect(busy).toHaveCSS('border-radius', '9999px');
  await busy.click();
  await expect(page.getByTestId('icon-count')).toHaveText('1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const rtl = page.getByTestId('icon-rtl');
  const outer = (await rtl.boundingBox())!, spinner = (await rtl.locator('.bu-button__busy').boundingBox())!;
  expect(Math.abs(spinner.x + spinner.width / 2 - outer.x - outer.width / 2)).toBeLessThan(1);
  expect(Math.abs(spinner.y + spinner.height / 2 - outer.y - outer.height / 2)).toBeLessThan(1);
  await expect(rtl.locator('.bu-button__busy')).toHaveCSS('animation-name', 'none');
});

test('IconButton 尺寸、图形居中、主题与实例隔离', async ({ page }) => {
  for (const [id, dimension] of [
    ['icon-size-sm', 32], ['icon-size-md', 40], ['icon-size-lg', 48],
    ['icon-custom', 60], ['icon-reset', 40], ['icon-compact', 32],
  ] as const) {
    const button = page.getByTestId(id), bounds = (await button.boundingBox())!;
    expect(bounds.width).toBe(dimension);
    expect(bounds.height).toBe(dimension);
    const graphic = (await button.locator('svg').boundingBox())!;
    expect(Math.abs(graphic.x + graphic.width / 2 - bounds.x - bounds.width / 2)).toBeLessThan(1);
    expect(Math.abs(graphic.y + graphic.height / 2 - bounds.y - bounds.height / 2)).toBeLessThan(1);
  }
  await expect(page.getByTestId('icon-square')).toHaveCSS('border-radius', '8px');
  await expect(page.getByTestId('icon-circle')).toHaveCSS('border-radius', '9999px');
  await expect(page.getByTestId('icon-custom')).toHaveCSS('border-radius', '14px');
  await page.getByTestId('icon-custom').hover();
  await expect(page.getByTestId('icon-custom')).toHaveCSS('border-radius', '14px');
  await expect(page.getByTestId('icon-custom')).toHaveCSS('color', 'rgb(109, 40, 217)');
  await expect(page.getByTestId('icon-light')).toHaveCSS('color', 'rgb(29, 78, 216)');
  await expect(page.getByTestId('icon-dark')).toHaveCSS('color', 'rgb(147, 197, 253)');
});

test('IconButton 粗指针保持至少 44px 且仍为方形', async ({ browser, page }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  try {
    const touchPage = await context.newPage();
    await touchPage.goto(page.url());
    expect(await touchPage.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);
    for (const [id, dimension] of [['icon-size-sm', 44], ['icon-size-md', 44], ['icon-size-lg', 48], ['icon-custom', 60]] as const) {
      const bounds = (await touchPage.getByTestId(id).boundingBox())!;
      expect(bounds.width).toBe(dimension);
      expect(bounds.height).toBe(dimension);
    }
  } finally {
    await context.close();
  }
});

test('IconButton 五组代码/UI 在宽窄屏可操作，组合 CSS 完整', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/icon-button');
  const groups = page.locator('.example-comparison');
  await expect(groups).toHaveCount(5);
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const group of await groups.all()) {
      await expect(group.locator('code')).toContainText('IconButton');
      await expect(group.locator('.example-preview').getByRole('button').first()).toBeVisible();
      const source = (await group.locator('.example-source').boundingBox())!;
      const ui = (await group.locator('.example-preview').boundingBox())!;
      if (width === 1280) {
        expect(ui.x).toBeGreaterThanOrEqual(source.x + source.width);
        expect(Math.abs(ui.y - source.y)).toBeLessThan(1);
      } else {
        expect(Math.abs(ui.x - source.x)).toBeLessThan(1);
        expect(ui.y).toBeGreaterThanOrEqual(source.y + source.height);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  const favorite = page.getByRole('button', { name: '收藏报告', exact: true });
  await favorite.press('Space');
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status')).toHaveText('报告已收藏');
  await favorite.press('Enter');
  await expect(favorite).toHaveAttribute('aria-pressed', 'false');
  for (const name of ['方形操作', '圆形描边', '圆形实心', '小尺寸操作', '默认尺寸操作', '大尺寸操作']) {
    await page.getByRole('button', { name, exact: true }).click();
  }
  await expect(page.getByTestId('icon-action-count')).toHaveText('已执行 6 次');
  const busy = page.getByRole('button', { name: '忙碌刷新', exact: true });
  await busy.evaluate((node: HTMLButtonElement) => node.click());
  await page.getByRole('button', { name: '禁用刷新', exact: true }).evaluate((node: HTMLButtonElement) => node.click());
  await expect(page.getByTestId('icon-action-count')).toHaveText('已执行 6 次');
  await page.getByRole('checkbox', { name: '显示加载状态' }).uncheck();
  await busy.click();
  for (const name of ['浅色图标操作', '深色图标操作', '自定义图标操作']) {
    await page.getByRole('button', { name, exact: true }).click();
  }
  await expect(page.getByTestId('icon-action-count')).toHaveText('已执行 10 次');
  await expect(page.getByRole('button', { name: '自定义图标操作', exact: true })).toHaveCSS('width', '60px');
  await page.getByRole('link', { name: '← 全部组件' }).click();
  await expect(page.getByRole('navigation', { name: '使用例子' })).toBeVisible();
  expect(errors).toEqual([]);
});
