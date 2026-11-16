import { test, expect } from '@playwright/test';
import { formDevices, checkFormExampleLayout } from './form-example-devices.js';
test.describe('FormField明确关联与组语义', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true'); await page.addStyleTag({ content: 'main > :not([aria-label="FormField消费"]) {display:none}' }); });
  test('点击标签聚焦，说明去重，错误不能被invalid=false抹掉', async ({ page }) => {
    const input = page.getByRole('textbox', { name: '关联字段', exact: true }); await page.locator('label[for="linked-field"]').click(); await expect(input).toBeFocused(); await expect(input).toHaveAttribute('required'); await expect(input).toHaveAttribute('aria-invalid', 'true'); await expect(input).toHaveAttribute('aria-describedby', 'external-field-help linked-field-description linked-field-error'); await expect(input).toHaveAccessibleDescription('外部帮助 字段说明 字段需要修正');
    await page.getByRole('button', { name: '清除字段错误' }).click(); await expect(input).not.toHaveAttribute('aria-invalid'); await expect(input).toHaveAccessibleDescription('外部帮助 字段说明');
    await page.getByRole('button', { name: '读取字段引用' }).click(); await expect(page.getByTestId('field-result')).toHaveText('DIV:FIELDSET'); await expect(page.getByRole('checkbox', { name: '组内日报' })).toBeDisabled(); await expect(page.locator('section[aria-label="FormField消费"] > fieldset').first()).toHaveAccessibleName('报表分组');
  });
  test('横排div/fieldset，窄屏上方标签、RTL和长内容', async ({ page }) => {
    const input = page.getByLabel('横排字段', { exact: true }), label = page.locator('label[for="horizontal-field"]');
    const a = (await label.boundingBox())!, b = (await input.boundingBox())!; expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(a.width).toBe(120);
    const legend = page.getByText('横排分组', { exact: true }), group = page.getByRole('group', { name: '横排分组', exact: true }).last(); expect((await legend.boundingBox())!.x + (await legend.boundingBox())!.width).toBeLessThanOrEqual((await group.boundingBox())!.x);
    const rtl = page.getByLabel('反向标签'); expect((await rtl.boundingBox())!.x).toBeLessThan((await page.locator('label[for="rtl-field"]').boundingBox())!.x);
    const long = page.locator('#long-field').locator('../..'); expect(await long.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    await page.setViewportSize({ width: 390, height: 844 }); expect((await label.boundingBox())!.y + (await label.boundingBox())!.height).toBeLessThanOrEqual((await input.boundingBox())!.y); expect((await legend.boundingBox())!.y + (await legend.boundingBox())!.height).toBeLessThanOrEqual((await group.boundingBox())!.y);
  });
  test('实例gap和部位、深色说明和高对比标签保持', async ({ page }) => {
    await expect(page.locator('#local-field').locator('../..')).toHaveCSS('gap', '16px'); await expect(page.locator('label[for="local-field"]')).toHaveCSS('color', 'rgb(128, 0, 128)'); await expect(page.locator('#separate-field').locator('../..')).toHaveCSS('gap', '8px'); await expect(page.locator('#dark-field-description')).toHaveCSS('color', 'rgb(203, 213, 225)');
    await page.emulateMedia({ forcedColors: 'active' }); await page.locator('label[for="linked-field"]').click(); await expect(page.locator('#linked-field')).toBeFocused(); await expect(page.locator('#linked-field-error')).toHaveText('字段需要修正');
  });
});
for (const device of formDevices) test.describe(device.name, () => {
  test.use({ viewport: { width: device.width, height: device.height }, hasTouch: device.touch, isMobile: device.touch });
  test('FormField四组例子' + device.name, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); await page.goto('/form-field'); await checkFormExampleLayout(page, 'FormField', device.width, device.touch);
    const name = page.getByRole('textbox', { name: '报告名称', exact: true }); if (device.touch) await name.tap(); await name.fill('季度分析'); await page.getByRole('button', { name: '应用名称' }).click(); await expect(page.getByRole('status')).toHaveText('报告名称：季度分析');
    await page.getByRole('button', { name: '检查标题' }).click(); const title = page.getByLabel('报告标题'); await expect(title).toHaveAttribute('aria-invalid', 'true'); await title.fill('每周分析报告'); await expect(title).not.toHaveAttribute('aria-invalid'); await expect(title).toHaveAccessibleDescription('至少4个字符');
    const daily = page.getByRole('checkbox', { name: '日报', exact: true }); await daily.check(); await expect(page.getByTestId('field-group-result')).toHaveText('已订阅日报'); await page.getByRole('button', { name: '切换分组禁用' }).click(); await expect(daily).toBeDisabled(); await page.getByRole('button', { name: '切换分组禁用' }).click(); await daily.uncheck();
    await page.getByLabel('负责人', { exact: true }).fill('陈晓'); await page.getByLabel('深色备注').fill('主题中的说明'); await page.getByLabel('反向字段').fill('RTL示例'); expect(errors).toEqual([]);
  });
});
