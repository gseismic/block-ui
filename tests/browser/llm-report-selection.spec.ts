import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { formDevices } from './form-example-devices';

for (const { name, width, height, touch } of formDevices) {
  test.describe(name, () => {
    test.use({ viewport: { width, height }, hasTouch: touch, isMobile: touch });

    test('浏览同一批报告，切换视图并提交所选 ID', async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto('/');
      await page.getByRole('link', { name: '从 LLM 结果选择报告' }).click();
      await expect(page).toHaveURL(/\/llm-report-selection$/);

      const source = page.getByRole('region', { name: '模拟 LLM 输出（JSON）' });
      const preview = page.getByRole('region', { name: '报告预览' });
      const table = preview.getByRole('table', { name: '待分析的报告' });
      const cards = preview.getByRole('figure', { name: '待分析的报告' });
      const cardButton = preview.getByRole('button', { name: '卡片' });
      const tableButton = preview.getByRole('button', { name: '表格' });
      const choice = preview.getByRole('radio', { name: '月度经营报告' });
      const submit = preview.getByRole('button', { name: '继续分析' });
      const result = preview.getByRole('status', { name: '提交结果' });

      await expect(table.getByRole('columnheader')).toHaveText(['报告', '分析重点', '记录数']);
      await expect(table.locator('tbody tr')).toHaveCount(3);
      const tableValues = await table.getByRole('cell').allTextContents();
      expect(tableValues).toEqual([
        '月度经营报告', '收入变动与预算差异', '96',
        '存货周转分析', '核对库存和滞销项目', '0',
        '渠道转化报告', '比较各渠道的转化率', '—',
      ]);
      const sourceBox = (await source.boundingBox())!;
      const previewBox = (await preview.boundingBox())!;
      if (width <= 880) expect(previewBox.y).toBeGreaterThanOrEqual(sourceBox.y + sourceBox.height);
      else expect(previewBox.x).toBeGreaterThanOrEqual(sourceBox.x + sourceBox.width);

      if (touch) {
        for (const control of [cardButton, tableButton, submit]) {
          expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        }
        await choice.tap();
        await cardButton.tap();
      } else {
        await submit.press('Enter');
        await expect(result).toBeEmpty();
        await choice.press('Space');
        await cardButton.press('Space');
      }
      await expect(cardButton).toHaveAttribute('aria-pressed', 'true');
      await expect(cards.locator('dd')).toHaveText(tableValues);
      await expect(choice).toBeChecked();
      await expect(result).toBeEmpty();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

      if (touch) await submit.tap();
      else await submit.press('Enter');
      await expect(result.locator('code')).toHaveText('{"reportId":"monthly"}');
      if (touch) await tableButton.tap();
      else await tableButton.press('Enter');
      await expect(table).toBeVisible();
      await expect(choice).toBeChecked();
      await expect(result.locator('code')).toHaveText('{"reportId":"monthly"}');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(errors).toEqual([]);
    });
  });
}

test('应用新报告会清空旧选择，错误和空集合都无法提交', async ({ page }) => {
  await page.goto('/llm-report-selection');
  const source = page.getByRole('textbox', { name: '模拟 LLM 输出（JSON）' });
  const apply = page.getByRole('button', { name: '应用 JSON' });
  const submit = page.getByRole('button', { name: '继续分析' });
  const result = page.getByRole('status', { name: '提交结果' });
  const original = await source.inputValue();
  const input = JSON.parse(original);

  await page.getByRole('radio', { name: '月度经营报告' }).check();
  await submit.click();
  await expect(result.locator('code')).toHaveText('{"reportId":"monthly"}');

  const newReport = { key: 'new-report', name: '新报告', summary: '比较变化', count: 5 };
  await source.fill(JSON.stringify({ ...input, rows: [newReport] }));
  await apply.click();
  await expect(page.getByRole('cell', { name: '新报告' })).toBeVisible();
  await expect(page.getByRole('radio')).toHaveCount(1);
  const newOption = page.getByRole('radio', { name: '新报告' });
  await expect(newOption).not.toBeChecked();
  await expect(result).toBeEmpty();
  await newOption.check();
  await submit.click();
  await expect(result.locator('code')).toHaveText('{"reportId":"new-report"}');

  for (const { json, message } of [
    { json: '{"rows":', message: 'JSON 格式无效。请检查引号、逗号和括号。' },
    { json: JSON.stringify({ ...input, columns: [] }), message: 'DataTableData.columns 必须是至少包含一列的数组。' },
    { json: JSON.stringify({ ...input, rows: [{ ...newReport, name: null }] }), message: 'rows[0].name 必须是非空文本。' },
  ]) {
    await source.fill(json);
    await apply.click();
    await expect(page.getByRole('alert')).toHaveText(message);
    await expect(source).toHaveAttribute('aria-invalid', 'true');
    await expect(source).toHaveAccessibleDescription(message);
    await expect(page.getByRole('region', { name: '报告预览' })).toHaveCount(0);
    await expect(submit).toHaveCount(0);
  }

  await source.fill(JSON.stringify({ ...input, rows: [] }));
  await apply.click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('table').getByText('当前没有可分析的报告。')).toBeVisible();
  await page.getByRole('button', { name: '卡片' }).click();
  await expect(page.getByRole('figure').getByText('当前没有可分析的报告。')).toBeVisible();
  await expect(submit).toHaveCount(0);

  await source.fill(original);
  await apply.click();
  await expect(page.getByRole('radio')).toHaveCount(3);
  await expect(result).toBeEmpty();
  await page.getByRole('radio', { name: '渠道转化报告' }).check();
  await submit.click();
  await expect(result.locator('code')).toHaveText('{"reportId":"channels"}');
});

test('离线目录可打开独立 HTML 并完成提交', async ({ page, context }) => {
  const directory = pathToFileURL(resolve('examples/html/index.html')).href;
  const example = pathToFileURL(resolve('examples/html/llm-report-selection.html')).href;
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  await context.setOffline(true);
  await page.goto(directory);
  await page.getByRole('link', { name: '从 LLM 结果选择报告' }).click();
  await expect(page).toHaveURL(example);
  await page.getByRole('radio', { name: '存货周转分析' }).check();
  await page.getByRole('button', { name: '卡片' }).click();
  await expect(page.getByRole('figure')).toBeVisible();
  await page.getByRole('button', { name: '继续分析' }).click();
  await expect(page.getByRole('status', { name: '提交结果' }).locator('code')).toHaveText('{"reportId":"inventory"}');
  await page.getByRole('link', { name: '全部组件' }).click();
  await expect(page).toHaveURL(directory);
  expect(requests.every(url => url === directory || url === example)).toBe(true);
});
