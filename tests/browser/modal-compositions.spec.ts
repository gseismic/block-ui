import { test, expect } from '@playwright/test';

test('Drawer 方向、侧栏草稿、底部面板与回焦清理', async ({ page }) => {
  await page.goto('/drawer'); const trigger = page.getByRole('button', { name: '编辑侧栏报告' }); await trigger.click(); const drawer = page.getByRole('dialog', { name: '编辑报告侧栏' });
  await expect(drawer.getByRole('textbox')).toBeFocused(); const bounds = (await drawer.boundingBox())!; expect(Math.abs(bounds.x + bounds.width - 1000)).toBeLessThan(2);
  await drawer.getByRole('textbox').fill('已核对的侧栏草稿'); await drawer.getByRole('button', { name: '保存侧栏草稿' }).click(); await expect(page.getByRole('status')).toHaveText('草稿：已核对的侧栏草稿'); await expect(trigger).toBeFocused();
  await page.getByRole('button', { name: '切换侧栏方向' }).click(); await trigger.click(); expect((await drawer.boundingBox())!.x).toBeLessThan(2); await page.keyboard.press('Escape');
  await page.getByRole('button', { name: '阅读归档说明' }).click(); const bottom = (await page.getByRole('dialog', { name: '归档说明' }).boundingBox())!; expect(Math.abs(bottom.y + bottom.height - 900)).toBeLessThan(2);
  await page.keyboard.press('Escape'); expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});

test('ConfirmDialog 取消初焦、等待保护、错误重试与宿主关闭', async ({ page }) => {
  await page.goto('/confirm-dialog'); const trigger = page.getByRole('button', { name: '归档月度报告', exact: true }); await trigger.click(); const dialog = page.getByRole('dialog', { name: '归档月度报告' });
  await expect(dialog.getByRole('button', { name: '取消', exact: true })).toBeFocused(); await dialog.getByRole('button', { name: '确认归档' }).click(); await expect(dialog).toHaveAttribute('aria-busy', 'true');
  await expect(dialog.getByRole('button', { name: '取消', exact: true })).toBeDisabled(); await page.keyboard.press('Escape'); await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('alert')).toHaveText('归档未完成，请重试。'); await dialog.getByRole('button', { name: '确认归档' }).click(); await expect(dialog).toBeHidden(); await expect(page.getByRole('status')).toHaveText('操作结果：报告已归档'); await expect(trigger).toBeFocused();
  await page.getByRole('button', { name: '打开普通核对' }).click(); const normal = page.getByRole('dialog', { name: '提交报告核对' }); await normal.getByRole('button', { name: '确认核对' }).click(); await expect(normal).toBeVisible();
  await normal.getByRole('button', { name: '取消', exact: true }).click(); await expect(normal).toBeHidden();
});
