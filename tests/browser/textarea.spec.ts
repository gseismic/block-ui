import { test, expect } from '@playwright/test';

test.describe('Textarea 原生输入与可选自动高度', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/fixture'); });

  test('原生表单、长度校验、ref选区与受控换行', async ({ page }) => {
    const native = page.getByRole('textbox', { name: '报告原文', exact: true });
    await expect(native).toHaveAttribute('rows', '3'); await expect(native).toHaveCSS('resize', 'vertical');
    await native.fill('报告\n说明'); await page.getByRole('button', { name: '提交多行表单', exact: true }).click();
    await expect(page.getByTestId('textarea-result')).toHaveText('报告\n说明');
    await page.getByRole('button', { name: '读取多行引用与选区' }).click(); await expect(native).toBeFocused();
    expect(await native.evaluate(element => [(element as HTMLTextAreaElement).selectionStart, (element as HTMLTextAreaElement).selectionEnd])).toEqual([1, 3]);
    await expect(page.getByTestId('textarea-result')).toHaveText('TEXTAREA');
    await native.fill(''); expect(await native.evaluate(element => (element as HTMLTextAreaElement).validity.valueMissing)).toBe(true);
    await native.pressSequentially('123456789012345'); await expect(native).toHaveValue('123456789012');
    await page.getByRole('button', { name: '重置多行表单' }).click(); await expect(native).toHaveValue('第一行\n第二行');
    const controlled = page.getByRole('textbox', { name: '受控原文', exact: true }); await controlled.fill('中文\n续行'); await expect(page.getByTestId('textarea-draft')).toHaveText('中文\n续行');
    await controlled.dispatchEvent('compositionstart', { data: '' }); await expect(page.getByTestId('textarea-result')).toHaveText('composition-start');
    await controlled.dispatchEvent('compositionend', { data: '中文' }); await expect(page.getByTestId('textarea-result')).toHaveText('composition-end'); await expect(controlled).toHaveValue('中文\n续行');
    await page.getByRole('button', { name: '更新受控原文' }).click(); await expect(controlled).toHaveValue('宿主更新\n新行');
    await expect(page.getByRole('textbox', { name: '只读原文', exact: true })).toHaveAttribute('readonly', '');
    await expect(page.getByRole('textbox', { name: '禁用原文', exact: true })).toBeDisabled(); await expect(page.getByRole('textbox', { name: '字段组原文', exact: true })).toBeDisabled();
  });

  test('自动高度增长、收缩、封顶滚动与宿主值更新', async ({ page }) => {
    const auto = page.getByRole('textbox', { name: '自动原文', exact: true }); await expect(auto).toHaveCSS('height', '66px'); await expect(auto).toHaveCSS('resize', 'none');
    await auto.fill('一\n二\n三\n四'); await expect(auto).toHaveCSS('height', '114px');
    await auto.fill(Array.from({ length: 12 }, (_, index) => `第${index}行`).join('\n')); await expect(auto).toHaveCSS('height', '138px');
    expect(await auto.evaluate(element => element.scrollHeight > element.clientHeight)).toBe(true); await auto.evaluate(element => { element.scrollTop = element.scrollHeight; });
    expect(await auto.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
    await auto.fill('短'); await expect(auto).toHaveCSS('height', '66px');
    await page.getByRole('button', { name: '程序更新自动原文' }).click(); await expect(auto).toHaveCSS('height', '114px'); await expect(auto).toHaveValue('宿主更新\n第二行\n第三行\n第四行');
  });

  test('ResizeObserver随容器宽度重排，字体事件重测且不改选区', async ({ page }) => {
    const auto = page.getByRole('textbox', { name: '自动原文', exact: true });
    await auto.fill('alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu');
    const wide = (await auto.boundingBox())!.height;
    await page.getByRole('button', { name: '切换多行容器宽度' }).click(); await expect.poll(async () => (await auto.boundingBox())!.height).toBeGreaterThan(wide);
    await auto.fill('一\n二\n三'); await auto.evaluate(element => { const input = element as HTMLTextAreaElement; input.focus(); input.setSelectionRange(1, 3); input.style.fontSize = '20px'; input.style.lineHeight = '30px'; document.fonts.dispatchEvent(new Event('loadingdone')); });
    await expect(auto).toHaveCSS('height', '108px'); expect(await auto.evaluate(element => [(element as HTMLTextAreaElement).selectionStart, (element as HTMLTextAreaElement).selectionEnd])).toEqual([1, 3]);
  });

  test('空值占位、normal行高、content-box与行数归一化', async ({ page }) => {
    const placeholder = page.getByRole('textbox', { name: '占位自动原文' }); await expect(placeholder).toHaveValue(''); await expect(placeholder).toHaveCSS('height', '114px');
    await placeholder.fill('短'); await expect(placeholder).toHaveCSS('height', '66px'); await placeholder.fill(''); await expect(placeholder).toHaveCSS('height', '114px');
    const normal = page.getByRole('textbox', { name: '自然行高原文' }); const three = (await normal.boundingBox())!.height;
    await normal.fill('短'); await expect.poll(async () => (await normal.boundingBox())!.height).toBeLessThan(three);
    const content = page.getByRole('textbox', { name: '内容盒原文' }); await expect(content).toHaveCSS('height', '72px'); expect((await content.boundingBox())!.height).toBe(96);
    await expect(page.getByRole('textbox', { name: '反向行数原文' })).toHaveCSS('height', '114px');
    await expect(page.getByRole('textbox', { name: '非法行数原文' })).toHaveAttribute('rows', '3');
  });

  test('外部表单重置恢复高度，React取消reset保留内容与尺寸', async ({ page }) => {
    const external = page.getByRole('textbox', { name: '外部表单原文' }); await external.fill('一\n二\n三\n四'); await expect(external).toHaveCSS('height', '114px');
    await page.getByRole('button', { name: '重置多行表单' }).click(); await expect(external).toHaveValue('默认'); await expect(external).toHaveCSS('height', '66px');
    await external.fill('一\n二\n三\n四'); await page.getByRole('checkbox', { name: '取消多行重置' }).check();
    await page.getByRole('button', { name: '重置多行表单' }).click(); await expect(external).toHaveValue('一\n二\n三\n四'); await expect(external).toHaveCSS('height', '114px');
    await expect(page.getByRole('textbox', { name: '受控原文', exact: true })).toHaveValue('初稿');
  });

  test('手动style优先，关闭与卸载清理探针和自动高度', async ({ page }) => {
    const probes = page.locator('[data-bu-textarea-measure]'), initial = await probes.count(); expect(initial).toBeGreaterThan(0);
    const toggle = page.getByRole('textbox', { name: '可卸载原文' }); await expect(toggle).toHaveCSS('height', '114px');
    await page.getByRole('button', { name: '开关手动高度' }).click(); await expect(toggle).toHaveCSS('height', '90px'); await expect(probes).toHaveCount(initial - 1);
    await page.getByRole('button', { name: '开关手动高度' }).click(); await expect(toggle).toHaveCSS('height', '114px'); await expect(probes).toHaveCount(initial);
    await page.getByRole('button', { name: '开关自动高度' }).click(); await expect(toggle).not.toHaveAttribute('data-autosize'); expect(await toggle.evaluate(element => (element as HTMLElement).style.height)).toBe(''); await expect(probes).toHaveCount(initial - 1);
    await page.getByRole('button', { name: '开关自动高度' }).click(); await expect(toggle).toHaveCSS('height', '114px'); await expect(probes).toHaveCount(initial);
    await page.getByRole('button', { name: '装卸自动原文' }).click(); await expect(toggle).toHaveCount(0); await expect(probes).toHaveCount(initial - 1);
    await page.evaluate(() => { document.fonts.dispatchEvent(new Event('loadingdone')); window.dispatchEvent(new Event('resize')); }); await expect(probes).toHaveCount(initial - 1);
    const manual = page.getByRole('textbox', { name: '手动缩放原文' }); await expect(manual).toHaveCSS('height', '100px'); await expect(manual).toHaveCSS('resize', 'both'); await expect(manual).not.toHaveAttribute('data-autosize');
  });

  test('无ResizeObserver时仍可输入和随窗口重测', async ({ page }) => {
    await page.addInitScript(() => { Object.defineProperty(window, 'ResizeObserver', { value: undefined, configurable: true }); }); await page.reload();
    const auto = page.getByRole('textbox', { name: '自动原文', exact: true }); await auto.fill('alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu'); const wide = (await auto.boundingBox())!.height;
    await page.getByTestId('textarea-width').evaluate(element => { element.style.width = '180px'; window.dispatchEvent(new Event('resize')); });
    await expect.poll(async () => (await auto.boundingBox())!.height).toBeGreaterThan(wide); await auto.fill('短'); await expect(auto).toHaveCSS('height', '66px');
  });

  test('原生ARIA、外观、实例隔离、主题与焦点', async ({ page }) => {
    const invalid = page.getByRole('textbox', { name: '错误原文' }); await expect(invalid).toHaveAttribute('aria-invalid', 'true'); await expect(invalid).toHaveAccessibleDescription('请核对说明'); await expect(invalid).toHaveCSS('border-top-color', 'rgb(185, 28, 28)');
    await expect(page.getByRole('textbox', { name: '显式有效原文' })).toHaveAttribute('aria-invalid', 'false');
    await expect(page.getByRole('textbox', { name: '填充原文' })).toHaveCSS('background-color', 'rgb(241, 245, 249)'); await expect(page.getByRole('textbox', { name: '无框原文' })).toHaveCSS('resize', 'none');
    const custom = page.getByRole('textbox', { name: '局部原文' }); await expect(custom).toHaveCSS('background-color', 'rgb(109, 40, 217)'); await expect(custom).toHaveCSS('border-radius', '6px');
    await expect(page.getByRole('textbox', { name: '独立原文' })).toHaveCSS('background-color', 'rgb(255, 255, 255)'); await expect(page.getByRole('textbox', { name: '标准样式原文' })).toHaveCSS('border-radius', '2px');
    await expect(page.getByRole('textbox', { name: '深色原文' })).toHaveCSS('background-color', 'rgb(30, 41, 59)'); await expect(page.getByRole('textbox', { name: '反向原文' })).toHaveCSS('direction', 'rtl');
    await invalid.focus(); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab'); await expect(invalid).toBeFocused(); await expect(invalid).toHaveCSS('outline-style', 'none'); await expect(invalid).toHaveCSS('border-top-color', 'rgb(185, 28, 28)'); await expect(invalid).not.toHaveCSS('box-shadow', 'none');
  });
});

for (const width of [1280, 390]) {
  test(`Textarea 四组代码/UI、表单换行、草稿与自动高度 ${width}`, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 900 }); await page.goto('/textarea');
    const comparisons = page.locator('.example-comparison'); await expect(comparisons).toHaveCount(4);
    for (const comparison of await comparisons.all()) {
      const source = comparison.locator('.example-source'), preview = comparison.locator('.example-preview'); await expect(source).toContainText('<Textarea'); await expect(preview).toBeVisible();
      const a = (await source.boundingBox())!, b = (await preview.boundingBox())!;
      if (width > 760) { expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1); } else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
    }
    const report = page.getByRole('textbox', { name: '报告说明', exact: true }); await report.fill('第一行\n第二行'); await page.getByRole('button', { name: '保存说明', exact: true }).click(); await expect(page.getByRole('status')).toHaveText('已保存：2行说明');
    await page.getByRole('button', { name: '重置说明', exact: true }).click(); await expect(report).toHaveValue('本期收入稳定。');
    await page.getByRole('textbox', { name: '编辑草稿' }).fill('新的草稿'); await expect(page.getByTestId('textarea-example-count')).toHaveText('当前字符数：4');
    const auto = page.getByRole('textbox', { name: '自动高度说明' }), initial = (await auto.boundingBox())!.height;
    await page.getByRole('button', { name: '添加段落' }).click(); await auto.fill('一\n二\n三\n四'); await expect.poll(async () => (await auto.boundingBox())!.height).toBeGreaterThan(initial); await auto.fill(''); await expect.poll(async () => (await auto.boundingBox())!.height).toBe(initial);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); expect(errors).toEqual([]);
  });
}
