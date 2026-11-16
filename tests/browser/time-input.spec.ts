import { test, expect } from '@playwright/test';
import { formDevices, checkFormExampleLayout } from './form-example-devices.js';

test.describe('TimeInput原生时间', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true'); await page.addStyleTag({ content: 'main > :not([aria-label="TimeInput消费"]) {display:none}' }); });
  test('原生ref/事件和外部form、required/范围/步长', async ({ page }) => {
    const input = page.getByLabel('原生时刻', { exact: true }); await page.getByRole('button', { name: '读取时间引用' }).click(); await expect(input).toBeFocused(); await expect(page.getByTestId('time-result')).toHaveText('time'); await expect(input).toHaveAccessibleDescription('无日期或时区转换');
    await input.fill('10:22:32'); await expect(page.getByTestId('time-result')).toHaveText('INPUT:10:22:32'); await expect(page.getByTestId('time-changes')).toHaveText('1'); await page.getByRole('button', { name: '提交时间表单' }).click(); await expect(page.getByTestId('time-result')).toHaveText('{"time":"10:22:32"}');
    for (const [value, flag] of [['', 'valueMissing'], ['09:59:58', 'rangeUnderflow'], ['11:00:02', 'rangeOverflow'], ['10:20:31', 'stepMismatch']] as const) { await input.fill(value); expect(await input.evaluate((element, key) => (element as HTMLInputElement).validity[key], flag)).toBe(true); }
  });
  test('原生reset与取消，受控接受/拒绝和只读禁用', async ({ page }) => {
    const input = page.getByLabel('原生时刻', { exact: true }); await input.fill('10:22:32'); await page.getByRole('checkbox', { name: '取消时间重置' }).check(); await page.getByRole('button', { name: '重置时间表单' }).click(); await expect(input).toHaveValue('10:22:32'); await page.getByRole('checkbox', { name: '取消时间重置' }).uncheck(); await page.getByRole('button', { name: '重置时间表单' }).click(); await expect(input).toHaveValue('10:20:30'); await expect(page.getByTestId('time-changes')).toHaveText('1');
    const controlled = page.getByLabel('受控时刻', { exact: true }); await controlled.fill('11:12:13'); await expect(controlled).toHaveValue('11:12:13'); await page.getByRole('button', { name: '清空受控时刻' }).click(); await expect(controlled).toHaveValue('');
    const refused = page.getByLabel('拒绝时刻请求'); await refused.fill('10:30'); await expect(refused).toHaveValue('09:30'); await expect(page.getByLabel('只读时刻')).not.toBeEditable(); await expect(page.getByLabel('字段组时刻')).toBeDisabled(); await expect(page.getByLabel('禁用时刻')).toBeDisabled();
  });
  test('跨午夜与原生对照，外观隔离、方向和高对比', async ({ page }) => {
    const overnight = page.getByLabel('夜间范围时刻'); for (const [value, valid] of [['03:00', true], ['23:00', true], ['12:00', false]] as const) { await overnight.fill(value); expect(await overnight.evaluate(element => (element as HTMLInputElement).validity.valid)).toBe(valid); }
    const local = page.getByLabel('局部时刻'); await expect(local).toHaveCSS('color', 'rgb(128, 0, 128)'); await page.mouse.move(0, 0); await local.hover({ position: { x: 8, y: 8 } }); await expect(local).toHaveCSS('background-color', 'rgb(237, 233, 254)');
    await expect(page.getByLabel('独立时刻')).toHaveCSS('color', 'rgb(15, 23, 42)'); await expect(page.getByLabel('深色时刻')).toHaveCSS('background-color', 'rgb(30, 41, 59)'); await expect(page.getByLabel('无效时刻')).toHaveAccessibleDescription('请检查时刻');
    await expect(page.getByLabel('原生尺寸时刻')).toHaveAttribute('size', '12'); await expect(page.getByLabel('原生尺寸时刻')).toHaveCSS('min-height', '32px'); expect((await page.getByLabel('窄时刻').boundingBox())!.width).toBeLessThanOrEqual(140);
    const rtl = page.getByLabel('反向时刻'); const reference = await rtl.evaluate(element => { const input = document.createElement('input'); input.type = 'time'; element.parentElement!.append(input); const direction = getComputedStyle(input).direction; input.remove(); return direction; }); await expect(rtl).toHaveCSS('direction', reference);
    await page.emulateMedia({ forcedColors: 'active' }); await overnight.focus(); await overnight.press('ArrowUp'); await expect(overnight).toHaveCSS('appearance', 'auto'); await expect(overnight).toHaveCSS('outline-style', 'solid');
  });
});
for (const device of formDevices) test.describe(device.name, () => {
  test.use({ viewport: { width: device.width, height: device.height }, hasTouch: device.touch, isMobile: device.touch });
  test('TimeInput四组例子' + device.name, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); await page.goto('/time-input'); await checkFormExampleLayout(page, 'TimeInput', device.width, device.touch);
    const time = page.getByLabel('发送时间', { exact: true }); if (device.touch) { await time.tap(); await page.keyboard.press('Escape'); } await time.fill('10:35'); await page.getByRole('button', { name: '应用时间' }).click(); await expect(page.getByRole('status')).toHaveText('发送时间：10:35'); await page.getByRole('button', { name: '恢复时间' }).click(); await expect(time).toHaveValue('09:30');
    await page.getByLabel('秒级时刻').fill('10:20:31'); await expect(page.getByTestId('time-seconds')).toHaveText('10:20:31'); await page.getByRole('button', { name: '清空时刻' }).click(); await expect(page.getByTestId('time-seconds')).toHaveText('未选择');
    const night = page.getByLabel('夜间时刻'); await night.fill('03:00'); await page.getByRole('button', { name: '确认夜间时刻' }).click(); await expect(page.getByTestId('time-overnight')).toHaveText('夜间时刻：03:00'); await night.fill('12:00'); await page.getByRole('button', { name: '确认夜间时刻' }).click(); await expect(page.getByTestId('time-overnight')).toHaveText('请选择22:00至次日06:00'); await expect(page.getByLabel('只读时间')).not.toBeEditable(); await expect(page.getByLabel('禁用时间')).toBeDisabled(); expect(errors).toEqual([]);
  });
});
