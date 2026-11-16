import { test, expect } from '@playwright/test';

test.describe('DateInput 原生日期', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
    // 单组件检查只显示本组，避免其他夹具加载和整库长页滚动干扰指针命中。
    await page.addStyleTag({ content: 'main > :not([aria-label="DateInput消费"]) { display: none; }' });
  });

  test('原生名称/ref/外部 form、字符串表单和一次 change', async ({ page }) => {
    const input = page.getByLabel('原生日期', { exact: true }); await expect(input).toHaveAttribute('type', 'date'); await expect(input).toHaveClass(/consumer-date/); await expect(input).toHaveAccessibleDescription('不转换日期时区');
    await page.getByRole('button', { name: '读取日期引用' }).click(); await expect(input).toBeFocused(); await expect(page.getByTestId('date-result')).toHaveText('date');
    await input.fill('2024-02-03'); await expect(page.getByTestId('date-result')).toHaveText('INPUT:2024-02-03'); await expect(page.getByTestId('date-changes')).toHaveText('1');
    await page.getByRole('button', { name: '提交日期表单' }).click(); await expect(page.getByTestId('date-result')).toHaveText('{"date":"2024-02-03"}');
    expect(await page.getByLabel('只读日期输入', { exact: true }).evaluate(element => new FormData((element as HTMLInputElement).form!).get('readonly'))).toBe('2000-02-29');
  });

  test('required、范围与步长遵循原生 validity，不裁剪越界值', async ({ page }) => {
    const input = page.getByLabel('原生日期', { exact: true }); await input.fill(''); expect(await input.evaluate(element => (element as HTMLInputElement).validity.valueMissing)).toBe(true);
    await page.getByRole('button', { name: '提交日期表单' }).click(); await expect(page.getByTestId('date-result')).toHaveText('日期无效');
    for (const [value, flag] of [['2024-01-31', 'rangeUnderflow'], ['2024-03-02', 'rangeOverflow'], ['2024-02-02', 'stepMismatch']] as const) {
      await input.fill(value); await expect(input).toHaveValue(value); expect(await input.evaluate((element, property) => (element as HTMLInputElement).validity[property], flag)).toBe(true);
    }
    await input.fill('2024-02-29'); expect(await input.evaluate(element => (element as HTMLInputElement).validity.valid)).toBe(true);
    const outside = page.getByLabel('越界受控日期', { exact: true }); await expect(outside).toHaveValue('2026-11-16'); expect(await outside.evaluate(element => (element as HTMLInputElement).validity.rangeUnderflow)).toBe(true);
  });

  test('同步 reset、取消 reset 与受控宿主 reset', async ({ page }) => {
    const input = page.getByLabel('原生日期', { exact: true }); await input.fill('2024-02-03'); const changes = await page.getByTestId('date-changes').textContent();
    await page.getByRole('button', { name: '同步重置日期' }).click(); await expect(input).toHaveValue('2024-02-29'); await expect(page.getByTestId('date-result')).toHaveText('同步重置:2024-02-29'); await expect(page.getByTestId('date-changes')).toHaveText(changes!);
    await input.fill('2024-02-03'); await page.getByRole('checkbox', { name: '取消日期重置' }).check(); await page.getByRole('button', { name: '重置日期表单' }).click(); await expect(input).toHaveValue('2024-02-03');
    const controlled = page.getByLabel('受控日期输入', { exact: true }); await controlled.fill('2000-02-29'); await expect(controlled).toHaveValue('2000-02-29'); await page.getByRole('button', { name: '清空受控日期' }).click(); await expect(controlled).toHaveValue(''); await page.getByRole('button', { name: '重置受控日期' }).click(); await expect(controlled).toHaveValue('2026-11-16');
  });

  test('拒绝受控请求、禁用/字段组/只读保持原生语义', async ({ page }) => {
    const refused = page.getByLabel('拒绝日期请求', { exact: true }); await refused.fill('2024-02-29'); await expect(refused).toHaveValue('2026-11-16'); await expect(page.getByTestId('date-result')).toHaveText('请求:2024-02-29');
    await expect(page.getByLabel('禁用日期输入', { exact: true })).toBeDisabled(); await expect(page.getByLabel('字段组日期', { exact: true })).toBeDisabled(); await expect(page.getByLabel('只读日期输入', { exact: true })).not.toBeEditable();
  });

  test('视觉尺寸、原生 size 与无效说明、状态外观', async ({ page }) => {
    for (const [size, pixels] of [['sm', 32], ['md', 40], ['lg', 48]] as const) await expect(page.getByLabel('消费日期尺寸' + size, { exact: true })).toHaveCSS('min-height', pixels + 'px');
    await expect(page.getByLabel('原生行数日期', { exact: true })).toHaveAttribute('size', '12'); await expect(page.getByLabel('原生行数日期', { exact: true })).toHaveCSS('min-height', '32px');
    await expect(page.getByLabel('填充日期输入', { exact: true })).toHaveCSS('background-color', 'rgb(241, 245, 249)'); const invalid = page.getByLabel('无效日期输入', { exact: true }); await expect(invalid).toHaveAttribute('aria-invalid', 'true'); await expect(invalid).toHaveAccessibleDescription('请选择有效日期'); await expect(invalid).toHaveCSS('border-color', 'rgb(185, 28, 28)');
    await expect(page.getByLabel('原生无效日期输入', { exact: true })).toHaveAttribute('data-invalid', 'true'); await expect(page.getByLabel('覆盖无效日期输入', { exact: true })).not.toHaveAttribute('data-invalid');
  });

  test('实例变量隔离、深色/RTL/窄容器、原生日历与高对比焦点', async ({ page }) => {
    const local = page.getByLabel('局部日期输入', { exact: true }); await expect(local).toHaveCSS('color', 'rgb(128, 0, 128)'); await expect(local).toHaveCSS('border-radius', '6px');
    await page.mouse.move(0, 0); await local.hover({ position: { x: 8, y: 8 } });
    await expect.poll(() => local.evaluate(element => element.matches(':hover'))).toBe(true); await expect(local).toHaveCSS('background-color', 'rgb(237, 233, 254)');
    const separate = page.getByLabel('独立日期输入', { exact: true }); await expect(separate).toHaveCSS('color', 'rgb(15, 23, 42)'); await expect(separate).toHaveCSS('background-color', 'rgb(255, 255, 255)'); await expect(page.getByLabel('深色日期输入', { exact: true })).toHaveCSS('background-color', 'rgb(30, 41, 59)');
    const rtl = page.getByLabel('反向日期输入', { exact: true }); await expect(rtl.locator('..')).toHaveCSS('direction', 'rtl');
    const nativeDirection = await rtl.evaluate(element => { const reference = document.createElement('input'); reference.type = 'date'; element.parentElement!.append(reference); const result = getComputedStyle(reference).direction; reference.remove(); return result; }); await expect(rtl).toHaveCSS('direction', nativeDirection);
    expect((await page.getByLabel('窄日期输入', { exact: true }).boundingBox())!.width).toBeLessThanOrEqual(140);
    await page.emulateMedia({ forcedColors: 'active' }); const input = page.getByLabel('原生日期', { exact: true }); await expect(input).toHaveCSS('appearance', 'auto'); await input.focus(); await input.press('ArrowUp'); await expect(input).toHaveCSS('outline-style', 'solid');
  });

  test('不同时区提交仍为原始 LocalDate', async ({ browser, page }) => {
    const context = await browser.newContext({ timezoneId: 'America/Los_Angeles' });
    try { const other = await context.newPage(); await other.goto(new URL('/date-input', page.url()).href); await other.getByLabel('报告日期', { exact: true }).fill('2026-01-01'); await other.getByRole('button', { name: '应用日期' }).click(); await expect(other.getByRole('status')).toHaveText('报告日期：2026-01-01'); }
    finally { await context.close(); }
  });
});

for (const device of [
  { name: 'PC', width: 1280, height: 900, touch: false }, { name: '移动端', width: 390, height: 844, touch: true },
  { name: 'PAD竖屏', width: 820, height: 1180, touch: true }, { name: 'PAD横屏', width: 1180, height: 820, touch: true },
]) {
  test.describe(device.name, () => {
    test.use({ viewport: { width: device.width, height: device.height }, hasTouch: device.touch, isMobile: device.touch });
    test(`DateInput 四组 Select 风格例子 ${device.name}`, async ({ page }) => {
      const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      await page.goto('/date-input'); await expect(page.locator('.example-comparison')).toHaveCount(4);
      for (const comparison of await page.locator('.example-comparison').all()) {
        const code = comparison.locator('.example-source'), preview = comparison.locator('.example-preview'); await expect(code).toContainText('<DateInput'); const a = (await code.boundingBox())!, b = (await preview.boundingBox())!;
        if (device.width > 760) { expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1); } else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
      }
      const date = page.getByLabel('报告日期', { exact: true }); if (device.touch) { await date.tap(); await page.keyboard.press('Escape'); }
      await date.fill('2026-12-01'); await page.getByRole('button', { name: '应用日期' }).click(); await expect(page.getByRole('status')).toHaveText('报告日期：2026-12-01'); await page.getByRole('button', { name: '恢复日期' }).click(); await expect(date).toHaveValue('2026-11-16');
      await page.getByLabel('起始日期', { exact: true }).fill('2026-12-01'); const end = page.getByLabel('结束日期', { exact: true }); await expect(end).toHaveValue('2026-11-16'); await expect(end).toHaveAttribute('min', '2026-12-01'); await expect(page.getByTestId('date-example-range')).toHaveText('结束日期不能早于开始日期'); await end.fill('2026-12-02'); await expect(page.getByTestId('date-example-range')).toHaveText('2026-12-01 至 2026-12-02'); await page.getByRole('button', { name: '清空日期' }).click(); await expect(end).toHaveValue('');
      await page.getByRole('button', { name: '使用世纪闰日' }).click(); await expect(page.getByLabel('演示生日', { exact: true })).toHaveValue('2000-02-29'); await expect(page.getByTestId('date-example-birthday')).toHaveText('2000-02-29'); await expect(page.getByLabel('只读日期', { exact: true })).not.toBeEditable(); await expect(page.getByLabel('禁用日期', { exact: true })).toBeDisabled();
      if (device.touch) for (const input of await page.locator('.bu-date-input').all()) expect((await input.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); expect(errors).toEqual([]);
    });
  });
}
