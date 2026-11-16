import { test, expect } from '@playwright/test';
test('DataTable 的宿主排序、原生表头和排序清除', async ({ page }) => {
  await page.goto('/data-table'); const table = page.getByRole('table', { name: '报告排序', exact: true });
  await table.getByRole('button', { name: '按条数排序' }).click(); await expect(table.getByRole('rowheader').first()).toHaveText('季度报告');
  await expect(table.getByRole('columnheader').last()).toHaveAttribute('aria-sort', 'ascending');
  await table.getByRole('button', { name: '按条数排序' }).click(); await expect(table.getByRole('rowheader').first()).toHaveText('锁定报告');
  await table.getByRole('button', { name: '按条数排序' }).click(); await expect(page.getByTestId('sort-intent')).toHaveText('原始顺序');
});
test('DataTable 本页半选、跳过禁用行与跨页保留', async ({ page }) => {
  await page.goto('/data-table'); const table = page.getByRole('table', { name: '批量报告', exact: true }), all = table.getByRole('checkbox', { name: '选择本页可选行' });
  await table.getByRole('checkbox', { name: '选择 月度报告' }).check(); await expect(all).toHaveJSProperty('indeterminate', true); await all.check();
  await expect(page.getByTestId('selection-result')).toContainText('month、quarter'); await page.getByRole('button', { name: '切换报告页' }).click();
  await expect(table.getByRole('checkbox', { name: '选择 锁定报告' })).toBeDisabled(); await all.check(); await expect(page.getByTestId('selection-result')).toContainText('month、quarter、archive');
  await all.uncheck(); await expect(page.getByTestId('selection-result')).toHaveText('第2页；已选：month、quarter');
  await page.getByRole('button', { name: '模拟载入' }).click(); await expect(table).toHaveAttribute('aria-busy', 'true'); await expect(table.getByRole('cell')).toHaveText('正在载入记录…');
});
