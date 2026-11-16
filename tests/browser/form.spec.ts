import { test, expect } from '@playwright/test';
import { formDevices, checkFormExampleLayout } from './form-example-devices.js';
test.describe('Form原生提交数据与宿主意图', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true'); await page.addStyleTag({ content: 'main > :not([aria-label="Form消费"]) {display:none}' }); });
  test('保留重复字段、File、外部字段、提交来源和原始事件顺序', async ({ page }) => {
    await page.getByLabel('表单附件').setInputFiles([{ name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('abc') }, { name: 'b.txt', mimeType: 'text/plain', buffer: Buffer.from('xy') }]);
    await page.getByRole('button', { name: '预览设置', exact: true }).click(); await expect(page.getByTestId('form-events')).toHaveText('native,values');
    const result = JSON.parse((await page.getByTestId('form-result').textContent())!); expect(result.prevented).toBe(true); expect(result.form).toBe('FORM'); expect(result.entries).toEqual([['title', '报告'], ['format', 'csv'], ['format', 'json'], ['readonly', '保持'], ['attachment', { name: 'a.txt', size: 3 }], ['attachment', { name: 'b.txt', size: 2 }], ['intent', 'preview'], ['outside', '外部']]);
    await page.getByRole('button', { name: '程序提交设置' }).click(); const program = JSON.parse((await page.getByTestId('form-result').textContent())!); expect(program.entries.some(([key]: string[]) => key === 'intent')).toBe(false);
  });
  test('onSubmit取消、原生验证与noValidate', async ({ page }) => {
    await page.getByRole('checkbox', { name: '取消表单提交' }).check(); await page.getByRole('button', { name: '提交设置', exact: true }).click(); await expect(page.getByTestId('form-events')).toHaveText('native'); await expect(page.getByTestId('form-count')).toHaveText('0');
    await page.getByRole('checkbox', { name: '取消表单提交' }).uncheck(); await page.getByLabel('表单名称').fill(''); await page.getByRole('button', { name: '提交设置', exact: true }).click(); await expect(page.getByTestId('form-count')).toHaveText('0'); await page.getByRole('button', { name: '跳过验证提交' }).click(); await expect(page.getByTestId('form-result')).toHaveText('跳过:');
  });
  test('忙碌不丢字段，阻止重复意图；reset与取消reset', async ({ page }) => {
    const input = page.getByLabel('表单名称'); await input.fill('改名报告'); await page.getByRole('button', { name: '切换表单忙碌' }).click(); await expect(page.locator('#consumer-native-form')).toHaveAttribute('aria-busy', 'true'); await expect(input).toBeEditable();
    await page.getByRole('button', { name: '提交设置', exact: true }).click(); await expect(page.getByTestId('form-events')).toHaveText(''); expect(await page.locator('#consumer-native-form').evaluate(element => new FormData(element as HTMLFormElement).get('title'))).toBe('改名报告');
    await page.getByRole('button', { name: '切换表单忙碌' }).click(); await page.getByRole('button', { name: '提交设置', exact: true }).click(); await expect(page.getByTestId('form-count')).toHaveText('1');
    await page.getByRole('checkbox', { name: '取消表单重置' }).check(); await page.getByRole('button', { name: '重置设置', exact: true }).click(); await expect(input).toHaveValue('改名报告'); await page.getByRole('checkbox', { name: '取消表单重置' }).uncheck(); await page.getByRole('button', { name: '重置设置', exact: true }).click(); await expect(input).toHaveValue('报告');
  });
  test('摘要链接按真实ID聚焦，summaryRef与布局', async ({ page }) => {
    await page.getByRole('link', { name: '请检查报告名称' }).click(); await expect(page.getByLabel('表单名称')).toBeFocused(); await page.getByRole('button', { name: '读取表单引用' }).click(); await expect(page.getByRole('alert')).toBeFocused(); await expect(page.getByTestId('form-result')).toHaveText('FORM');
    await expect(page.getByRole('form', { name: '行内表单' }).locator('.bu-form__fields')).toHaveCSS('gap', '24px');
  });
  test('没有onValuesSubmit时保留原生POST导航', async ({ page }) => {
    let posted = ''; await page.route('**/native-submit', async route => { posted = route.request().postData() ?? ''; await route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<p>原生提交完成</p>' }); });
    await page.getByRole('button', { name: '原生导航提交' }).click(); await expect(page.getByText('原生提交完成')).toBeVisible(); expect(posted).toBe('native=%E4%BF%9D%E7%95%99');
  });
});
for (const device of formDevices) test.describe(device.name, () => {
  test.use({ viewport: { width: device.width, height: device.height }, hasTouch: device.touch, isMobile: device.touch });
  test('Form四组例子' + device.name, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); await page.goto('/form'); await checkFormExampleLayout(page, 'Form', device.width, device.touch);
    const name = page.getByLabel('报告名称', { exact: true }); if (device.touch) await name.tap(); await name.fill('每月报告'); await page.getByRole('button', { name: '保存报告' }).click(); await expect(page.getByRole('status')).toHaveText('{"title":"每月报告","formats":["csv","json"],"intent":"save"}');
    await page.getByRole('button', { name: '检查报告' }).click(); await page.getByRole('link', { name: '标题至少4个字符' }).click(); const title = page.getByLabel('待检查标题'); await expect(title).toBeFocused(); await title.fill('每周分析报告'); await page.getByRole('button', { name: '检查报告' }).click(); await expect(page.getByTestId('form-errors')).toHaveText('没有待处理错误');
    await page.getByRole('button', { name: '发送保存意图' }).click(); await expect(page.getByTestId('form-confirmation')).toHaveText('等待确认'); await expect(page.getByLabel('确认备注')).toBeEditable(); await page.getByRole('button', { name: '确认完成' }).click(); await expect(page.getByTestId('form-confirmation')).toHaveText('已确认保存');
    await page.getByLabel('报告附件').setInputFiles({ name: 'demo.txt', mimeType: 'text/plain', buffer: Buffer.from('demo') }); await page.getByRole('button', { name: '检查附件' }).click(); await expect(page.getByTestId('form-files')).toHaveText('{"tags":["research","weekly"],"files":[{"name":"demo.txt","size":4}]}'); await page.getByRole('button', { name: '清空附件' }).click(); expect(await page.getByLabel('报告附件').evaluate(element => (element as HTMLInputElement).files!.length)).toBe(0); expect(errors).toEqual([]);
  });
});
