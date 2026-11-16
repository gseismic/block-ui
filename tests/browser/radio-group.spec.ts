import { test, expect } from '@playwright/test';

test.describe('RadioGroup 原生分组与稳定业务键', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true'); });

  test('fieldset/legend、标签、ref与原生Tab/方向键跳过禁用项', async ({ page }) => {
    const group = page.getByRole('group', { name: '报告周期', exact: true }), daily = group.getByRole('radio', { name: '日报', exact: true }), monthly = group.getByRole('radio', { name: '月报', exact: true });
    await expect(group).toHaveAttribute('id', 'native-radio-group'); await expect(group).toHaveClass(/consumer-radio-group/); expect(await group.evaluate(element => element.tagName)).toBe('FIELDSET'); await expect(group.locator('legend')).toHaveText('报告周期');
    await page.getByRole('button', { name: '读取单选组引用' }).click(); await expect(page.getByTestId('radio-group-result')).toHaveText('FIELDSET');
    await page.getByRole('button', { name: '单选前操作' }).focus(); await page.keyboard.press('Tab'); await expect(daily).toBeFocused();
    await page.keyboard.press('ArrowDown'); await expect(monthly).toBeFocused(); await expect(monthly).toBeChecked(); await expect(page.getByTestId('radio-group-result')).toHaveText('monthly');
    await page.keyboard.press('ArrowDown'); await expect(daily).toBeFocused(); await expect(daily).toBeChecked(); await expect(daily).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Tab'); await expect(page.getByRole('button', { name: '单选后操作' })).toBeFocused(); await group.getByText('月报', { exact: true }).click(); await expect(monthly).toBeChecked();
  });

  test('受控选择/清空、拒绝更新和受控表单reset', async ({ page }) => {
    const group = page.getByRole('group', { name: '受控发送', exact: true }), sms = group.getByRole('radio', { name: '短信发送' }); await sms.check(); await expect(page.getByTestId('radio-group-value')).toHaveText('sms');
    await page.getByRole('button', { name: '重置受控单选' }).click(); await expect(sms).toBeChecked(); await expect(page.getByTestId('radio-group-value')).toHaveText('sms');
    await page.getByRole('button', { name: '清空受控单选' }).click(); await expect(group.locator('input:checked')).toHaveCount(0); await expect(page.getByTestId('radio-group-value')).toHaveText('none');
    const refused = page.getByRole('group', { name: '拒绝单选变更' }); await refused.getByRole('radio', { name: '拒绝乙' }).click(); await expect(refused.getByRole('radio', { name: '保留甲' })).toBeChecked(); await expect(page.getByTestId('radio-group-result')).toHaveText('b');
  });

  test('增删/重排保持key，重新挂载默认项不抢用户的新选择', async ({ page }) => {
    const group = page.getByRole('group', { name: '动态选项', exact: true }), a = group.getByRole('radio', { name: '动态甲' }), b = group.getByRole('radio', { name: '动态乙' });
    await b.check(); await page.getByRole('button', { name: '增删动态甲' }).click(); await page.getByRole('button', { name: '增删动态甲' }).click(); await expect(b).toBeChecked(); await expect(a).not.toBeChecked();
    await page.getByRole('button', { name: '反转动态顺序' }).click(); await expect(b).toBeChecked();
    await page.getByRole('button', { name: '增删动态乙' }).click(); await expect(group.locator('input:checked')).toHaveCount(0);
    await page.getByRole('button', { name: '增删动态乙' }).click(); await expect(b).toBeChecked();
  });

  test('外部FormData、同步原生reset、初始默认值和取消重置', async ({ page }) => {
    const group = page.getByRole('group', { name: '报告周期', exact: true }), daily = group.getByRole('radio', { name: '日报', exact: true }), monthly = group.getByRole('radio', { name: '月报', exact: true });
    await page.getByRole('button', { name: '改变单选默认属性' }).click(); await expect(daily).toBeChecked(); await monthly.check();
    await page.getByRole('button', { name: '提交单选表单' }).click(); await expect(page.getByTestId('radio-group-result')).toHaveText('monthly'); const events = await page.getByTestId('radio-group-events').textContent();
    await page.getByRole('button', { name: '同步读取单选重置' }).click(); await expect(page.getByTestId('radio-group-result')).toHaveText('同步重置:daily'); await expect(daily).toBeChecked(); await expect(page.getByTestId('radio-group-events')).toHaveText(events!);
    await monthly.check(); await page.getByRole('checkbox', { name: '取消单选重置' }).check(); await page.getByRole('button', { name: '同步读取单选重置' }).click(); await expect(page.getByTestId('radio-group-result')).toHaveText('同步重置:monthly'); await expect(monthly).toBeChecked();
  });

  test('必填、空列表、空字符串key、自动name隔离与原生禁用', async ({ page }) => {
    const first = page.getByRole('group', { name: '默认独立一' }), second = page.getByRole('group', { name: '默认独立二' });
    const name = await first.getByRole('radio').first().getAttribute('name'); expect(name).toBeTruthy(); expect(await second.getByRole('radio').first().getAttribute('name')).not.toBe(name);
    await first.getByRole('radio', { name: '独立一乙' }).check(); await expect(second.getByRole('radio', { name: '独立二甲' })).toBeChecked();
    const empty = page.getByRole('radio', { name: '空字符串键' }); await empty.check(); await expect(page.getByTestId('radio-group-result')).toHaveText('""'); await expect(empty).toHaveValue('');
    await page.getByRole('radio', { name: '字符串零键' }).check(); await expect(page.getByTestId('radio-group-result')).toHaveText('"0"');
    await expect(page.getByRole('group', { name: '空列表', exact: true }).getByRole('radio')).toHaveCount(0);
    const required = page.getByRole('radio', { name: '必填选项' }); expect(await required.evaluate(element => (element as HTMLInputElement).validity.valueMissing)).toBe(true);
    for (const label of ['禁用单选', '字段组禁用单选']) for (const radio of await page.getByRole('group', { name: label, exact: true }).getByRole('radio').all()) await expect(radio).toBeDisabled();
  });

  test('取消原生激活不更改或通知，reset后卸载可继续使用其他组', async ({ page }) => {
    const group = page.getByRole('group', { name: '取消单选激活' }); await group.getByRole('radio', { name: '取消乙' }).click(); await expect(group.getByRole('radio', { name: '取消甲' })).toBeChecked(); await expect(page.getByTestId('radio-group-result')).toHaveText('');
    await page.getByRole('button', { name: '重置并卸载单选' }).click(); await expect(page.getByRole('group', { name: '可卸载单选' })).toHaveCount(0); await page.getByRole('button', { name: '重置单选表单' }).click();
    await page.getByRole('group', { name: '报告周期', exact: true }).getByRole('radio', { name: '月报', exact: true }).check(); await expect(page.getByTestId('radio-group-result')).toHaveText('monthly');
  });

  test('卡片选中/焦点、尺寸、gap0、style和实例变量隔离', async ({ page }) => {
    const cards = page.getByTestId('radio-group-cards'), full = cards.getByRole('radio', { name: '完整版卡片' }); await expect(cards.locator('.bu-radio-group__items')).toHaveCSS('gap', '0px'); await full.check(); await expect(full.locator('..')).toHaveCSS('background-color', 'rgb(239, 246, 255)');
    await full.focus(); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab'); await expect(full.locator('..')).toHaveCSS('outline-style', 'solid');
    for (const [size, pixels] of [['sm', 16], ['md', 20], ['lg', 24]] as const) await expect(page.getByRole('radio', { name: `尺寸${size}选项` })).toHaveCSS('width', `${pixels}px`);
    const custom = page.getByRole('group', { name: '局部单选' }); await expect(custom.locator('.bu-radio-group__items')).toHaveCSS('gap', '3px'); await expect(custom.getByRole('radio')).toHaveCSS('accent-color', 'rgb(109, 40, 217)'); await expect(custom.getByRole('radio').locator('..')).toHaveCSS('background-color', 'rgb(237, 233, 254)'); await expect(custom.getByRole('radio').locator('..')).toHaveCSS('border-radius', '6px'); await expect(custom).toHaveCSS('color', 'rgb(128, 0, 128)');
    const independent = page.getByRole('group', { name: '独立单选样式' }); await expect(independent.getByRole('radio')).toHaveCSS('accent-color', 'rgb(29, 78, 216)'); await expect(independent.locator('.bu-radio-group__items')).toHaveCSS('gap', '8px');
  });

  test('RTL/长词/深色与forced-colors保留原生输入', async ({ page }) => {
    const rtl = page.getByRole('group', { name: '反向单选' }); await expect(rtl).toHaveCSS('direction', 'rtl'); const a = (await rtl.getByRole('radio', { name: '方向甲' }).boundingBox())!, b = (await rtl.getByRole('radio', { name: '方向乙' }).boundingBox())!; expect(a.x).toBeGreaterThan(b.x);
    const long = page.getByRole('group', { name: '长标签单选' }); expect(await long.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    await expect(page.getByRole('group', { name: '深色单选' }).getByRole('radio').locator('..')).toHaveCSS('background-color', 'rgb(30, 41, 59)');
    await page.emulateMedia({ forcedColors: 'active' }); const radio = rtl.getByRole('radio', { name: '方向乙' }); await expect(radio).toHaveCSS('appearance', 'auto'); await radio.check(); await expect(radio).toBeChecked();
  });

  test('触屏44px标签与卡片可实际点击', async ({ page, browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    try {
      const mobile = await context.newPage(); await mobile.goto(new URL('/radio-group', page.url()).href);
      for (const name of ['JSON数据', '完整报告']) { const radio = mobile.getByRole('radio', { name, exact: true }), label = radio.locator('..'), box = (await label.boundingBox())!; expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44); await label.locator('.bu-radio-group__label').tap(); await expect(radio).toBeChecked(); }
    } finally { await context.close(); }
  });
});

for (const width of [1280, 390]) {
  test(`RadioGroup 四组代码/UI、导出/清空/动态选项/卡片 ${width}`, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 900 }); await page.goto('/radio-group');
    const comparisons = page.locator('.example-comparison'); await expect(comparisons).toHaveCount(4);
    for (const comparison of await comparisons.all()) {
      const source = comparison.locator('.example-source'), preview = comparison.locator('.example-preview'); await expect(source).toContainText('<RadioGroup'); await expect(preview).toBeVisible(); const a = (await source.boundingBox())!, b = (await preview.boundingBox())!;
      if (width > 760) { expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1); } else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
    }
    await page.getByRole('radio', { name: 'JSON数据' }).check(); await page.getByRole('button', { name: '生成导出' }).click(); await expect(page.getByRole('status')).toHaveText('已选择：json'); await page.getByRole('button', { name: '恢复格式' }).click(); await expect(page.getByRole('radio', { name: 'CSV表格' })).toBeChecked();
    await page.getByRole('radio', { name: '通过短信' }).check(); await expect(page.getByTestId('radio-group-example-delivery')).toHaveText('发送方式：sms'); await page.getByRole('button', { name: '清空发送方式' }).click(); await expect(page.getByRole('group', { name: '发送方式', exact: true }).locator('input:checked')).toHaveCount(0);
    const dynamic = page.getByRole('group', { name: '可用周期', exact: true }); await page.getByRole('button', { name: '暂停售卖周报' }).click(); await expect(dynamic.locator('input:checked')).toHaveCount(0); await expect(page.getByTestId('radio-group-example-period')).toHaveText('已选周期暂不可用'); await dynamic.getByRole('radio', { name: '按月导出' }).check(); await page.getByRole('button', { name: '恢复周报' }).click(); await expect(dynamic.getByRole('radio', { name: '按月导出' })).toBeChecked();
    await page.getByRole('radio', { name: '完整报告', exact: true }).check(); await expect(page.getByRole('radio', { name: '完整报告', exact: true })).toBeChecked();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); expect(errors).toEqual([]);
  });
}
