import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

test('DataTable 的宿主排序、数字对齐和键盘焦点', async ({ page }) => {
  await page.goto('/data-table');
  const table = page.getByRole('table', { name: '报告列表', exact: true });
  const sort = table.getByRole('button', { name: '按记录数排序' });
  const header = table.locator('th[aria-sort]');
  const first = table.getByRole('rowheader').first();

  await expect(header).toHaveCSS('text-align', 'end');
  await expect(sort).toHaveCSS('padding-inline-start', '0px');
  await expect(table).toHaveCSS('font-variant-numeric', 'tabular-nums');
  await sort.press('Enter');
  await expect(first).toHaveAccessibleName('查看 季度预算执行报告');
  await expect(header).toHaveAttribute('aria-sort', 'ascending');
  await expect(sort).toBeFocused();
  await sort.click();
  await expect(first).toHaveAccessibleName('查看 用户留存分析');
  await expect(header).toHaveAttribute('aria-sort', 'descending');
  await sort.click();
  await expect(first).toHaveAccessibleName('查看 月度经营报告');
  await expect(header).toHaveAttribute('aria-sort', 'none');
});

test('DataTable 的紧凑半选、归档禁用和跨页保留', async ({ page }) => {
  await page.goto('/data-table');
  const table = page.getByRole('table', { name: '报告列表', exact: true });
  const all = table.getByRole('checkbox', { name: '选择本页可选行' });
  const first = table.getByRole('checkbox', { name: '选择 月度经营报告' });
  const selected = page.locator('.report-selection').getByRole('status');

  await first.check();
  await expect(all).toHaveJSProperty('indeterminate', true);
  await expect(all.locator('..')).toHaveCSS('inline-size', '44px');
  await expect(all.locator('..')).toHaveCSS('block-size', '44px');
  await expect(table.getByRole('checkbox', { name: '选择 供应商对账明细' })).toBeDisabled();
  await all.check();
  await expect(selected).toHaveText('已选 7 项');
  await page.getByRole('button', { name: '下一页' }).click();
  await expect(page.locator('.report-footer p')).toHaveText('第 9–13 项，共 13 项');
  await expect(all).not.toBeChecked();
  await expect(selected).toHaveText('已选 7 项');
  await table.getByRole('checkbox', { name: '选择 重点客户跟进' }).check();
  await page.getByRole('button', { name: '上一页' }).click();
  await expect(first).toBeChecked();
  await all.uncheck();
  await expect(selected).toHaveText('已选 1 项');
  await page.getByRole('button', { name: '清除选择' }).click();
  await expect(selected).toBeEmpty();
  await expect(all).toBeFocused();
});

test('报告筛选、空列表、加载骨架和失败重试', async ({ page }) => {
  await page.goto('/data-table');
  const table = page.getByRole('table', { name: '报告列表', exact: true });
  const rows = table.getByRole('rowheader');
  const filter = page.getByRole('combobox', { name: '筛选报告状态' });
  const search = page.getByRole('searchbox', { name: '搜索报告' });
  const preview = page.getByRole('combobox', { name: '状态预览' });

  await search.fill('rpt-1035');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toHaveAccessibleName('查看 存货周转分析');
  await search.fill('林嘉');
  await expect(rows).toHaveCount(3);
  await filter.selectOption('review');
  await expect(rows).toHaveCount(1);
  await search.fill('未匹配的报告');
  await expect(table.getByText('没有符合条件的报告')).toBeVisible();
  await page.getByRole('button', { name: '清除筛选' }).click();
  await expect(search).toBeFocused();
  await expect(rows).toHaveCount(8);

  await preview.selectOption('empty');
  await expect(table.getByText('尚无报告')).toBeVisible();
  await page.getByRole('button', { name: '查看示例数据' }).click();
  await expect(rows).toHaveCount(8);
  await preview.selectOption('loading');
  await expect(table).toHaveAttribute('aria-busy', 'true');
  await expect(page.locator('.bu-skeleton')).toHaveCount(3);
  await preview.selectOption('error');
  await expect(table.getByText('报告加载失败')).toBeVisible();
  await page.getByRole('button', { name: '重试' }).click();
  await expect(table).toHaveAttribute('aria-busy', 'true');
  await expect(rows).toHaveCount(8);
  await expect(table).not.toHaveAttribute('aria-busy', 'true');
});

test('报告列表按容器收列并从详情读到完整字段', async ({ page }) => {
  await page.goto('/data-table');
  const table = page.getByRole('table', { name: '报告列表', exact: true });
  const open = table.getByRole('button', { name: '查看 月度经营报告' });
  const selected = table.getByRole('checkbox', { name: '选择 月度经营报告' });
  await selected.check();

  for (const { width, height, columns } of [
    { width: 1440, height: 900, columns: 6 },
    { width: 1024, height: 768, columns: 6 },
    { width: 768, height: 1024, columns: 5 },
    { width: 390, height: 844, columns: 4 },
    { width: 320, height: 720, columns: 4 },
  ]) {
    await page.setViewportSize({ width, height });
    await expect(table.getByRole('columnheader')).toHaveCount(columns);
    await expect(selected).toBeChecked();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }

  await expect(table.getByRole('columnheader', { name: '负责人' })).toHaveCount(0);
  await expect(table.getByRole('columnheader', { name: '更新日期' })).toHaveCount(0);
  await open.press('Enter');
  const detail = page.getByRole('dialog', { name: '月度经营报告' });
  await expect(detail).toBeVisible();
  await expect(detail.getByText('陈悦')).toBeVisible();
  await expect(detail.getByText('2026-11-17')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(detail).toBeHidden();
  await expect(open).toBeFocused();

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(table.getByRole('columnheader')).toHaveCount(6);
  await page.locator('.report-panel').evaluate(panel => { panel.style.maxInlineSize = '500px'; });
  await expect(table.getByRole('columnheader')).toHaveCount(4);
  await expect(selected).toBeChecked();
});

test('报告列表离线支持触屏勾选和长标题详情', async ({ browser }) => {
  const context = await browser.newContext({
    offline: true,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  try {
    const page = await context.newPage();
    const errors: string[] = [];
    const requests: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    await page.goto(pathToFileURL(resolve('examples/html/data-table.html')).href);
    const table = page.getByRole('table', { name: '报告列表', exact: true });
    const checkbox = table.getByRole('checkbox', { name: '选择 月度经营报告' });
    await checkbox.locator('..').tap({ position: { x: 6, y: 6 } });
    await expect(checkbox).toBeChecked();
    await page.getByRole('combobox', { name: '状态预览' }).selectOption('boundary');
    await expect(table.getByRole('rowheader')).toHaveCount(8);
    await expect(page.locator('.report-footer p')).toHaveText('第 1–8 项，共 1,000 项');
    const fullTitle = '跨区域渠道联营项目与重点客户转化、留存以及供应链履约异常情况核对报告';
    await table.getByRole('button', { name: '查看 ' + fullTitle }).tap();
    const detail = page.getByRole('dialog', { name: fullTitle });
    await expect(detail.getByText('12,840')).toBeVisible();
    await expect(detail.getByText('—')).toBeVisible();
    await detail.getByRole('button', { name: '关闭报告详情' }).tap();
    await expect(detail).toBeHidden();
    await page.getByText('查看 React 接入示意', { exact: true }).tap();
    await expect(page.getByLabel('DataTable 接入示意')).toContainText('selectionScope="preserve"');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    expect(errors).toEqual([]);
    expect(requests).toEqual([]);
  } finally {
    await context.close();
  }
});
