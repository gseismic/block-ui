import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/fixture');
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
});

test('Tooltip 焦点移走时保留触发器或说明上的悬停', async ({ page }) => {
  const trigger = page.getByRole('button', { name: '回归说明触发器' });
  const tip = page.getByRole('tooltip', { name: '回归操作的补充说明' });
  await trigger.hover(); await expect(tip).toBeVisible(); await trigger.focus();
  await page.getByRole('button', { name: '回归外部操作', exact: true }).focus();
  await expect(tip).toBeVisible();
  await trigger.focus(); await tip.hover();
  await page.getByRole('button', { name: '回归外部操作', exact: true }).focus();
  await expect(tip).toBeVisible();
  await page.mouse.move(0, 0); await expect(tip).toBeHidden();
});

test.describe('触屏来源', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test('Tooltip 触屏点击获得焦点仍不打开，后续键盘焦点可打开', async ({ page }) => {
    const trigger = page.getByRole('button', { name: '回归说明触发器' });
    const tip = page.getByRole('tooltip', { name: '回归操作的补充说明' });
    await trigger.tap(); await expect(trigger).toBeFocused();
    await expect(tip).toBeHidden(); await expect(page.getByTestId('tooltip-requests')).toHaveText('');
    await trigger.press('Tab'); await page.keyboard.press('Shift+Tab');
    await expect(trigger).toBeFocused(); await expect(tip).toBeVisible();
    await page.keyboard.press('Escape'); await expect(tip).toBeHidden();
  });
  test('Popover 受控拒绝时触屏点击也只报告一次 outside', async ({ page }) => {
    await page.getByRole('button', { name: '回归受控浮层' }).tap();
    await page.getByRole('button', { name: '回归外部操作', exact: true }).tap();
    await expect(page.getByTestId('popover-requests')).toHaveText('outside');
    await page.getByRole('button', { name: '另一个外部操作' }).tap();
    await expect(page.getByTestId('popover-requests')).toHaveText('outside,outside');
    await expect(page.getByRole('dialog', { name: '拒绝关闭回归' })).toBeVisible();
  });
});

test('Popover 拒绝关闭时每次外部点击只报告一次 outside，后续 Tab 仍报告 focus-out', async ({ page }) => {
  const trigger = page.getByRole('button', { name: '回归受控浮层' });
  const outside = page.getByRole('button', { name: '回归外部操作', exact: true });
  await trigger.click(); await outside.click();
  await expect(page.getByRole('dialog', { name: '拒绝关闭回归' })).toBeVisible();
  await expect(outside).toBeFocused(); await expect(page.getByTestId('popover-requests')).toHaveText('outside');
  await page.getByRole('button', { name: '另一个外部操作' }).focus();
  await expect(page.getByTestId('popover-requests')).toHaveText('outside,focus-out');
  await trigger.click(); // 宿主继续拒绝 trigger 的关闭请求。
  await outside.click();
  await expect(page.getByTestId('popover-requests')).toHaveText('outside,focus-out,trigger,outside');
  await outside.press('Tab'); await expect(page.getByRole('button', { name: '另一个外部操作' })).toBeFocused();
  await expect(page.getByTestId('popover-requests')).toHaveText('outside,focus-out,trigger,outside,focus-out');
});

test('Popover 未启用 outside 时仍接受指针引起的 focus-out', async ({ page }) => {
  await page.getByLabel('指针外部关闭').uncheck();
  await page.getByRole('button', { name: '回归受控浮层' }).click();
  await page.getByRole('button', { name: '回归外部操作', exact: true }).click();
  await expect(page.getByTestId('popover-requests')).toHaveText('focus-out');
});

for (const entry of [
  { placement: 'top', left: 400, top: 300, side: 'top', direction: 'ltr' },
  { placement: 'bottom-end', left: 400, top: 300, side: 'bottom', direction: 'ltr' },
  { placement: 'left', left: 400, top: 300, side: 'left', direction: 'ltr' },
  { placement: 'right-end', left: 400, top: 300, side: 'right', direction: 'ltr' },
  { placement: 'bottom', left: 4, top: 300, side: 'bottom', direction: 'ltr' },
  { placement: 'bottom', left: 400, top: 850, side: 'top', direction: 'ltr' },
  { placement: 'bottom-start', left: 400, top: 300, side: 'bottom', direction: 'rtl' },
]) {
  test(`Popover 箭头指向触发器 ${entry.placement}/${entry.direction}/${entry.left},${entry.top}`, async ({ page }) => {
    await page.getByLabel('箭头方向').selectOption(entry.placement);
    const trigger = page.getByRole('button', { name: '回归箭头触发器' });
    await trigger.evaluate((element, position) => {
      element.style.cssText = `position:fixed;left:${position.left}px;top:${position.top}px;width:64px;height:32px`;
      element.dir = position.direction;
    }, entry);
    await trigger.click(); const panel = page.getByRole('dialog', { name: '箭头定位回归' });
    await expect(panel).toHaveAttribute('data-placement', new RegExp(`^${entry.side}`));
    const a = (await trigger.boundingBox())!, p = (await panel.boundingBox())!;
    const arrow = (await panel.locator('.bu-popover__arrow').boundingBox())!;
    const vertical = entry.side === 'top' || entry.side === 'bottom';
    expect(Math.abs(vertical ? arrow.x + arrow.width / 2 - a.x - a.width / 2 : arrow.y + arrow.height / 2 - a.y - a.height / 2)).toBeLessThan(1.5);
    expect(p.x).toBeGreaterThanOrEqual(8); expect(p.x + p.width).toBeLessThanOrEqual(992);
  });
}

test('Popover 箭头在内容、触发器和视口尺寸变化后重新对齐', async ({ page }) => {
  const trigger = page.getByRole('button', { name: '回归箭头触发器' });
  await trigger.evaluate(element => { element.style.cssText = 'position:fixed;left:400px;top:300px;width:64px;height:32px'; });
  await trigger.click(); const panel = page.getByRole('dialog', { name: '箭头定位回归' });
  const alignment = async () => {
    const a = (await trigger.boundingBox())!, arrow = (await panel.locator('.bu-popover__arrow').boundingBox())!;
    return Math.abs(arrow.x + arrow.width / 2 - a.x - a.width / 2);
  };
  await expect.poll(alignment).toBeLessThan(1.5);
  await panel.evaluate(element => { element.style.width = '320px'; });
  await expect.poll(alignment).toBeLessThan(1.5);
  await trigger.evaluate(element => { element.style.left = '280px'; element.style.width = '120px'; });
  await expect.poll(alignment).toBeLessThan(1.5);
  await page.setViewportSize({ width: 480, height: 900 });
  await expect.poll(alignment).toBeLessThan(1.5);
  await expect.poll(async () => { const p = (await panel.boundingBox())!; return p.x + p.width; }).toBeLessThanOrEqual(472);
});

test('Dialog 内层浮层禁止 Esc 时不关闭外层窗口', async ({ page }) => {
  await page.getByRole('button', { name: '打开回归外窗' }).click();
  const outer = page.getByRole('dialog', { name: '回归外层窗口', exact: true });
  await outer.getByRole('button', { name: '打开回归内浮层' }).click();
  const popover = page.getByRole('dialog', { name: '禁止 Esc 的内浮层' });
  await popover.getByRole('button').focus(); await page.keyboard.press('Escape');
  await expect(outer).toBeVisible(); await expect(popover).toBeVisible();
  await popover.getByRole('button').click(); await expect(popover).toBeHidden();
  await page.keyboard.press('Escape'); await expect(outer).toBeHidden();
});

test('Dialog 嵌套 method=dialog 表单只请求关闭所属窗口', async ({ page }) => {
  await page.getByRole('button', { name: '打开回归外窗' }).click();
  const outer = page.getByRole('dialog', { name: '回归外层窗口', exact: true });
  await outer.getByRole('button', { name: '打开回归内窗' }).click();
  const inner = page.getByRole('dialog', { name: '回归内层窗口', exact: true });
  await inner.getByLabel('拒绝内窗关闭').check();
  await inner.getByRole('button', { name: '提交回归内窗' }).click();
  await expect(inner).toBeVisible(); await expect(outer).toBeVisible();
  await expect(page.getByTestId('native-dialog-requests')).toHaveText('native');
  await inner.getByLabel('拒绝内窗关闭').uncheck();
  await inner.getByRole('button', { name: '提交回归内窗' }).click();
  await expect(inner).toBeHidden(); await expect(outer).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');
  await page.keyboard.press('Escape'); await expect(outer).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});
