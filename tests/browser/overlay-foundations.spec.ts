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
  await dialog.getByRole('button', { name: '保留草稿窗口' }).click(); await expect(dialog).toBeVisible();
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

for (const height of [900, 500]) test(`Tooltip 保留仍有效的鼠标悬停，焦点移走后继续显示（高度${height}）`, async ({ page }) => {
  await page.setViewportSize({width:1000,height});
  await page.goto('/tooltip'); await page.evaluate(() => document.fonts.ready);
  const trigger = page.getByRole('button', { name: '刷新报告' }); await trigger.hover(); await trigger.focus();
  const tip = page.getByRole('tooltip', { name: '按报告日期重新整理结果' }); await expect(tip).toBeVisible();
  // 保留鼠标位置；原生聚焦第二个说明按钮可能滚动并改变悬停目标。
  await page.getByRole('link', { name: '← 全部组件' }).evaluate(element => (element as HTMLElement).focus({preventScroll:true}));
  expect(await trigger.evaluate(element => element.matches(':hover'))).toBe(true);
  await expect(tip).toBeVisible();
  await page.getByRole('heading', { name: '为明确动作补充说明' }).hover(); await expect(tip).toBeHidden();
});

test.describe('Tooltip 触屏来源', () => {
  test.use({ hasTouch: true });
  test('触屏焦点不展开，随后键盘重新聚焦可正常说明', async ({ page }) => {
    await page.goto('/tooltip'); const trigger = page.getByRole('button', { name: '刷新报告' }); await trigger.tap(); await expect(trigger).toBeFocused();
    const tip = page.getByRole('tooltip', { name: '按报告日期重新整理结果' }); await expect(tip).toBeHidden();
    await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab'); await expect(trigger).toBeFocused(); await expect(tip).toBeVisible();
  });
});

test('Popover 受控拒绝一次外部点击只报告 outside 一次', async ({ page }) => {
  await page.goto('/popover'); await page.getByRole('button', { name: '锁定关闭', exact: true }).click(); await page.getByRole('button', { name: '受控面板' }).click();
  await page.getByRole('button', { name: '解除关闭锁定' }).click(); await expect(page.getByRole('dialog', { name: '受控说明' })).toBeVisible();
  await expect(page.getByTestId('popover-close-count')).toHaveText('关闭请求：1'); await expect(page.getByTestId('popover-reason')).toHaveText('关闭意图：outside');
});

test('Popover 箭头跟随居中、end 对齐和视口避让后的锚点', async ({ page }) => {
  await page.goto('/popover'); const trigger = page.getByRole('button', { name: '筛选报告', exact: true }), panel = page.getByRole('dialog', { name: '报告筛选' });
  const aligned = async () => { const a = (await trigger.boundingBox())!, arrow = (await panel.locator('.bu-popover__arrow').boundingBox())!; return Math.abs(a.x + a.width / 2 - arrow.x - arrow.width / 2); };
  await trigger.click(); await expect.poll(aligned).toBeLessThan(2); await page.keyboard.press('Escape');
  await page.getByRole('button', { name: '切换浮层对齐' }).click(); await trigger.click(); await expect.poll(aligned).toBeLessThan(2);
  await page.setViewportSize({ width: 390, height: 844 }); await expect.poll(aligned).toBeLessThan(2);
  const bounds = (await panel.boundingBox())!; expect(bounds.x).toBeGreaterThanOrEqual(0); expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
});
