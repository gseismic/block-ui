import { test, expect } from '@playwright/test';

test('ToastRegion 宿主队列、局部播报与键盘关闭回焦', async ({ page }) => {
  await page.goto('/toast-region'); await page.getByRole('button', { name: '生成四条通知' }).click(); const region = page.getByRole('region', { name: '任务通知', exact: true });
  await expect(region.locator('[data-bu-toast]')).toHaveCount(2); await expect(region).toContainText('另有 2 条通知等待显示');
  await expect(region.getByRole('status')).toHaveText('信息：第一条通知；成功：第二条通知');
  const close = region.getByRole('button', { name: '关闭提示：第一条通知' }); await close.focus(); await close.press('Enter');
  await expect(region.getByRole('button', { name: '关闭提示：第二条通知' })).toBeFocused(); await expect(region.getByRole('alert')).toHaveText('警告：第三条通知');
  await expect(page.getByTestId('queue-result')).toHaveText('当前队列：3 条'); await page.getByRole('button', { name: '清空任务通知' }).click(); await expect(region.locator('[data-bu-toast]')).toHaveCount(0);
});

test('ToastRegion 剩余计时、悬停/焦点/失焦暂停及单次超时意图', async ({ page }) => {
  await page.clock.install(); await page.goto('/toast-region'); await page.bringToFront(); const add = page.getByRole('button', { name: '添加短通知' }), region = page.getByRole('region', { name: '计时通知', exact: true });
  await add.click(); await page.clock.fastForward(500); await region.hover(); await page.clock.fastForward(6000); await expect(region.locator('[data-bu-toast]')).toHaveCount(1);
  await add.hover(); await region.getByRole('button').focus(); await page.clock.fastForward(6000); await expect(region.locator('[data-bu-toast]')).toHaveCount(1);
  await add.focus(); await page.evaluate(() => window.dispatchEvent(new Event('blur'))); await page.clock.fastForward(6000); await expect(region.locator('[data-bu-toast]')).toHaveCount(1);
  await page.evaluate(() => window.dispatchEvent(new Event('focus'))); await page.clock.fastForward(3000); await expect(region.locator('[data-bu-toast]')).toHaveCount(0); await expect(page.getByTestId('toast-dismiss')).toContainText('timeout；关闭意图 1 次');
  await page.getByRole('button', { name: '保留超时消息' }).click(); await add.click(); await page.clock.fastForward(3000); await expect(region.locator('[data-bu-toast]')).toHaveCount(1);
  await expect(page.getByTestId('toast-dismiss')).toContainText('关闭意图 2 次'); await page.clock.fastForward(6000); await expect(page.getByTestId('toast-dismiss')).toContainText('关闭意图 2 次');
});
