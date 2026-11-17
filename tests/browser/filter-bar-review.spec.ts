import { expect, test } from '@playwright/test';

test('异步删除跨过 loading 和多次渲染后仍接续相邻及末项焦点', async ({ page }) => {
  await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  await page.clock.install({ time: new Date('2026-11-17T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-11-17T00:00:01Z'));
  const region = page.getByRole('region', { name: '异步生效条件', exact: true });
  const first = region.getByRole('button', { name: '移除 部门：财务部' });
  await first.focus(); await page.keyboard.press('Enter');
  await expect(region).toHaveAttribute('aria-busy', 'true');
  await page.clock.runFor(250);
  await expect(page.getByTestId('filter-review-revision')).toHaveText('2');
  await expect(first).toBeFocused();
  await page.clock.runFor(250);
  const last = region.getByRole('button', { name: '移除 状态：已就绪' });
  await expect(first).toHaveCount(0);
  await expect(last).toBeFocused();
  await last.press('Enter'); await page.clock.runFor(500);
  await expect(region.getByRole('searchbox', { name: '异步条件搜索' })).toBeFocused();
});

test('已应用名称在清空草稿后仍可见，并可一键清空全部条件', async ({ page }) => {
  await page.goto('/filter-bar');
  const region = page.getByRole('region', { name: '报告筛选', exact: true });
  const query = region.getByRole('searchbox', { name: '搜索报告' });
  await query.fill('季度'); await query.press('Enter');
  await region.getByRole('button', { name: '移除 状态：已就绪' }).click();
  await query.fill('');
  await expect(page.getByTestId('filter-results')).toHaveText('季度报告');
  await expect(region.getByRole('button', { name: '清空条件' })).toBeEnabled();
  await expect(region.getByRole('button', { name: '移除 名称：季度' })).toBeVisible();
  await region.getByRole('button', { name: '清空条件' }).click();
  await expect(page.getByTestId('filter-results')).toHaveText('月度报告、季度报告、年度总结');
  await expect(region.getByRole('list', { name: '已生效条件' })).toHaveCount(0);
});

test('宿主主动定位后，异步移除不抢回焦点', async ({ page }) => {
  await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  await page.clock.install({ time: new Date('2026-11-17T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-11-17T00:00:01Z'));
  await page.getByRole('checkbox', { name: '宿主主动定位其他字段' }).check();
  const remove = page.getByRole('button', { name: '移除 部门：财务部' });
  const other = page.getByRole('textbox', { name: '异步流程其他字段' });
  await remove.focus(); await page.keyboard.press('Enter');
  await expect(other).toBeFocused();
  await page.clock.runFor(500);
  await expect(remove).toHaveCount(0); await expect(other).toBeFocused();
});

test('用户在最终删除前移开焦点再失焦，不使用过期记录', async ({ page }) => {
  await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  await page.clock.install({ time: new Date('2026-11-17T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-11-17T00:00:01Z'));
  const remove = page.getByRole('button', { name: '移除 部门：财务部' });
  await remove.focus(); await page.keyboard.press('Enter');
  await page.clock.runFor(250); await expect(remove).toBeFocused();
  const other = page.getByRole('textbox', { name: '异步流程其他字段' });
  await other.focus(); await other.evaluate(element => element.blur());
  await page.clock.runFor(250);
  await expect(remove).toHaveCount(0);
  await expect(page.locator('body')).toBeFocused();
});

test('用户直接离开待移除按钮时取消恢复，空 relatedTarget 也保留原生 blur', async ({ page }) => {
  await page.goto('/fixture'); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  await page.clock.install({ time: new Date('2026-11-17T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-11-17T00:00:01Z'));
  const remove = page.getByRole('button', { name: '移除 部门：财务部' });
  await remove.focus(); await page.keyboard.press('Enter');
  await page.clock.runFor(250);
  await remove.evaluate(element => element.blur());
  await expect(page.getByRole('region', { name: '异步生效条件', exact: true })).toHaveAttribute('data-host-blurs', '1');
  await page.clock.runFor(250);
  await expect(remove).toHaveCount(0);
  await expect(page.locator('body')).toBeFocused();
});

test('名称条件可独立移除，清空查询不清除状态条件', async ({ page }) => {
  await page.goto('/filter-bar');
  const region = page.getByRole('region', { name: '报告筛选', exact: true });
  const query = region.getByRole('searchbox', { name: '搜索报告' });
  await query.fill('季度'); await query.press('Enter');
  await region.getByRole('button', { name: '移除 名称：季度' }).click();
  await expect(query).toHaveValue('');
  await expect(region.getByRole('button', { name: '移除 状态：已就绪' })).toBeVisible();
  await expect(page.getByTestId('filter-results')).toHaveText('季度报告、年度总结');
});
