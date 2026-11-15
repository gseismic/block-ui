import { test, expect } from '@playwright/test';

test.describe('Badge 真实消费', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  });

  test('原生span/ref/属性、默认静态语义、富文本和空内容', async ({ page }) => {
    const root = page.getByTestId('badge-default');
    expect(await root.evaluate(element => element.tagName)).toBe('SPAN'); await expect(root).toHaveText('待复核');
    await expect(root).toHaveClass(/consumer-badge/); await expect(root).toHaveAttribute('id', 'native-badge');
    await expect(root).not.toHaveAttribute('role'); await expect(root).not.toHaveAttribute('aria-live'); await expect(root).not.toHaveAttribute('tabindex');
    await page.getByRole('button', { name: '徽章前操作', exact: true }).focus(); await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: '徽章后操作', exact: true })).toBeFocused();
    await page.getByRole('button', { name: '读取徽章根' }).click(); await expect(page.getByTestId('badge-event')).toHaveText('SPAN');
    await expect(page.getByTestId('badge-rich')).toHaveText('测试版'); await expect(page.getByTestId('badge-rich').locator('strong')).toHaveText('版');
    await expect(page.getByTestId('badge-text-zero')).toHaveText('0');
    for (const empty of await page.locator('[data-testid^="badge-empty-"]').all()) await expect(empty.locator('.bu-badge')).toHaveCount(0);
  });

  test('零/上限/安全整数与非法数值，完整计数作为真实辅助文本保留', async ({ page }) => {
    await expect(page.getByTestId('badge-hidden-zero').locator('.bu-badge')).toHaveCount(0);
    await expect(page.getByTestId('badge-visible-zero')).toHaveText('0'); await expect(page.getByTestId('badge-count')).toHaveText('12');
    const capped = page.getByTestId('badge-capped');
    await expect(capped.locator('.bu-badge__content')).toHaveText('99+'); await expect(capped.locator('.bu-badge__content')).toHaveAttribute('aria-hidden', 'true');
    await expect(capped.locator('.bu-badge__full-count')).toHaveText('123'); await expect(capped).toHaveAttribute('title', '123');
    const snapshot = await capped.ariaSnapshot(); expect(snapshot).toContain('123'); expect(snapshot).not.toContain('99+');
    const largest = page.getByTestId('badge-largest');
    await expect(largest.locator('.bu-badge__content')).toHaveText('99+');
    expect(await largest.ariaSnapshot()).toContain('9007199254740991'); await expect(largest).toHaveAttribute('title', '9007199254740991');
    await expect(page.getByTestId('badge-zero-limit').locator('.bu-badge__content')).toHaveText('0+');
    await expect(page.getByTestId('badge-zero-limit').locator('.bu-badge__full-count')).toHaveText('1');
    for (const root of await page.locator('[data-testid^="badge-invalid-count-"]').all()) await expect(root.locator('.bu-badge')).toHaveCount(0);
    for (const root of await page.locator('[data-testid^="badge-invalid-limit-"]').all()) await expect(root.locator('.bu-badge__content')).toHaveText('99+');
    await expect(page.getByTestId('badge-title')).toHaveAttribute('title', '调用方说明');
  });

  test('宿主更新零计数和恢复，按钮保留完整数值名称与键盘行为', async ({ page }) => {
    const count = page.getByTestId('badge-changing'); await expect(count).toHaveText('12');
    await page.getByRole('button', { name: '切换未读数量' }).click(); await expect(count).toHaveCount(0);
    await page.getByRole('button', { name: '切换未读数量' }).click(); await expect(count).toHaveText('12');
    const button = page.getByRole('button', { name: '消息 123', exact: true });
    await expect(button).toHaveAccessibleName('消息 123'); await button.press('Enter'); await expect(page.getByTestId('badge-event')).toHaveText('已打开123条消息');
    await expect(button.getByRole('button')).toHaveCount(0); await expect(button.locator('.bu-badge')).not.toHaveAttribute('tabindex');
  });

  test('五色三外观、字阶/尺寸、主题、局部覆盖和实例隔离', async ({ page }) => {
    const tones = [
      ['neutral', 'rgb(51, 65, 85)', 'rgb(241, 245, 249)'], ['primary', 'rgb(29, 78, 216)', 'rgb(239, 246, 255)'],
      ['success', 'rgb(21, 128, 61)', 'rgb(240, 253, 244)'], ['warning', 'rgb(146, 64, 14)', 'rgb(255, 251, 235)'], ['danger', 'rgb(185, 28, 28)', 'rgb(254, 242, 242)'],
    ] as const;
    for (const [tone, color, soft] of tones) {
      await expect(page.getByTestId(`badge-${tone}-soft`)).toHaveCSS('color', color); await expect(page.getByTestId(`badge-${tone}-soft`)).toHaveCSS('background-color', soft);
      await expect(page.getByTestId(`badge-${tone}-solid`)).toHaveCSS('color', 'rgb(255, 255, 255)'); await expect(page.getByTestId(`badge-${tone}-solid`)).toHaveCSS('background-color', color);
      await expect(page.getByTestId(`badge-${tone}-outline`)).toHaveCSS('color', color); await expect(page.getByTestId(`badge-${tone}-outline`)).toHaveCSS('border-top-color', color);
      await expect(page.getByTestId(`badge-${tone}-outline`)).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    }
    for (const [size, font, height] of [['sm', '12px', 20], ['md', '14px', 24], ['lg', '16px', 28]] as const) {
      const root = page.getByTestId(`badge-size-${size}`); await expect(root).toHaveCSS('font-size', font); expect((await root.boundingBox())!.height).toBeCloseTo(height, 1);
    }
    const custom = page.getByTestId('badge-custom'); await expect(custom).toHaveCSS('background-color', 'rgb(109, 40, 217)');
    await expect(custom).toHaveCSS('color', 'rgb(255, 255, 255)'); await expect(custom).toHaveCSS('border-radius', '12px'); await expect(custom).toHaveCSS('border-top-color', 'rgb(109, 40, 217)');
    const reset = page.getByTestId('badge-reset'); await expect(reset).toHaveCSS('color', 'rgb(51, 65, 85)'); await expect(reset).toHaveCSS('background-color', 'rgb(241, 245, 249)'); await expect(reset).toHaveCSS('border-radius', '9999px');
    const direct = page.getByTestId('badge-style'); await expect(direct).toHaveCSS('color', 'rgb(128, 0, 128)'); await expect(direct).toHaveCSS('background-color', 'rgb(255, 255, 255)'); await expect(direct).toHaveCSS('border-radius', '2px');
    await expect(page.getByTestId('badge-dark')).toHaveCSS('color', 'rgb(134, 239, 172)'); await expect(page.getByTestId('badge-dark')).toHaveCSS('background-color', 'rgb(20, 83, 45)');
  });

  test('窄区长文本可换行，触屏宿主按钮保留44px并可真实点击', async ({ page, browser }) => {
    const long = page.getByTestId('badge-long'); expect(await long.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true); expect((await long.boundingBox())!.height).toBeGreaterThan(20);
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    try {
      const mobile = await context.newPage(); await mobile.goto(new URL('/badge', page.url()).href);
      const button = mobile.getByRole('button', { name: '消息 123', exact: true }); await expect(button).toBeVisible();
      const box = (await button.boundingBox())!; expect(box.height).toBeGreaterThanOrEqual(44); expect(box.width).toBeGreaterThanOrEqual(44);
      await button.tap(); await expect(mobile.getByRole('status')).toHaveText('已打开全部123条消息');
    } finally { await context.close(); }
  });
});

for (const width of [1280, 390]) {
  test(`Badge 四组代码/UI、复核、清零和完整计数 ${width}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message)); page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 900 }); await page.goto('/badge');
    const comparisons = page.locator('.example-comparison'); await expect(comparisons).toHaveCount(4);
    for (const comparison of await comparisons.all()) {
      const source = comparison.locator('.example-source'), preview = comparison.locator('.example-preview'); await expect(source).toContainText('<Badge'); await expect(preview).toBeVisible();
      const a = (await source.boundingBox())!, b = (await preview.boundingBox())!;
      if (width > 760) { expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1); } else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
    }
    await page.getByRole('button', { name: '完成复核', exact: true }).click(); await expect(page.getByTestId('badge-example-state')).toHaveText('已复核'); await expect(page.getByRole('status')).toHaveText('报告已完成复核');
    await page.getByRole('button', { name: '标记已读', exact: true }).click(); await expect(page.getByTestId('badge-example-count')).toHaveCount(0);
    await page.getByRole('checkbox', { name: '显示零计数' }).check(); await expect(page.getByTestId('badge-example-count')).toHaveText('0');
    await page.getByRole('button', { name: '消息 123', exact: true }).press('Enter'); await expect(page.getByRole('status')).toHaveText('已打开全部123条消息');
    await expect(page.getByTestId('badge-example-custom')).toHaveCSS('background-color', 'rgb(109, 40, 217)');
    await expect(page.getByTestId('badge-example-custom')).toHaveCSS('color', 'rgb(255, 255, 255)');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); expect(errors).toEqual([]);
  });
}
