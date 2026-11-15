import { test, expect } from '@playwright/test';

test.describe('Tag 真实消费', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true'); });

  test('静态分类/ref/属性/Tab、空内容与富文本/零/自定义关闭名称', async ({ page }) => {
    const root = page.getByTestId('tag-static'); expect(await root.evaluate(element => element.tagName)).toBe('SPAN');
    await expect(root).toHaveClass(/consumer-tag/); await expect(root).toHaveAttribute('id', 'native-tag'); await expect(root.getByRole('button')).toHaveCount(0); await expect(root).not.toHaveAttribute('tabindex');
    await page.getByRole('button', { name: '标签前操作', exact: true }).focus(); await page.keyboard.press('Tab'); await expect(page.getByRole('button', { name: '标签后操作', exact: true })).toBeFocused();
    await page.getByRole('button', { name: '读取标签根' }).click(); await expect(page.getByTestId('tag-event')).toHaveText('SPAN');
    await expect(page.getByTestId('tag-empty').locator('.bu-tag')).toHaveCount(0);
    await page.getByRole('button', { name: '移除 富标签', exact: true }).click(); await expect(page.getByTestId('tag-event')).toHaveText('富文本移除');
    await page.getByRole('button', { name: '移除 0', exact: true }).click(); await expect(page.getByTestId('tag-event')).toHaveText('零标签移除');
    await page.getByRole('button', { name: '清除自定义条件', exact: true }).click(); await expect(page.getByTestId('tag-event')).toHaveText('自定义移除');
  });

  test('受控选择与移除隔离、key类型/0/React私有key与祖先冒泡', async ({ page }) => {
    const root = page.getByTestId('tag-combined'), main = root.getByRole('button', { name: '已发布', exact: true });
    await expect(main).toHaveAttribute('aria-pressed', 'false'); await main.press('Space'); await expect(main).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('tag-event')).toHaveText('select:BUTTON'); await expect(page.getByTestId('tag-parent-clicks')).toHaveText('1');
    await root.getByRole('button', { name: '移除 已发布', exact: true }).press('Enter'); await expect(page.getByTestId('tag-event')).toHaveText('remove:number:0:BUTTON');
    await expect(main).toHaveAttribute('aria-pressed', 'true'); await expect(page.getByTestId('tag-parent-clicks')).toHaveText('1');
    await page.getByRole('button', { name: '移除 字符串键', exact: true }).click(); await expect(page.getByTestId('tag-event')).toHaveText('remove:string:0');
    await page.getByRole('button', { name: '移除 无显式键', exact: true }).click(); await expect(page.getByTestId('tag-event')).toHaveText('remove:undefined');
    await expect(page.locator('.bu-tag button button')).toHaveCount(0);
  });

  test('取消移除、禁用/fieldset以及两个按钮不会意外提交表单', async ({ page }) => {
    await page.getByRole('button', { name: '读取标签根' }).click();
    await page.getByRole('checkbox', { name: '取消标签移除' }).check();
    await page.getByTestId('tag-combined').getByRole('button', { name: '移除 已发布', exact: true }).click();
    await expect(page.getByTestId('tag-event')).toHaveText('SPAN'); await expect(page.getByTestId('tag-parent-clicks')).toHaveText('0');
    for (const button of await page.getByTestId('tag-disabled').getByRole('button').all()) { await expect(button).toBeDisabled(); await button.evaluate(element => (element as HTMLButtonElement).click()); }
    await expect(page.getByTestId('tag-event')).toHaveText('SPAN');
    await page.getByRole('button', { name: '表单标签', exact: true }).press('Enter'); await expect(page.getByTestId('tag-event')).toHaveText('form-select');
    await page.getByRole('button', { name: '移除 表单标签', exact: true }).click(); await expect(page.getByTestId('tag-event')).toHaveText('form-remove');
    await expect(page.getByTestId('tag-submits')).toHaveText('0');
    for (const name of ['字段组标签', '移除 字段组标签']) { const button = page.getByRole('button', { name, exact: true }); await expect(button).toBeDisabled(); await button.evaluate(element => (element as HTMLButtonElement).click()); }
    await expect(page.getByTestId('tag-event')).toHaveText('form-remove');
    await page.getByRole('button', { name: '真正提交标签表单', exact: true }).click(); await expect(page.getByTestId('tag-submits')).toHaveText('1');
    for (const button of await page.locator('.bu-tag button').all()) await expect(button).toHaveAttribute('type', 'button');
  });

  test('两个同级按钮的Tab/可见焦点与RTL顺序', async ({ page }) => {
    const root = page.getByTestId('tag-combined'), main = root.getByRole('button', { name: '已发布', exact: true }), remove = root.getByRole('button', { name: '移除 已发布', exact: true });
    await main.focus(); await page.keyboard.press('Tab'); await expect(remove).toBeFocused(); await expect(remove).toHaveCSS('outline-style', 'solid'); await expect(remove).toHaveCSS('outline-width', '2px');
    await page.keyboard.press('Shift+Tab'); await expect(main).toBeFocused(); await page.keyboard.press('ArrowRight'); await expect(main).toBeFocused();
    const rtl = page.getByTestId('tag-rtl').getByRole('button');
    expect((await rtl.nth(0).boundingBox())!.x).toBeGreaterThan((await rtl.nth(1).boundingBox())!.x);
  });

  test('尺寸/三外观/主题/局部覆盖和隔离，长词可收缩换行', async ({ page }) => {
    for (const [size, font, height] of [['sm', '12px', 24], ['md', '14px', 28], ['lg', '16px', 32]] as const) {
      const root = page.getByTestId(`tag-size-${size}`); await expect(root).toHaveCSS('font-size', font); expect((await root.boundingBox())!.height).toBeCloseTo(height, 1);
    }
    await expect(page.getByTestId('tag-soft')).toHaveCSS('color', 'rgb(21, 128, 61)'); await expect(page.getByTestId('tag-soft')).toHaveCSS('background-color', 'rgb(240, 253, 244)');
    await expect(page.getByTestId('tag-solid')).toHaveCSS('color', 'rgb(255, 255, 255)'); await expect(page.getByTestId('tag-solid')).toHaveCSS('background-color', 'rgb(185, 28, 28)');
    await expect(page.getByTestId('tag-outline')).toHaveCSS('border-top-color', 'rgb(146, 64, 14)'); await expect(page.getByTestId('tag-outline')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(page.getByTestId('tag-custom')).toHaveCSS('background-color', 'rgb(109, 40, 217)'); await expect(page.getByTestId('tag-custom')).toHaveCSS('color', 'rgb(255, 255, 255)'); await expect(page.getByTestId('tag-custom')).toHaveCSS('border-radius', '6px');
    await expect(page.getByTestId('tag-reset')).toHaveCSS('background-color', 'rgb(241, 245, 249)'); await expect(page.getByTestId('tag-reset')).toHaveCSS('color', 'rgb(51, 65, 85)');
    await expect(page.getByTestId('tag-style')).toHaveCSS('color', 'rgb(128, 0, 128)'); await expect(page.getByTestId('tag-style')).toHaveCSS('border-radius', '2px');
    await expect(page.getByTestId('tag-dark')).toHaveCSS('color', 'rgb(134, 239, 172)');
    const long = page.getByTestId('tag-long'); expect(await long.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true); expect((await long.boundingBox())!.height).toBeGreaterThan(24);
  });

  test('触屏关闭目标至少44px，删除后焦点由真实宿主恢复', async ({ page, browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    try {
      const mobile = await context.newPage(); await mobile.goto(new URL('/tag', page.url()).href);
      const remove = mobile.getByRole('button', { name: '移除 北京', exact: true }); await expect(remove).toBeVisible();
      const box = (await remove.boundingBox())!; expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44);
      await remove.tap(); await expect(remove).toHaveCount(0); await expect(mobile.getByRole('status')).toHaveText('已移除：北京');
      await expect(mobile.getByRole('button', { name: '恢复筛选条件', exact: true })).toBeFocused();
      const main = mobile.getByRole('button', { name: '仅看已发布', exact: true }); const mainBox = (await main.boundingBox())!; expect(mainBox.width).toBeGreaterThanOrEqual(44); expect(mainBox.height).toBeGreaterThanOrEqual(44);
      await main.tap(); await expect(main).toHaveAttribute('aria-pressed', 'true');
    } finally { await context.close(); }
  });
});

for (const width of [1280, 390]) {
  test(`Tag 四组代码/UI、真实删除焦点、选择与能力隔离 ${width}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message)); page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 900 }); await page.goto('/tag');
    const comparisons = page.locator('.example-comparison'); await expect(comparisons).toHaveCount(4);
    for (const comparison of await comparisons.all()) {
      const source = comparison.locator('.example-source'), preview = comparison.locator('.example-preview'); await expect(source).toContainText('<Tag'); await expect(preview).toBeVisible();
      const a = (await source.boundingBox())!, b = (await preview.boundingBox())!;
      if (width > 760) { expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1); } else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
    }
    await page.getByRole('button', { name: '移除 北京', exact: true }).press('Enter'); await expect(page.getByRole('status')).toHaveText('已移除：北京'); await expect(page.getByRole('button', { name: '移除 北京', exact: true })).toHaveCount(0);
    await expect(page.getByRole('button', { name: '恢复筛选条件', exact: true })).toBeFocused(); await page.keyboard.press('Enter'); await expect(page.getByRole('button', { name: '移除 北京', exact: true })).toBeVisible();
    const filter = page.getByRole('button', { name: '仅看已发布', exact: true }); await expect(filter).toHaveAttribute('aria-pressed', 'false'); await filter.press('Space'); await expect(filter).toHaveAttribute('aria-pressed', 'true');
    const combined = page.getByRole('button', { name: '收藏条件', exact: true }); await combined.press('Enter'); await expect(combined).toHaveAttribute('aria-pressed', 'false');
    await page.getByRole('button', { name: '移除 收藏条件', exact: true }).click(); await expect(combined).toHaveAttribute('aria-pressed', 'false'); await expect(page.getByRole('status')).toHaveText('已请求移除收藏条件');
    await expect(page.getByRole('button', { name: '锁定条件', exact: true })).toBeDisabled(); await expect(page.getByRole('button', { name: '移除 锁定条件', exact: true })).toBeDisabled();
    await expect(page.getByTestId('tag-example-custom')).toHaveCSS('background-color', 'rgb(109, 40, 217)');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); expect(errors).toEqual([]);
  });
}
