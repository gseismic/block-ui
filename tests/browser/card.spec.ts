import { test, expect } from '@playwright/test';

test('Card hydration、标题/说明关联与显式可访问名称', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/fixture');
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  const card = page.getByRole('region', { name: '卡片标题', exact: true });
  await expect(card).toHaveAccessibleDescription('卡片说明');
  await expect(card.getByRole('heading', { level: 2 })).toHaveText('卡片标题');
  await expect(page.getByTestId('card-labelled')).toHaveAccessibleName('调用方名称');
  await expect(page.getByTestId('card-labelled')).toHaveAccessibleDescription('调用方说明');
  const ids = await page.locator('.bu-card [id]').evaluateAll(nodes => nodes.map(node => node.id));
  expect(ids.length).toBeGreaterThan(1);
  expect(new Set(ids).size).toBe(ids.length);
  expect(errors).toEqual([]);
});

test('Card 不生成空区域、保留 0、原生交互与根 ref', async ({ page }) => {
  await page.goto('/fixture');
  const empty = page.getByTestId('card-empty');
  await expect(empty.locator('.bu-card__header')).toHaveCount(0);
  await expect(empty.locator('.bu-card__footer')).toHaveCount(0);
  await expect(empty).not.toHaveAttribute('aria-labelledby');
  await expect(page.getByTestId('card-zero').locator('.bu-card__actions')).toHaveText('0');
  await expect(page.getByTestId('card-zero').locator('.bu-card__footer')).toHaveText('0');
  const card = page.getByTestId('card-detail');
  await card.locator('.bu-card__body').click();
  await expect(page.getByTestId('clicks')).toHaveText('0');
  await page.getByRole('button', { name: '聚焦卡片', exact: true }).click();
  await expect(card).toBeFocused();
  expect(await card.evaluate(node => node.tagName)).toBe('SECTION');
  await card.press('Enter');
  await expect(page.getByTestId('clicks')).toHaveText('0');
  await card.getByRole('button', { name: '卡片操作' }).press('Space');
  await expect(page.getByTestId('clicks')).toHaveText('1');
  await card.getByRole('link', { name: '阅读详情' }).click();
  await expect(page).toHaveURL(/#card-destination$/);
});

test('Card 部位、间距、变体与嵌套实例隔离', async ({ page }) => {
  await page.goto('/fixture');
  const card = page.getByTestId('card-parts');
  await expect(card).toHaveCSS('border-radius', '20px');
  await expect(card.locator(':scope > .bu-card__body')).toHaveClass(/consumer-body/);
  await expect(card.locator(':scope > .bu-card__body')).toHaveCSS('padding', '24px');
  await expect(card.locator(':scope > .bu-card__body')).toHaveCSS('color', 'rgb(128, 0, 128)');
  const inner = page.getByTestId('card-inner');
  await expect(inner).toHaveCSS('border-radius', '8px');
  await expect(inner).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(inner).toHaveCSS('color', 'rgb(15, 23, 42)');
  await expect(inner.locator('.bu-card__body')).toHaveCSS('padding', '16px');
  await expect(page.getByTestId('card-filled')).toHaveCSS('background-color', 'rgb(241, 245, 249)');
  await expect(page.getByTestId('card-elevated')).not.toHaveCSS('box-shadow', 'none');
  await expect(page.getByTestId('card-dark')).toHaveCSS('background-color', 'rgb(51, 65, 85)');
  await expect(page.getByTestId('card-invalid-padding').locator('.bu-card__body')).toHaveCSS('padding', '16px');
});

test('Card 全部代码/UI 例子在宽窄屏可用，操作只由按钮触发', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/card');
  const groups = page.locator('.example-comparison');
  await expect(groups).toHaveCount(5);
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const group of await groups.all()) {
      const source = group.locator('.example-source');
      await expect(source.locator('code')).toContainText('Card');
      const codeBox = (await source.boundingBox())!;
      const previewBox = (await group.locator('.example-preview').boundingBox())!;
      if (width === 1280) {
        expect(previewBox.x).toBeGreaterThanOrEqual(codeBox.x + codeBox.width);
        expect(Math.abs(previewBox.y - codeBox.y)).toBeLessThan(1);
      } else {
        expect(Math.abs(previewBox.x - codeBox.x)).toBeLessThan(1);
        expect(previewBox.y).toBeGreaterThanOrEqual(codeBox.y + codeBox.height);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  const report = page.getByRole('region', { name: '月度报告', exact: true });
  await report.locator('.bu-card__body').click();
  await expect(page.getByRole('status')).toHaveText('报告尚未收藏');
  await report.getByRole('button', { name: '收藏报告', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('报告已收藏');
  await report.getByRole('button', { name: '取消收藏', exact: true }).press('Enter');
  await expect(page.getByRole('status')).toHaveText('报告尚未收藏');
  await expect(page.getByRole('region', { name: '内层卡片', exact: true })).toHaveCSS('border-radius', '8px');
  await page.getByRole('link', { name: '← 全部组件' }).click();
  await expect(page.getByRole('navigation', { name: '使用例子' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('收藏后保留按下状态的可见反馈，卡片内容和底部位置不跳动', async ({ page }) => {
  await page.goto('/card');
  const card = page.getByRole('region', { name: '月度报告', exact: true });
  const save = card.getByRole('button');
  const footer = card.locator('.bu-card__footer');
  const before = await footer.boundingBox();
  const background = await save.evaluate(node => getComputedStyle(node).backgroundColor);
  await save.press('Space');
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  await expect(save).not.toHaveCSS('background-color', background);
  expect(await footer.boundingBox()).toEqual(before);
  await save.press('Space');
  await expect(save).toHaveCSS('background-color', background);
  await save.hover();
  const hover = await save.evaluate(node => getComputedStyle(node).backgroundColor);
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  await expect(save).not.toHaveCSS('background-color', hover);
});
