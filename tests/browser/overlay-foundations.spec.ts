import { test, expect } from '@playwright/test';

test('Popover 实际筛选、回焦、受控拒绝与外部关闭', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/popover'); const trigger = page.getByRole('button', { name: '筛选报告', exact: true });
  await trigger.click(); const panel = page.getByRole('dialog', { name: '报告筛选' }); await expect(panel).toBeVisible();
  await panel.getByRole('textbox', { name: '筛选名称' }).fill('本月报告'); await panel.getByRole('button', { name: '应用筛选' }).click();
  await expect(panel).toBeHidden(); await expect(trigger).toBeFocused(); await expect(page.getByRole('status')).toHaveText('当前条件：本月报告');
  await trigger.click(); await page.keyboard.press('Escape'); await expect(panel).toBeHidden();
  await page.getByRole('button', { name: '锁定关闭', exact: true }).click(); await page.getByRole('button', { name: '受控面板' }).click();
  const controlled = page.getByRole('dialog', { name: '受控说明' }); await controlled.getByRole('button').click(); await expect(controlled).toBeVisible();
  await expect(page.getByTestId('popover-reason')).toHaveText('关闭意图：content');
  await page.getByRole('button', { name: '解除关闭锁定' }).click(); await expect(controlled).toBeVisible();
  await page.getByRole('heading', { name: '宿主决定是否关闭' }).click(); await expect(controlled).toBeHidden(); expect(errors).toEqual([]);
});

test('Dialog 初焦点、模态 Tab、关闭拒绝和卸载清理', async ({ page }) => {
  await page.goto('/dialog'); const trigger = page.getByRole('button', { name: '编辑报告', exact: true }); await trigger.click();
  const dialog = page.getByRole('dialog', { name: '编辑报告' }); await expect(dialog.getByRole('textbox')).toBeFocused();
  for (let i = 0; i < 7; i++) await page.keyboard.press('Tab');
  expect(await dialog.evaluate(element => element.contains(document.activeElement))).toBe(true);
  await dialog.getByRole('button', { name: '暂不允许关闭' }).click(); await page.keyboard.press('Escape'); await expect(dialog).toBeVisible();
  await expect(dialog.getByTestId('dialog-intent')).toHaveText('关闭意图：escape');
  await dialog.getByRole('button', { name: '允许关闭', exact: true }).click(); await dialog.getByRole('button', { name: '关闭', exact: true }).click();
  await expect(dialog).toBeHidden(); await expect(trigger).toBeFocused();
  await trigger.click(); await dialog.getByRole('button', { name: '卸载编辑窗口' }).click(); await expect(dialog).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});

test('嵌套 Dialog 只关闭顶部并保留外层滚动锁', async ({ page }) => {
  await page.goto('/dialog'); await page.getByRole('button', { name: '打开报告详情' }).click(); await page.getByRole('button', { name: '打开核对窗口' }).click();
  await expect(page.getByRole('dialog', { name: '核对窗口' })).toBeVisible(); await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: '核对窗口' })).toBeHidden(); await expect(page.getByRole('dialog', { name: '报告详情' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');
  await page.keyboard.press('Escape'); await expect(page.getByRole('dialog', { name: '报告详情' })).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});

test('Tooltip 焦点即时显示、Esc 关闭且文本可悬停', async ({ page }) => {
  await page.goto('/tooltip'); const button = page.getByRole('button', { name: '刷新报告' }); await button.focus();
  const tip = page.getByRole('tooltip', { name: '按报告日期重新整理结果' }); await expect(tip).toBeVisible(); await page.keyboard.press('Escape'); await expect(tip).toBeHidden();
  await page.getByRole('button', { name: '归档规则' }).hover(); const archive = page.getByRole('tooltip', { name: '归档后仍可通过报告编号查找原记录。' });
  await expect(archive).toBeVisible(); await archive.hover(); await expect(archive).toBeVisible();
  await page.getByRole('heading', { name: '键盘与长说明' }).hover(); await expect(archive).toBeHidden();
});
