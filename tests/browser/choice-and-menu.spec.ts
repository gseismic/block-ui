import { test, expect } from '@playwright/test';

test('Combobox 搜索、IME 保护、业务确认与 required', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/combobox'); const input = page.getByRole('combobox', { name: '选择报告', exact: true });
  await input.fill('季度'); await input.dispatchEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 229, isComposing: true });
  await expect(page.getByTestId('choice-value')).toHaveText('业务值：未选择');
  expect(await input.evaluate((element: HTMLInputElement) => element.checkValidity())).toBe(false);
  await input.press('Enter'); await expect(page.getByTestId('choice-value')).toHaveText('业务值：quarter'); await expect(input).toHaveValue('季度报告');
  await page.getByRole('button', { name: '提交报告选择' }).click(); await expect(page.getByRole('status')).toHaveText('提交结果：quarter');
  await page.getByRole('button', { name: '清空选择报告' }).click(); await expect(page.getByTestId('choice-value')).toHaveText('业务值：未选择'); expect(errors).toEqual([]);
});
test('Combobox 宿主筛选与 reset 恢复默认业务值', async ({ page }) => {
  await page.goto('/combobox'); const input = page.getByRole('combobox', { name: '归档报告', exact: true });
  await input.click(); await input.fill('不会在本地过滤'); await expect(page.getByRole('option')).toHaveCount(3);
  await page.getByRole('option', { name: '季度报告', exact: true }).click(); await expect(input).toHaveValue('季度报告');
  await page.getByRole('button', { name: '重置归档选择' }).click(); await expect(input).toHaveValue('月度报告');
  await page.getByRole('button', { name: '切换宿主候选' }).click(); await expect(input).toHaveValue('month');
});
test('MultiSelect 键盘多选、Tag 回焦、重复字段与 reset', async ({ page }) => {
  await page.goto('/multi-select'); const input = page.getByRole('combobox', { name: '批量报告', exact: true });
  await input.fill('季度'); await input.press('Enter'); await expect(page.getByTestId('multi-value')).toHaveText('已选业务值：month、quarter'); await expect(input).toBeFocused();
  await page.getByLabel('批量报告已选项').getByRole('button', { name: '移除 月度报告', exact: true }).click(); await expect(input).toBeFocused(); await expect(page.getByTestId('multi-value')).toHaveText('已选业务值：quarter');
  await input.press('Escape'); await page.getByRole('button', { name: '更新候选集合' }).click(); await expect(page.getByTestId('multi-value')).toHaveText('已选业务值：quarter');
  const subscription = page.getByRole('combobox', { name: '订阅报告', exact: true }); await subscription.fill('季度'); await subscription.press('Enter'); await subscription.press('Escape');
  await page.getByRole('button', { name: '保存报告订阅' }).click(); await expect(page.getByRole('status')).toHaveText('提交订阅：month、quarter');
  await page.getByRole('button', { name: '恢复默认订阅' }).click(); await page.getByRole('button', { name: '保存报告订阅' }).click(); await expect(page.getByRole('status')).toHaveText('提交订阅：month');
});
test('Menu 方向跳过禁用项、动作/链接与关闭回焦', async ({ page }) => {
  await page.goto('/menu'); const trigger = page.getByRole('button', { name: '报告操作', exact: true }); await trigger.focus(); await trigger.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: '打开报告' })).toBeFocused(); await page.keyboard.press('ArrowDown'); await expect(page.getByRole('menuitem', { name: '阅读帮助' })).toBeFocused();
  await page.keyboard.press('Enter'); await expect(page.getByRole('status')).toHaveText('已选操作：help'); await expect(trigger).toBeFocused(); expect(page.url()).not.toContain('#report-help');
  await trigger.press('ArrowUp'); await expect(page.getByRole('menuitem', { name: '阅读帮助' })).toBeFocused(); await page.keyboard.press('Home'); await expect(page.getByRole('menuitem', { name: '打开报告' })).toBeFocused();
  await page.keyboard.press('Escape'); await expect(page.getByRole('menu', { name: '报告操作' })).toBeHidden(); await expect(trigger).toBeFocused();
});
