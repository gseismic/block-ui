import { test, expect } from '@playwright/test';

test.describe('Checkbox 原生选择与半选', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/fixture'); });

  test('可见标签、Space/ref与外部表单提交保持原生行为', async ({ page }) => {
    const weekly = page.getByRole('checkbox', { name: '每周报告', exact: true }); await expect(weekly).toHaveAttribute('type', 'checkbox'); await expect(weekly).toHaveAttribute('id', 'native-checkbox');
    const wrapper = weekly.locator('..'); await expect(wrapper).toHaveClass(/consumer-checkbox/); expect(await wrapper.evaluate(element => element.tagName)).toBe('LABEL');
    expect(await weekly.evaluate(element => (element as HTMLInputElement).checkValidity())).toBe(false);
    await wrapper.locator('.bu-checkbox__label').click(); await expect(weekly).toBeChecked();
    await page.getByRole('button', { name: '提交复选表单' }).click(); await expect(page.getByTestId('checkbox-result')).toHaveText('weekly,monthly');
    await page.getByRole('button', { name: '读取复选引用' }).click(); await expect(weekly).toBeFocused(); await expect(page.getByTestId('checkbox-result')).toHaveText('checkbox');
    await page.keyboard.press('Space'); await expect(weekly).not.toBeChecked(); await page.keyboard.press('Space'); await expect(weekly).toBeChecked();
    await page.keyboard.press('Tab'); await expect(page.getByRole('button', { name: '复选后操作' })).toBeFocused(); await page.keyboard.press('Shift+Tab'); await expect(weekly).toBeFocused(); await expect(weekly).toHaveCSS('outline-style', 'solid');
  });

  test('原生reset与取消、disabled/fieldset和取消激活', async ({ page }) => {
    const weekly = page.getByRole('checkbox', { name: '每周报告', exact: true }), monthly = page.getByRole('checkbox', { name: '每月报告', exact: true });
    await weekly.check(); await monthly.uncheck(); await page.getByRole('button', { name: '重置复选表单' }).click(); await expect(weekly).not.toBeChecked(); await expect(monthly).toBeChecked();
    await weekly.check(); await page.getByRole('checkbox', { name: '取消复选重置' }).check(); await page.getByRole('button', { name: '重置复选表单' }).click(); await expect(weekly).toBeChecked();
    for (const name of ['禁用主题', '字段组复选', '受控禁用复选']) await expect(page.getByRole('checkbox', { name, exact: true })).toBeDisabled();
    await expect(page.getByRole('checkbox', { name: '字段组复选' }).locator('..')).toHaveCSS('cursor', 'not-allowed');
    const cancelled = page.getByRole('checkbox', { name: '拒绝激活' }); await cancelled.click(); await expect(cancelled).not.toBeChecked();
  });

  test('受控状态与更改意图由宿主决定，不复制checked状态', async ({ page }) => {
    const controlled = page.getByRole('checkbox', { name: '受控通知', exact: true }); await controlled.check(); await expect(controlled).toBeChecked(); await expect(page.getByTestId('checkbox-result')).toHaveText('controlled:true');
    await controlled.press('Space'); await expect(controlled).not.toBeChecked(); await expect(page.getByTestId('checkbox-result')).toHaveText('controlled:false');
    const refused = page.getByRole('checkbox', { name: '宿主拒绝更改' }); await refused.click(); await expect(refused).not.toBeChecked(); await expect(page.getByTestId('checkbox-result')).toHaveText('requested:true');
  });

  test('真实半选属性/辅助语义、change后恢复prop和flushSync新值', async ({ page }) => {
    const fixed = page.getByRole('checkbox', { name: '固定半选' }); await expect(fixed).toHaveJSProperty('indeterminate', true);
    await expect(fixed).toMatchAriaSnapshot('- checkbox "固定半选" [checked=mixed]'); await fixed.click();
    await expect(page.getByTestId('checkbox-result')).toHaveText('mixed:true:false'); await expect(fixed).toHaveJSProperty('indeterminate', true); await expect(fixed).toHaveJSProperty('checked', true);
    const flushed = page.getByRole('checkbox', { name: '同步提交半选' }); await expect(flushed).toHaveJSProperty('indeterminate', true); await flushed.click(); await expect(flushed).toHaveJSProperty('indeterminate', false);
    const all = page.getByRole('checkbox', { name: '全选报告' }); await expect(all).toHaveJSProperty('indeterminate', true); await all.click(); await expect(all).toBeChecked(); await expect(all).toHaveJSProperty('indeterminate', false);
    await expect(page.getByRole('checkbox', { name: '报告2', exact: true })).toBeChecked(); await page.getByRole('checkbox', { name: '报告1', exact: true }).uncheck(); await expect(all).toHaveJSProperty('indeterminate', true);
    await expect(all).not.toHaveAttribute('indeterminate'); await expect(all).not.toHaveAttribute('aria-checked');
  });

  test('尺寸/色调、标准style/inputStyle、变量隔离与原生ARIA', async ({ page }) => {
    for (const [size, pixels] of [['sm', 16], ['md', 20], ['lg', 24]] as const) { const input = page.getByRole('checkbox', { name: `尺寸${size}` }); await expect(input).toHaveCSS('width', `${pixels}px`); await expect(input).toHaveCSS('height', `${pixels}px`); }
    for (const [tone, color] of [['neutral', 'rgb(51, 65, 85)'], ['primary', 'rgb(29, 78, 216)'], ['success', 'rgb(21, 128, 61)'], ['warning', 'rgb(146, 64, 14)'], ['danger', 'rgb(185, 28, 28)']]) await expect(page.getByRole('checkbox', { name: `色调${tone}` })).toHaveCSS('accent-color', color);
    await expect(page.getByRole('checkbox', { name: '局部复选' })).toHaveCSS('accent-color', 'rgb(109, 40, 217)'); await expect(page.getByRole('checkbox', { name: '局部复选' }).locator('..')).toHaveCSS('color', 'rgb(128, 0, 128)');
    await expect(page.getByRole('checkbox', { name: '独立复选' })).toHaveCSS('accent-color', 'rgb(29, 78, 216)');
    const standard = page.getByRole('checkbox', { name: '标准样式复选' }); await expect(standard).toHaveCSS('width', '26px'); await expect(standard).toHaveCSS('accent-color', 'rgb(128, 0, 128)'); await expect(standard.locator('..')).toHaveCSS('color', 'rgb(0, 128, 0)');
    await expect(page.getByRole('checkbox', { name: '深色复选' }).locator('..')).toHaveCSS('color', 'rgb(248, 250, 252)');
    const invalid = page.getByRole('checkbox', { name: '错误复选' }); await expect(invalid).toHaveAttribute('aria-invalid', 'true'); await expect(invalid).toHaveAccessibleDescription('至少选一项');
  });

  test('labelPosition/RTL、长文换行和forced-colors保留原生输入', async ({ page }) => {
    const before = page.getByRole('checkbox', { name: '前置文字' }), beforeLabel = before.locator('..').locator('.bu-checkbox__label');
    expect((await beforeLabel.boundingBox())!.x).toBeLessThan((await before.boundingBox())!.x);
    const rtl = page.getByRole('checkbox', { name: '反向复选' }), rtlLabel = rtl.locator('..').locator('.bu-checkbox__label'); await expect(rtl.locator('..')).toHaveCSS('direction', 'rtl'); expect((await rtl.boundingBox())!.x).toBeGreaterThan((await rtlLabel.boundingBox())!.x);
    const long = page.getByTestId('checkbox-long').locator('..'); expect(await long.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true); expect((await long.boundingBox())!.height).toBeGreaterThan(40);
    await page.emulateMedia({ forcedColors: 'active' }); await expect(rtl).toHaveCSS('appearance', 'auto'); await rtl.check(); await expect(rtl).toBeChecked();
  });

  test('触屏label至少44px，实际点击标签与半选全选', async ({ page, browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    try {
      const mobile = await context.newPage(); await mobile.goto(new URL('/checkbox', page.url()).href);
      const alert = mobile.getByRole('checkbox', { name: '异常提醒', exact: true }), label = alert.locator('..'), box = (await label.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44); await label.locator('.bu-checkbox__label').tap(); await expect(alert).toBeChecked();
      const all = mobile.getByRole('checkbox', { name: '选择全部报告' }); await all.locator('..').locator('.bu-checkbox__label').tap(); await expect(mobile.getByTestId('checkbox-example-count')).toHaveText('已选择3份报告');
    } finally { await context.close(); }
  });
});

for (const width of [1280, 390]) {
  test(`Checkbox 四组代码/UI、原生订阅、受控通知与全选 ${width}`, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 900 }); await page.goto('/checkbox');
    const comparisons = page.locator('.example-comparison'); await expect(comparisons).toHaveCount(4);
    for (const comparison of await comparisons.all()) {
      const source = comparison.locator('.example-source'), preview = comparison.locator('.example-preview'); await expect(source).toContainText('<Checkbox'); await expect(preview).toBeVisible();
      const a = (await source.boundingBox())!, b = (await preview.boundingBox())!;
      if (width > 760) { expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1); } else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
    }
    await page.getByRole('checkbox', { name: '异常提醒' }).check(); await page.getByRole('button', { name: '保存订阅' }).click(); await expect(page.getByRole('status')).toHaveText('已保存订阅：weekly、alerts');
    await page.getByRole('button', { name: '恢复订阅' }).click(); await expect(page.getByRole('checkbox', { name: '异常提醒' })).not.toBeChecked();
    await page.getByRole('checkbox', { name: '接收报告通知' }).press('Space'); await expect(page.getByTestId('checkbox-example-notice')).toHaveText('通知已开启');
    const all = page.getByRole('checkbox', { name: '选择全部报告' }); await expect(all).toHaveJSProperty('indeterminate', true); await all.click(); await expect(page.getByTestId('checkbox-example-count')).toHaveText('已选择3份报告');
    await page.getByRole('checkbox', { name: '报告2', exact: true }).uncheck(); await expect(all).toHaveJSProperty('indeterminate', true); await expect(page.getByTestId('checkbox-example-count')).toHaveText('已选择2份报告');
    await expect(page.getByRole('checkbox', { name: '锁定订阅' })).toBeDisabled(); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); expect(errors).toEqual([]);
  });
}
