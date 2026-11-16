import { test, expect } from '@playwright/test';

test.describe('Switch 原生二态与固定名称', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true'); });

  test('原生角色/ref、固定名称、整个label点击与Space/Tab焦点', async ({ page }) => {
    const control = page.getByRole('switch', { name: '报告通知', exact: true }), root = control.locator('..'), track = root.locator('.bu-switch__track');
    await expect(control).toHaveAttribute('type', 'checkbox'); await expect(control).toHaveAttribute('id', 'native-switch'); await expect(root).toHaveClass(/consumer-switch/); await expect(control).not.toHaveAttribute('aria-checked');
    await root.click(); await expect(control).toBeChecked(); await expect(control).toMatchAriaSnapshot('- switch "报告通知" [checked]'); await expect(control).toHaveAccessibleName('报告通知');
    await page.getByRole('button', { name: '读取开关引用' }).click(); await expect(page.getByTestId('switch-result')).toHaveText('checkbox'); await expect(control).toBeFocused();
    await page.keyboard.press('Space'); await expect(control).not.toBeChecked(); await expect(control).toHaveAccessibleName('报告通知');
    await page.getByRole('button', { name: '开关前操作' }).focus(); await page.keyboard.press('Tab'); await expect(control).toBeFocused(); await expect(track).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Tab'); await expect(page.getByRole('button', { name: '开关后操作' })).toBeFocused();
  });

  test('required、外部FormData/默认on值、reset与取消保持原生行为', async ({ page }) => {
    const reports = page.getByRole('switch', { name: '报告通知', exact: true }), email = page.getByRole('switch', { name: '邮件通知', exact: true });
    expect(await reports.evaluate(element => (element as HTMLInputElement).validity.valueMissing)).toBe(true); await reports.check();
    await page.getByRole('button', { name: '提交开关表单' }).click(); await expect(page.getByTestId('switch-result')).toHaveText('reports,on');
    await email.uncheck(); await page.getByRole('button', { name: '重置开关表单' }).click(); await expect(reports).not.toBeChecked(); await expect(email).toBeChecked();
    await reports.check(); await email.uncheck(); await page.getByRole('checkbox', { name: '取消开关重置' }).check(); await page.getByRole('button', { name: '重置开关表单' }).click(); await expect(reports).toBeChecked(); await expect(email).not.toBeChecked();
  });

  test('受控意图与宿主拒绝、取消激活及真实disabled/fieldset', async ({ page }) => {
    const controlled = page.getByRole('switch', { name: '受控开关', exact: true }); await controlled.check(); await expect(page.getByTestId('switch-result')).toHaveText('true'); await controlled.press('Space'); await expect(controlled).not.toBeChecked();
    const refused = page.getByRole('switch', { name: '拒绝开关请求' }); await refused.click(); await expect(refused).not.toBeChecked(); await expect(page.getByTestId('switch-result')).toHaveText('requested:true');
    const cancelled = page.getByRole('switch', { name: '取消开关激活' }); await cancelled.click(); await expect(cancelled).not.toBeChecked();
    for (const label of ['禁用偏好', '受控禁用开关', '字段组开关']) await expect(page.getByRole('switch', { name: label, exact: true })).toBeDisabled();
    await expect(page.getByRole('switch', { name: '字段组开关' }).locator('..')).toHaveCSS('cursor', 'not-allowed');
  });

  test('可见状态文案、本地化及原生重置同步，名称始终固定', async ({ page }) => {
    const localized = page.getByRole('switch', { name: '英文状态开关' }), root = localized.locator('..'); await expect(root.locator('.bu-switch__off')).toBeVisible(); await expect(root.locator('.bu-switch__off')).toHaveText('OFF'); await expect(root.locator('.bu-switch__on')).not.toBeVisible();
    await localized.check(); await expect(root.locator('.bu-switch__on')).toBeVisible(); await expect(root.locator('.bu-switch__on')).toHaveText('ON'); await expect(root.locator('.bu-switch__off')).not.toBeVisible(); await expect(localized).toHaveAccessibleName('英文状态开关'); await expect(root.locator('.bu-switch__control')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.getByRole('switch', { name: '无状态文字开关' }).locator('..').locator('.bu-switch__state')).toHaveCount(0);
    const reports = page.getByRole('switch', { name: '报告通知', exact: true }); await reports.check(); await page.getByRole('button', { name: '重置开关表单' }).click(); await expect(reports.locator('..').locator('.bu-switch__off')).toBeVisible();
  });

  test('轨道尺寸、五色、局部覆盖与变量隔离', async ({ page }) => {
    for (const [size, width, height] of [['sm', 32, 20], ['md', 40, 24], ['lg', 48, 28]] as const) { const track = page.getByRole('switch', { name: `开关尺寸${size}` }).locator('..').locator('.bu-switch__track'); await expect(track).toHaveCSS('width', `${width}px`); await expect(track).toHaveCSS('height', `${height}px`); }
    for (const [tone, color] of [['neutral', 'rgb(51, 65, 85)'], ['primary', 'rgb(29, 78, 216)'], ['success', 'rgb(21, 128, 61)'], ['warning', 'rgb(146, 64, 14)'], ['danger', 'rgb(185, 28, 28)']]) await expect(page.getByRole('switch', { name: `开关色调${tone}` }).locator('..').locator('.bu-switch__track')).toHaveCSS('background-color', color);
    const custom = page.getByRole('switch', { name: '局部开关' }).locator('..'); await expect(custom.locator('.bu-switch__track')).toHaveCSS('background-color', 'rgb(109, 40, 217)'); await expect(custom.locator('.bu-switch__track')).toHaveCSS('border-radius', '6px'); await expect(custom).toHaveCSS('color', 'rgb(128, 0, 128)');
    await expect(page.getByRole('switch', { name: '独立开关' }).locator('..').locator('.bu-switch__track')).toHaveCSS('background-color', 'rgb(29, 78, 216)');
  });

  test('圆点位置、逻辑RTL、标签顺序、长词及深色关闭配色', async ({ page }) => {
    const normal = page.getByRole('switch', { name: '报告通知', exact: true }), root = normal.locator('..'), thumb = root.locator('.bu-switch__thumb'); const before = (await thumb.boundingBox())!.x;
    await normal.check(); expect((await thumb.boundingBox())!.x - before).toBeCloseTo(16, 1);
    const labelBox = (await root.locator('.bu-switch__label').boundingBox())!, trackBox = (await root.locator('.bu-switch__track').boundingBox())!; expect(labelBox.x).toBeLessThan(trackBox.x);
    const end = page.getByRole('switch', { name: '标签后置开关' }).locator('..'); expect((await end.locator('.bu-switch__track').boundingBox())!.x).toBeLessThan((await end.locator('.bu-switch__label').boundingBox())!.x);
    const rtl = page.getByRole('switch', { name: '反向开关' }), rtlThumb = rtl.locator('..').locator('.bu-switch__thumb'); const rtlBefore = (await rtlThumb.boundingBox())!.x; await rtl.check(); expect((await rtlThumb.boundingBox())!.x - rtlBefore).toBeCloseTo(-16, 1);
    const long = page.getByTestId('switch-long').locator('..'); expect(await long.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    const dark = page.getByRole('switch', { name: '深色开关' }).locator('..'); await expect(dark.locator('.bu-switch__track')).toHaveCSS('background-color', 'rgb(203, 213, 225)'); await expect(dark.locator('.bu-switch__thumb')).toHaveCSS('background-color', 'rgb(30, 41, 59)');
  });

  test('forced-colors保留边界、两态圆点与系统焦点色', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' }); const control = page.getByRole('switch', { name: '报告通知', exact: true }), root = control.locator('..'), track = root.locator('.bu-switch__track'), thumb = root.locator('.bu-switch__thumb');
    const off = await track.evaluate(element => getComputedStyle(element).backgroundColor); expect(await thumb.evaluate(element => getComputedStyle(element).backgroundColor)).not.toBe(off);
    await control.check(); expect(await track.evaluate(element => getComputedStyle(element).backgroundColor)).not.toBe(off); expect((await thumb.boundingBox())!.width).toBeGreaterThan(0);
    await page.getByRole('button', { name: '开关前操作' }).focus(); await page.keyboard.press('Tab'); await expect(track).toHaveCSS('outline-style', 'solid');
    const system = await page.evaluate(() => { const span = document.createElement('span'); span.style.color = 'CanvasText'; document.body.append(span); const color = getComputedStyle(span).color; span.remove(); return color; }); await expect(track).toHaveCSS('outline-color', system);
  });

  test('宿主异步确认前保持原值，失败后仍保留上次确认值', async ({ page }) => {
    await page.goto('/switch?preview=content'); const control = page.getByRole('switch', { name: '自动归档报告', exact: true });
    await control.click(); await expect(control).toBeDisabled(); await expect(control).toHaveAttribute('aria-busy', 'true'); await expect(control).not.toBeChecked(); await expect(page.getByTestId('switch-example-save')).toHaveText('正在保存，保持上次确认值');
    await expect(page.getByTestId('switch-example-save')).toHaveText('设置已保存'); await expect(control).toBeChecked(); await expect(control).toBeEnabled();
    await page.getByRole('checkbox', { name: '模拟保存失败' }).check(); await control.click(); await expect(control).toBeDisabled(); await expect(control).toBeChecked(); await expect(page.getByTestId('switch-example-save')).toHaveText('保存失败，保持原设置'); await expect(control).toBeChecked(); await expect(control).toBeEnabled();
  });

  test('触屏完整label/input目标至少44px并可真实点击', async ({ page, browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    try { const mobile = await context.newPage(); await mobile.goto(new URL('/switch?preview=content', page.url()).href); const control = mobile.getByRole('switch', { name: '接收报告通知', exact: true }), root = control.locator('..'), box = (await control.boundingBox())!; expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44); await root.tap(); await expect(control).toBeChecked(); await expect(mobile.getByTestId('switch-example-enabled')).toHaveText('已开启报告通知'); }
    finally { await context.close(); }
  });
});

for (const device of [
  { name: 'PC', width: 1280, height: 900, touch: false },
  { name: '移动端', width: 390, height: 844, touch: true },
  { name: 'PAD竖屏', width: 820, height: 1180, touch: true },
  { name: 'PAD横屏', width: 1180, height: 820, touch: true },
]) {
  test.describe(device.name, () => {
    test.use({ viewport: { width: device.width, height: device.height }, hasTouch: device.touch, isMobile: device.touch });
    test(`Switch 四组代码/UI、通知/表单/确认/外观 ${device.name}`, async ({ page }) => {
      const width = device.width;
      const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      await page.goto('/switch?preview=content'); const comparisons = page.locator('.example-comparison'); await expect(comparisons).toHaveCount(4);
      for (const comparison of await comparisons.all()) { const source = comparison.locator('.example-source'), preview = comparison.locator('.example-preview'); await expect(source).toContainText('<Switch'); await expect(preview).toBeVisible(); const a = (await source.boundingBox())!, b = (await preview.boundingBox())!; if (width > 760) { expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1); } else expect(a.y + a.height).toBeLessThanOrEqual(b.y); }
      const notice = page.getByRole('switch', { name: '接收报告通知', exact: true });
      if (device.touch) { const box = (await notice.boundingBox())!; expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44); await notice.tap(); } else await notice.press('Space');
      await expect(page.getByTestId('switch-example-enabled')).toHaveText('已开启报告通知');
      await page.getByRole('switch', { name: '异常提醒', exact: true }).check(); await page.getByRole('button', { name: '保存偏好' }).click(); await expect(page.getByRole('status')).toHaveText('已保存偏好：weekly、alerts'); await page.getByRole('button', { name: '恢复偏好' }).click(); await expect(page.getByRole('switch', { name: '异常提醒', exact: true })).not.toBeChecked();
      await page.getByRole('switch', { name: '自动归档报告', exact: true }).click(); await expect(page.getByTestId('switch-example-save')).toHaveText('设置已保存'); await expect(page.getByRole('switch', { name: '自动归档报告', exact: true })).toBeChecked();
      const english = page.getByRole('switch', { name: '英文反馈' }); await english.check(); await expect(english.locator('..').locator('.bu-switch__on')).toHaveText('ON'); await expect(page.getByRole('switch', { name: '锁定设置' })).toBeDisabled();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); expect(errors).toEqual([]);
    });
  });
}
