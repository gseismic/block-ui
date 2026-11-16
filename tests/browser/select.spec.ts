import { test, expect } from '@playwright/test';

test.describe('Select 原生单选消费', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true'); });

  test('原生名称/ref/外部form关联与一次onChange', async ({ page }) => {
    const control = page.getByRole('combobox', { name: '报告格式选择', exact: true });
    await expect(control).toHaveAttribute('id', 'native-select'); await expect(control).toHaveClass(/consumer-select/); await expect(control).toHaveAttribute('form', 'select-form'); await expect(control).toHaveAccessibleDescription('选择要提交的报告格式');
    await page.getByRole('button', { name: '读取选择器引用' }).click(); await expect(control).toBeFocused(); await expect(page.getByTestId('select-result')).toHaveText('select-one');
    await control.selectOption('json'); await expect(page.getByTestId('select-result')).toHaveText('SELECT:json'); await expect(page.getByTestId('select-changes')).toHaveText('1');
    await page.getByRole('button', { name: '提交选择器表单' }).click(); await expect(page.getByTestId('select-result')).toHaveText('{"format":"json"}');
    await expect(control.getByRole('option', { name: 'Excel暂不可用' })).toBeDisabled();
  });

  test('空项/字符串零、required及禁用选项遵循原生提交', async ({ page }) => {
    const control = page.getByRole('combobox', { name: '报告格式选择', exact: true });
    await control.selectOption(''); expect(await control.evaluate(element => (element as HTMLSelectElement).validity.valueMissing)).toBe(true);
    await page.getByRole('button', { name: '提交选择器表单' }).click(); await expect(page.getByTestId('select-result')).toHaveText('选择器缺值');
    await control.selectOption('0'); await page.getByRole('button', { name: '提交选择器表单' }).click(); await expect(page.getByTestId('select-result')).toHaveText('{"format":"0"}');
    await expect(page.getByRole('combobox', { name: '零值选择器' })).toHaveValue('0');
    await control.evaluate(element => { (element as HTMLSelectElement).value = 'xlsx'; });
    expect(await control.evaluate(element => new FormData((element as HTMLSelectElement).form!).has('format'))).toBe(false);
    const empty = page.getByRole('combobox', { name: '空选项选择器' }); await expect(empty.locator('option')).toHaveCount(1); await expect(empty).toHaveValue(''); expect(await empty.evaluate(element => (element as HTMLSelectElement).validity.valueMissing)).toBe(true);
    await expect(page.getByRole('combobox', { name: '禁用选择器' })).toBeDisabled(); await expect(page.getByRole('combobox', { name: '字段组选择器' })).toBeDisabled();
  });

  test('同步reset恢复默认值，不触发change，取消reset保留选择', async ({ page }) => {
    const control = page.getByRole('combobox', { name: '报告格式选择', exact: true }); await control.selectOption('json');
    const changes = await page.getByTestId('select-changes').textContent();
    await page.getByRole('button', { name: '同步读取选择器重置' }).click(); await expect(page.getByTestId('select-result')).toHaveText('同步重置:csv'); await expect(control).toHaveValue('csv'); await expect(page.getByTestId('select-changes')).toHaveText(changes!);
    await control.selectOption('json'); await page.getByRole('checkbox', { name: '取消选择器重置' }).check();
    await page.getByRole('button', { name: '同步读取选择器重置' }).click(); await expect(control).toHaveValue('json'); await expect(page.getByTestId('select-result')).toHaveText('同步重置:json');
  });

  test('受控清空/宿主reset与拒绝变更保留业务值', async ({ page }) => {
    const control = page.getByRole('combobox', { name: '受控选择器', exact: true }); await control.selectOption('json'); await expect(control).toHaveValue('json');
    await page.getByRole('button', { name: '清空受控选择器' }).click(); await expect(control).toHaveValue('');
    await page.getByRole('button', { name: '重置受控选择器' }).click(); await expect(control).toHaveValue('csv');
    const refused = page.getByRole('combobox', { name: '拒绝选择请求' }); await refused.selectOption('json'); await expect(refused).toHaveValue('csv'); await expect(page.getByTestId('select-result')).toHaveText('请求:json');
  });

  test('受控缺失key显示空项/返回恢复，非受控动态项与原生对照一致', async ({ page }) => {
    const control = page.getByRole('combobox', { name: '动态业务周期' }), native = page.getByRole('combobox', { name: '原生动态周期', exact: true }), reference = page.getByLabel('对照原生周期');
    await page.getByRole('button', { name: '切换选择器周报选项' }).click(); await expect(control).toHaveValue(''); await expect(page.getByTestId('select-dynamic')).toHaveText('weekly'); await expect(page.getByTestId('select-changes')).toHaveText('0');
    await expect(native).toHaveValue(await reference.inputValue());
    await page.getByRole('button', { name: '切换选择器周报选项' }).click(); await expect(control).toHaveValue('weekly'); await expect(native).toHaveValue(await reference.inputValue());
    await native.selectOption('monthly'); await reference.selectOption('monthly');
    await page.getByRole('button', { name: '切换选择器周报选项' }).click(); await control.selectOption('monthly');
    await page.getByRole('button', { name: '切换选择器周报选项' }).click(); await expect(control).toHaveValue('monthly'); await expect(native).toHaveValue('monthly'); await expect(reference).toHaveValue('monthly');
  });

  test('原生size列表框键盘跳过禁用项，required保留列表语义', async ({ page }) => {
    const list = page.getByRole('listbox', { name: '键盘列表选择器' }); await expect(list).toHaveAttribute('size', '4'); await expect(list).toHaveJSProperty('multiple', false); await list.focus(); await list.press('ArrowDown');
    await expect(list).toHaveValue('json'); await expect(page.getByTestId('select-result')).toHaveText('键盘:json');
    await list.press('Home'); await expect(list).toHaveValue('');
    const empty = page.getByRole('listbox', { name: '列表空项选择器' }); await expect(empty).toHaveValue(''); expect(await empty.evaluate(element => (element as HTMLSelectElement).validity.valueMissing)).toBe(false);
    expect((await list.boundingBox())!.height).toBeGreaterThan(40);
  });

  test('视觉尺寸/填充、invalid优先级及原生禁用', async ({ page }) => {
    for (const [size, pixels] of [['sm', 32], ['md', 40], ['lg', 48]] as const) await expect(page.getByRole('combobox', { name: `选择器尺寸${size}` })).toHaveCSS('min-height', `${pixels}px`);
    await expect(page.getByRole('combobox', { name: '填充选择器' })).toHaveCSS('background-color', 'rgb(241, 245, 249)');
    const invalid = page.getByRole('combobox', { name: '无效选择器', exact: true }); await expect(invalid).toHaveAttribute('aria-invalid', 'true'); await expect(invalid).toHaveAccessibleDescription('请选择有效格式'); await expect(invalid).toHaveCSS('border-color', 'rgb(185, 28, 28)');
    await expect(page.getByRole('combobox', { name: '原生无效选择器' })).toHaveAttribute('data-invalid', 'true');
    await expect(page.getByRole('combobox', { name: '覆盖无效选择器' })).not.toHaveAttribute('data-invalid');
    await expect(page.getByRole('combobox', { name: '禁用选择器' })).toHaveCSS('cursor', 'not-allowed');
  });

  test('局部style/变量隔离、RTL长选项与深色主题', async ({ page }) => {
    const custom = page.getByRole('combobox', { name: '局部选择器' }); await expect(custom).toHaveCSS('width', '180px'); await expect(custom).toHaveCSS('border-radius', '6px'); await expect(custom).toHaveCSS('color', 'rgb(128, 0, 128)'); await custom.hover(); await expect(custom).toHaveCSS('background-color', 'rgb(237, 233, 254)');
    const separate = page.getByRole('combobox', { name: '独立选择器' }); await expect(separate).toHaveCSS('color', 'rgb(15, 23, 42)'); await expect(separate).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(page.getByRole('combobox', { name: '深色选择器' })).toHaveCSS('background-color', 'rgb(30, 41, 59)');
    await expect(page.getByRole('combobox', { name: '反向选择器' })).toHaveCSS('direction', 'rtl');
    expect((await page.getByRole('combobox', { name: '长标签选择器' }).boundingBox())!.width).toBeLessThanOrEqual(160);
  });

  test('forced-colors保留原生appearance/焦点与键盘操作', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' }); const list = page.getByRole('listbox', { name: '键盘列表选择器' });
    await expect(list).toHaveCSS('appearance', 'auto'); await list.focus(); await list.press('ArrowDown'); await expect(list).toHaveValue('json'); await expect(list).toHaveCSS('outline-style', 'solid');
  });

  test('触屏选择字段至少44px，tap保持原生焦点', async ({ page, browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    try {
      const mobile = await context.newPage(); await mobile.goto(new URL('/select', page.url()).href); const select = mobile.getByRole('combobox', { name: '报告导出格式', exact: true });
      expect((await select.boundingBox())!.height).toBeGreaterThanOrEqual(44); await select.tap(); await expect(select).toBeFocused(); await mobile.keyboard.press('Escape'); await select.selectOption('json'); await expect(select).toHaveValue('json');
    } finally { await context.close(); }
  });
});

for (const device of [
  { name: 'PC', width: 1280, height: 900, touch: false }, { name: '移动端', width: 390, height: 844, touch: true },
  { name: 'PAD竖屏', width: 820, height: 1180, touch: true }, { name: 'PAD横屏', width: 1180, height: 820, touch: true },
]) {
  test.describe(device.name, () => {
    test.use({ viewport: { width: device.width, height: device.height }, hasTouch: device.touch, isMobile: device.touch });
    test(`Select 四组代码/UI、表单/筛选/动态项/列表框 ${device.name}`, async ({ page }) => {
      const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      await page.goto('/select'); await expect(page.locator('.example-comparison')).toHaveCount(4);
      for (const comparison of await page.locator('.example-comparison').all()) {
        const code = comparison.locator('.example-source'), preview = comparison.locator('.example-preview'); await expect(code).toContainText('<Select'); const a = (await code.boundingBox())!, b = (await preview.boundingBox())!;
        if (device.width > 760) { expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1); } else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
      }
      const format = page.getByRole('combobox', { name: '报告导出格式' }); await format.selectOption('json'); await page.getByRole('button', { name: '生成导出' }).click(); await expect(page.getByRole('status')).toHaveText('已选择格式：json');
      await page.getByRole('button', { name: '恢复格式' }).click(); await expect(format).toHaveValue('csv');
      await page.getByRole('combobox', { name: '筛选报告周期' }).selectOption('weekly'); await expect(page.getByTestId('select-example-count')).toHaveText('当前显示1份报告'); await expect(page.getByRole('list', { name: '筛选报告结果' })).toHaveText('经营周报');
      await page.getByRole('button', { name: '显示全部报告' }).click(); await expect(page.getByTestId('select-example-count')).toHaveText('当前显示3份报告');
      const dynamic = page.getByRole('combobox', { name: '可用导出周期' }); await page.getByRole('button', { name: '暂停周报' }).click(); await expect(dynamic).toHaveValue(''); await expect(page.getByTestId('select-example-period')).toHaveText('原选择暂不可用');
      await page.getByRole('button', { name: '恢复周报' }).click(); await expect(dynamic).toHaveValue('weekly');
      await page.getByRole('button', { name: '暂停周报' }).click(); await dynamic.selectOption('monthly'); await page.getByRole('button', { name: '恢复周报' }).click(); await expect(dynamic).toHaveValue('monthly');
      await page.getByRole('listbox', { name: '格式列表框' }).selectOption('json'); await expect(page.getByRole('listbox', { name: '格式列表框' })).toHaveValue('json'); await expect(page.getByRole('combobox', { name: '无选项格式' })).toBeDisabled();
      if (device.touch) for (const select of await page.locator('.bu-select').all()) expect((await select.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); expect(errors).toEqual([]);
    });
  });
}
