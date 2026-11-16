import { test, expect } from '@playwright/test';

test.describe('PasswordInput 原生组合', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true'); });

  test('根与输入引用、名称、属性、原生表单及一次 change', async ({ page }) => {
    const input = page.getByLabel('原生口令', { exact: true });
    await expect(input).toHaveAttribute('type', 'password'); await expect(input).toHaveAttribute('autocomplete', 'current-password');
    await expect(input).toHaveAttribute('form', 'password-native-form'); await expect(input).toHaveAccessibleDescription('仅用于本地测试');
    await expect(input.locator('..')).toHaveClass(/consumer-password/);
    const reveal = page.getByRole('button', { name: '显示原生口令', exact: true }); await expect(reveal).toHaveAttribute('aria-controls', 'native-password'); await expect(reveal).toHaveAttribute('type', 'button');
    await page.getByRole('button', { name: '读取口令引用' }).click(); await expect(input).toBeFocused(); await expect(page.getByTestId('password-result')).toHaveText('DIV:INPUT:password');
    await input.fill('changed-demo'); await expect(page.getByTestId('password-changes')).toHaveText('1'); await expect(page.getByTestId('password-result')).toHaveText('INPUT:12');
    await reveal.click(); await expect(page.getByTestId('password-result')).toHaveText('INPUT:12'); await expect(page.getByTestId('password-changes')).toHaveText('1');
    await page.getByRole('button', { name: '提交口令表单' }).click(); await expect(page.getByTestId('password-result')).toHaveText('已提交:12:false');
  });

  test('显隐保留双向选区、原生值与指针焦点，键盘按钮不被夺焦点', async ({ page }) => {
    const input = page.getByLabel('原生口令', { exact: true }), reveal = page.getByRole('button', { name: '显示原生口令', exact: true });
    await input.focus(); await input.evaluate(element => (element as HTMLInputElement).setSelectionRange(2, 7, 'backward'));
    await reveal.click(); await expect(input).toHaveAttribute('type', 'text'); await expect(input).toHaveValue('demo-12345'); await expect(input).toBeFocused(); await expect(reveal).toHaveAttribute('aria-pressed', 'true');
    expect(await input.evaluate(element => { const input = element as HTMLInputElement; return [input.selectionStart, input.selectionEnd, input.selectionDirection]; })).toEqual([2, 7, 'backward']);
    await page.keyboard.insertText('X'); await expect(input).toHaveValue('deX345');
    await reveal.focus(); await reveal.press('Space'); await expect(input).toHaveAttribute('type', 'password'); await expect(reveal).toBeFocused();
    await reveal.press('Enter'); await expect(input).toHaveAttribute('type', 'text'); await expect(reveal).toBeFocused();
    await expect(page.getByTestId('password-toggles')).toHaveText('3');
  });

  test('原生 required/reset/取消重置，显隐独立于表单值', async ({ page }) => {
    const input = page.getByLabel('原生口令', { exact: true }), reveal = page.getByRole('button', { name: '显示原生口令', exact: true });
    await input.fill(''); await page.getByRole('button', { name: '提交口令表单' }).click(); await expect(page.getByTestId('password-result')).toHaveText('口令无效');
    await input.fill('changed-demo'); await reveal.click(); const count = await page.getByTestId('password-changes').textContent();
    await page.getByRole('button', { name: '重置口令表单' }).click(); await expect(input).toHaveValue('demo-12345'); await expect(input).toHaveAttribute('type', 'text'); await expect(page.getByTestId('password-changes')).toHaveText(count!);
    await input.fill('cancelled-demo'); await page.getByRole('checkbox', { name: '取消口令重置' }).check(); await page.getByRole('button', { name: '重置口令表单' }).click(); await expect(input).toHaveValue('cancelled-demo');
  });

  test('受控值/显隐与外部切换、宿主 reset、拒绝变更', async ({ page }) => {
    const input = page.getByLabel('受控口令', { exact: true }); await input.fill('controlled-next'); await page.getByRole('button', { name: '显示受控口令', exact: true }).click(); await expect(input).toHaveAttribute('type', 'text');
    await input.focus(); await input.evaluate(element => (element as HTMLInputElement).setSelectionRange(3, 8));
    const external = page.getByRole('button', { name: '外部切换口令显隐' }); await external.click(); await expect(input).toHaveAttribute('type', 'password'); await expect.poll(() => input.evaluate(element => [(element as HTMLInputElement).selectionStart, (element as HTMLInputElement).selectionEnd])).toEqual([3, 8]); await expect(external).toBeFocused();
    await page.getByRole('button', { name: '重置受控口令' }).click(); await expect(input).toHaveValue('controlled-demo'); await expect(input).toHaveAttribute('type', 'password');
    const refused = page.getByLabel('拒绝口令', { exact: true }); await refused.fill('request'); await expect(refused).toHaveValue('fixed-demo'); await expect(page.getByTestId('password-result')).toHaveText('拒绝值请求');
    await page.getByRole('button', { name: '请求显示拒绝口令' }).click(); await expect(refused).toHaveAttribute('type', 'password'); await expect(page.getByTestId('password-result')).toHaveText('拒绝显隐请求');
  });

  test('禁用与 fieldset 抑制显隐，只读仍可核对', async ({ page }) => {
    await expect(page.getByLabel('禁用口令输入', { exact: true })).toBeDisabled(); await expect(page.getByRole('button', { name: '显示禁用输入', exact: true })).toBeDisabled();
    await expect(page.getByLabel('字段组口令', { exact: true })).toBeDisabled(); const grouped = page.getByRole('button', { name: '显示字段组口令', exact: true }); await expect(grouped).toBeDisabled(); await grouped.evaluate(element => (element as HTMLButtonElement).click()); await expect(grouped).toHaveAttribute('aria-pressed', 'false');
    const readonly = page.getByLabel('只读口令输入', { exact: true }); await expect(readonly).not.toBeEditable(); await page.getByRole('button', { name: '显示只读输入', exact: true }).click(); await expect(readonly).toHaveAttribute('type', 'text'); await expect(readonly).toHaveValue('readonly-demo');
  });

  test('部位样式/变量隔离、尺寸、深色及逻辑方向', async ({ page }) => {
    for (const [size, pixels] of [['sm', 32], ['md', 40], ['lg', 48]] as const) {
      await expect(page.getByLabel('消费口令尺寸' + size, { exact: true })).toHaveCSS('min-height', pixels + 'px'); await expect(page.getByRole('button', { name: '显示消费' + size, exact: true })).toHaveCSS('min-height', pixels + 'px');
    }
    const local = page.getByLabel('局部口令输入', { exact: true }); await expect(local).toHaveClass(/custom-password-input/); await expect(local).toHaveCSS('color', 'rgb(128, 0, 128)'); await expect(local).toHaveCSS('border-radius', '6px'); await expect(local.locator('..')).toHaveCSS('gap', '12px');
    await expect(page.getByRole('button', { name: '显示局部输入', exact: true })).toHaveClass(/custom-password-reveal/);
    const separate = page.getByLabel('独立口令输入', { exact: true }); await expect(separate).toHaveCSS('color', 'rgb(15, 23, 42)'); await expect(separate.locator('..')).toHaveCSS('gap', '8px');
    await expect(page.getByLabel('深色口令输入', { exact: true })).toHaveCSS('background-color', 'rgb(30, 41, 59)'); await expect(page.getByLabel('无效口令输入', { exact: true })).toHaveAccessibleDescription('请检查口令');
    const rtl = (await page.getByLabel('反向口令输入', { exact: true }).boundingBox())!, rtlButton = (await page.getByRole('button', { name: '显示反向输入', exact: true }).boundingBox())!; expect(rtlButton.x + rtlButton.width).toBeLessThanOrEqual(rtl.x);
    const start = (await page.getByLabel('起始按钮口令', { exact: true }).boundingBox())!, startButton = (await page.getByRole('button', { name: '显示起始输入', exact: true }).boundingBox())!; expect(startButton.x + startButton.width).toBeLessThanOrEqual(start.x);
    expect((await page.getByLabel('窄口令输入', { exact: true }).locator('..').boundingBox())!.width).toBeLessThanOrEqual(140);
  });

  test('高对比下保留原生键盘、焦点与显隐状态', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' }); const reveal = page.getByRole('button', { name: '显示原生口令', exact: true }); await reveal.focus(); await reveal.press('Space'); await expect(reveal).toHaveCSS('outline-style', 'solid'); await expect(reveal).toHaveAttribute('aria-pressed', 'true');
  });
});

for (const device of [
  { name: 'PC', width: 1280, height: 900, touch: false }, { name: '移动端', width: 390, height: 844, touch: true },
  { name: 'PAD竖屏', width: 820, height: 1180, touch: true }, { name: 'PAD横屏', width: 1180, height: 820, touch: true },
]) {
  test.describe(device.name, () => {
    test.use({ viewport: { width: device.width, height: device.height }, hasTouch: device.touch, isMobile: device.touch });
    test(`PasswordInput 四组 Select 风格例子 ${device.name}`, async ({ page }) => {
      const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      await page.goto('/password-input'); await expect(page.locator('.example-comparison')).toHaveCount(4);
      for (const comparison of await page.locator('.example-comparison').all()) {
        const code = comparison.locator('.example-source'), preview = comparison.locator('.example-preview'); await expect(code).toContainText('<PasswordInput'); const a = (await code.boundingBox())!, b = (await preview.boundingBox())!;
        if (device.width > 760) { expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1); } else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
      }
      const password = page.getByLabel('演示密码', { exact: true }); await password.fill('example-demo'); const reveal = page.getByRole('button', { name: '显示演示密码', exact: true });
      if (device.touch) await reveal.tap(); else await reveal.click(); await expect(password).toHaveAttribute('type', 'text'); await expect(password).toBeFocused();
      await page.getByRole('button', { name: '确认凭据' }).click(); await expect(page.getByRole('status')).toHaveText('已确认演示凭据'); await page.getByRole('button', { name: '清空输入' }).click(); await expect(password).toHaveValue('');
      const controlled = page.getByLabel('确认密码', { exact: true }); await controlled.fill('confirm-demo'); await page.getByRole('button', { name: '显示确认密码', exact: true }).click(); await expect(controlled).toHaveAttribute('type', 'text'); await page.getByRole('button', { name: '重新遮盖' }).click(); await expect(controlled).toHaveAttribute('type', 'password'); await expect(page.getByTestId('password-example-length')).toHaveText('已输入12个字符');
      await page.getByRole('button', { name: '选择中间片段' }).click(); const editing = page.getByLabel('编辑演示口令', { exact: true }); await page.getByRole('button', { name: '显示编辑口令', exact: true }).click(); expect(await editing.evaluate(element => [(element as HTMLInputElement).selectionStart, (element as HTMLInputElement).selectionEnd])).toEqual([5, 9]);
      await page.getByRole('button', { name: '显示只读口令', exact: true }).click(); await expect(page.getByLabel('只读口令', { exact: true })).toHaveAttribute('type', 'text'); await expect(page.getByRole('button', { name: '显示禁用口令', exact: true })).toBeDisabled();
      if (device.touch) for (const control of await page.locator('.bu-password-input input,.bu-password-input button').all()) expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); expect(errors).toEqual([]);
    });
  });
}
