import { test, expect } from '@playwright/test';
import { formDevices, checkFormExampleLayout } from './form-example-devices.js';

test.describe('NumberInput精确业务值与草稿', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
    await page.addStyleTag({ content: 'main > :not([aria-label="NumberInput消费"]) {display:none}' });
  });
  test('ref与原生属性、草稿不进入FormData、Enter确认后只提交一次', async ({ page }) => {
    const input = page.getByRole('textbox', { name: '原生数量', exact: true });
    await expect(input).toHaveAttribute('type', 'text'); await expect(input).toHaveAttribute('inputmode', 'decimal'); await expect(input).not.toHaveAttribute('name'); await expect(input).toHaveAccessibleDescription('确认后提交精确值');
    await page.getByRole('button', { name: '读取数值引用' }).click(); await expect(input).toBeFocused(); await expect(page.getByTestId('number-result')).toHaveText('DIV:text');
    await input.fill('2.35'); await expect(input).toHaveValue('2.35'); await expect(page.getByTestId('number-changes')).toHaveText('0');
    expect(await input.evaluate(element => new FormData((element as HTMLInputElement).form!).get('quantity'))).toBe('1.25');
    expect(await input.evaluate(element => (element as HTMLInputElement).validity.customError)).toBe(true);
    await input.press('Enter'); await expect(page.getByTestId('number-changes')).toHaveText('1');
    await expect(page.getByTestId('number-result')).toHaveText('{"quantity":"2.35","readonly":"3.25"}');
    await input.press('Enter'); await expect(page.getByTestId('number-changes')).toHaveText('1');
  });
  test('负号、小数点、指数和范围无效草稿保留，Escape撤销，不静默改零', async ({ page }) => {
    const input = page.getByLabel('原生数量', { exact: true });
    for (const [text, reason] of [['-', 'syntax'], ['.', 'syntax'], ['1e3', 'syntax'], ['10.05', 'max'], ['-10.05', 'min'], ['1.23', 'step'], ['', 'required']]) {
      await input.fill(text!); await input.press('Enter'); await expect(input).toHaveValue(text!); await expect(page.getByTestId('number-result')).toHaveText('无效:' + reason + ':' + text);
      await expect(page.getByTestId('number-changes')).toHaveText('0'); await input.press('Escape'); await expect(input).toHaveValue('1.25');
    }
  });
  test('大整数精确步进，正负非格点方向、空值与边界', async ({ page }) => {
    const large = page.getByLabel('大整数数值'); await large.focus(); await large.press('ArrowUp'); await expect(large).toHaveValue('9007199254740993.11');
    await page.getByRole('button', { name: '减少大整数', exact: true }).click(); await expect(large).toHaveValue('9007199254740993.1');
    const offgrid = page.getByLabel('非格点数值'); await offgrid.focus(); await offgrid.press('ArrowDown'); await expect(offgrid).toHaveValue('1.2');
    await offgrid.fill('1.3'); await page.getByRole('button', { name: '提高到格点', exact: true }).click(); await expect(offgrid).toHaveValue('1.4');
    const empty = page.getByLabel('空范围数值'); await page.getByRole('button', { name: '增加空范围', exact: true }).click(); await expect(empty).toHaveValue('1.1'); await expect(page.getByRole('button', { name: '减少空范围', exact: true })).toBeDisabled();
    await page.getByRole('button', { name: '增加空范围', exact: true }).click(); await expect(empty).toHaveValue('1.3'); await expect(page.getByRole('button', { name: '增加空范围', exact: true })).toBeDisabled();
  });
  test('受控接受/拒绝和外部更新，拒绝不能清除旧值约束', async ({ page }) => {
    const input = page.getByLabel('受控数值', { exact: true }); await input.fill('3.20'); await input.press('Tab'); await expect(input).toHaveValue('3.20');
    await page.getByRole('button', { name: '清空受控数值' }).click(); await expect(input).toHaveValue(''); await page.getByRole('button', { name: '恢复受控数值' }).click(); await expect(input).toHaveValue('2.50');
    const refused = page.getByLabel('拒绝数值请求'); await refused.fill('3.10'); await refused.press('Tab'); await expect(refused).toHaveValue('2.00'); await expect(page.getByTestId('number-result')).toHaveText('请求:3.10');
    const outside = page.getByLabel('拒绝越界数值'); await outside.focus(); await outside.press('ArrowUp'); await expect(outside).toHaveValue('-1'); expect(await outside.evaluate(element => (element as HTMLInputElement).validity.customError)).toBe(true);
  });
  test('显示分组和精确舍入仅在失焦，隐藏值与再次编辑保留完整精度', async ({ page }) => {
    const input = page.getByLabel('格式化数值'); await expect(input).toHaveValue('12,345.68'); await input.focus(); await expect(input).toHaveValue('12345.6789');
    await input.fill('-.005'); await input.press('Tab'); await expect(input).toHaveValue('-0.01');
    await expect(input.locator('..').locator('input[type="hidden"]')).toHaveValue('-0.005'); await input.focus(); await expect(input).toHaveValue('-0.005');
    await input.fill(''); await input.press('Tab'); await expect(input).toHaveValue(''); await expect(page.getByTestId('number-result')).toHaveText('格式原值:null');
  });
  test('外部form reset、取消reset与新defaultValue，不发业务变更', async ({ page }) => {
    const input = page.getByLabel('原生数量', { exact: true }); await input.fill('3.25'); await input.press('Tab'); await expect(page.getByTestId('number-changes')).toHaveText('1');
    await page.getByRole('checkbox', { name: '取消数值重置' }).check(); await page.getByRole('button', { name: '重置数值表单' }).click(); await expect(input).toHaveValue('3.25');
    await page.getByRole('checkbox', { name: '取消数值重置' }).uncheck(); await page.getByRole('button', { name: '重置数值表单' }).click(); await expect(input).toHaveValue('1.25');
    await page.getByRole('button', { name: '更换数值默认值' }).click(); await expect(input).toHaveValue('1.25'); await page.getByRole('button', { name: '重置数值表单' }).click(); await expect(input).toHaveValue('2.00'); await expect(page.getByTestId('number-changes')).toHaveText('1');
  });
  test('IME与229不确认草稿或步进，组合结束后可继续编辑', async ({ page }) => {
    const input = page.getByLabel('原生数量', { exact: true }); await input.focus(); await input.dispatchEvent('compositionstart'); await input.fill('-'); await input.press('Enter'); await input.press('ArrowUp'); await expect(input).toHaveValue('-'); await expect(page.getByTestId('number-result')).toHaveText('');
    await input.dispatchEvent('compositionend', { data: '-' }); await input.dispatchEvent('keydown', { key: 'Enter', keyCode: 229 }); await expect(page.getByTestId('number-changes')).toHaveText('0');
    await input.fill('2.50'); await input.press('Enter'); await expect(page.getByTestId('number-changes')).toHaveText('1');
  });
  test('失焦后结束的组合输入确认最新草稿，只读越界不拦截原生Enter', async ({ page }) => {
    const input = page.getByLabel('原生数量', { exact: true }); await input.focus(); await input.dispatchEvent('compositionstart'); await input.fill('2.50');
    await input.evaluate(element => { (element as HTMLInputElement).blur(); element.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '2.50' })); });
    await expect(page.getByTestId('number-changes')).toHaveText('1'); await expect(input).toHaveValue('2.50');
    const readonly = page.getByLabel('只读越界数值'); await readonly.focus(); await readonly.press('Enter'); await expect(page.getByTestId('number-result')).toHaveText('只读提交:-1');
  });
  test('只读/禁用/fieldset、实例部位、RTL与窄容器/高对比焦点', async ({ page }) => {
    await expect(page.getByLabel('只读数值')).not.toBeEditable(); await expect(page.getByLabel('禁用数值')).toBeDisabled(); await expect(page.getByLabel('字段组数值')).toBeDisabled();
    for (const button of await page.getByLabel('字段组数值').locator('..').getByRole('button').all()) await expect(button).toBeDisabled();
    const local = page.getByLabel('局部数值'); await expect(local).toHaveCSS('color', 'rgb(128, 0, 128)'); await expect(local.locator('..')).toHaveCSS('gap', '16px'); await expect(page.getByLabel('独立数值').locator('..')).toHaveCSS('gap', '8px');
    await expect(page.getByLabel('深色数值')).toHaveCSS('background-color', 'rgb(30, 41, 59)'); await expect(page.getByLabel('反向数值')).toHaveCSS('direction', 'rtl'); expect((await page.getByLabel('窄数值').locator('..').boundingBox())!.width).toBeLessThanOrEqual(180);
    await page.emulateMedia({ forcedColors: 'active' }); const native = page.getByLabel('原生数量', { exact: true }); await native.focus(); await native.press('ArrowUp'); await expect(native).toHaveCSS('outline-style', 'solid');
  });
});

for (const device of formDevices) test.describe(device.name, () => {
  test.use({ viewport: { width: device.width, height: device.height }, hasTouch: device.touch, isMobile: device.touch });
  test('NumberInput四组例子' + device.name, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
    await page.goto('/number-input'); await checkFormExampleLayout(page, 'NumberInput', device.width, device.touch);
    const quantity = page.getByLabel('报告数量', { exact: true }); if (device.touch) await quantity.tap(); await quantity.fill('5'); await page.getByRole('button', { name: '应用数量' }).click(); await expect(page.getByRole('status')).toHaveText('数量：5'); await page.getByRole('button', { name: '恢复数量' }).click(); await expect(quantity).toHaveValue('3');
    await page.getByRole('button', { name: '增加精确量' }).click(); await expect(page.getByTestId('number-precise')).toHaveText('9007199254740993.11'); await page.getByRole('button', { name: '恢复精确量' }).click();
    const amount = page.getByLabel('演示金额'); await amount.fill('-'); await amount.press('Tab'); await expect(amount).toHaveValue('-'); await expect(page.getByTestId('number-draft')).toHaveText('草稿：请修正：-'); await amount.focus(); await amount.press('Escape'); await amount.press('Tab'); await expect(amount).toHaveValue('12,345.68');
    await page.getByRole('button', { name: '清空金额' }).click(); await expect(page.getByTestId('number-amount')).toHaveText('确认值：空值'); await expect(page.getByLabel('只读数量')).not.toBeEditable(); await expect(page.getByLabel('禁用数量')).toBeDisabled(); expect(errors).toEqual([]);
  });
});
