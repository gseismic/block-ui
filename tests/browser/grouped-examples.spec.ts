import { test, expect } from '@playwright/test';

for (const name of ['button', 'input']) {
  test(`${name} 每组左代码右 UI，窄屏纵排且可返回目录`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(`/${name}`);
    const comparisons = page.locator('.example-comparison');
    await expect(comparisons).toHaveCount(7);
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 });
      for (const comparison of await comparisons.all()) {
        const source = comparison.locator('pre');
        const preview = comparison.locator('.example-preview');
        await expect(source.locator('code')).toContainText(name === 'button' ? 'Button' : 'Input');
        await expect(preview).toBeVisible();
        const first = (await source.boundingBox())!;
        const second = (await preview.boundingBox())!;
        if (width === 1280) {
          expect(second.x).toBeGreaterThanOrEqual(first.x + first.width);
          expect(Math.abs(first.y - second.y)).toBeLessThan(1);
        } else {
          expect(Math.abs(first.x - second.x)).toBeLessThan(1);
          expect(second.y).toBeGreaterThanOrEqual(first.y + first.height);
        }
        // 长代码在可聚焦的区域内横向滚动，不挤出预览。
        await source.focus();
        await expect(source).toBeFocused();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
    await page.getByRole('link', { name: '← 全部组件' }).click();
    await expect(page).toHaveURL(/\/index.html$/);
    await expect(page.getByRole('navigation', { name: '使用例子' })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('按钮展示保留加载阻止操作、计数恢复及主题比较', async ({ page }) => {
  await page.goto('/button');
  const loading = page.getByRole('button', { name: '加载示例', exact: true });
  await loading.click();
  await expect(page.getByRole('status')).toHaveText('已请求刷新 1 次');
  await page.getByRole('checkbox', { name: '显示加载状态' }).check();
  await expect(loading).toBeDisabled();
  await expect(loading).toHaveAttribute('aria-busy', 'true');
  await loading.evaluate((node: HTMLButtonElement) => node.click());
  await expect(page.getByRole('status')).toHaveText('已请求刷新 1 次');
  await page.getByRole('checkbox', { name: '显示加载状态' }).uncheck();
  await loading.click();
  await expect(page.getByRole('status')).toHaveText('已请求刷新 2 次');
  await expect(page.getByRole('button', { name: '浅色描边', exact: true })).toHaveCSS('color', 'rgb(29, 78, 216)');
  await expect(page.getByRole('button', { name: '深色描边', exact: true })).toHaveCSS('color', 'rgb(147, 197, 253)');
  await page.getByRole('button', { name: '清零计数' }).click();
  await expect(page.getByRole('status')).toHaveText('已请求刷新 0 次');
});

test('展示字段不干扰原生表单校验、提交与受控重置', async ({ page }) => {
  await page.goto('/input');
  const title = page.getByRole('textbox', { name: '报告名称', exact: true });
  const email = page.getByRole('textbox', { name: '收件邮箱', exact: true });
  await title.fill('新的报告');
  await email.fill('not-an-email');
  await page.getByRole('button', { name: '生成报告' }).click();
  await expect(page.getByRole('status')).toHaveText('提交后将在这里显示报告名称和收件邮箱。');
  expect(await email.evaluate((node: HTMLInputElement) => node.validity.typeMismatch)).toBe(true);
  await email.fill('reader@example.com');
  await page.getByRole('button', { name: '生成报告' }).click();
  await expect(page.getByRole('status')).toHaveText('已提交：新的报告，收件人 reader@example.com');
  expect(await page.locator('form').evaluate((node: HTMLFormElement) => Object.fromEntries(new FormData(node))))
    .toEqual({ title: '新的报告', email: 'reader@example.com' });
  await page.getByRole('button', { name: '重置表单' }).click();
  await expect(title).toHaveValue('月度报告');
  await expect(email).toHaveValue('');
  await expect(page.getByRole('status')).toHaveText('提交后将在这里显示报告名称和收件邮箱。');
  await expect(page.getByRole('textbox', { name: '只读输入', exact: true })).not.toBeEditable();
  await expect(page.getByRole('textbox', { name: '禁用输入', exact: true })).toBeDisabled();
  await expect(page.getByRole('textbox', { name: '错误提示', exact: true })).toHaveAccessibleDescription('请输入有效的邮箱地址。');
  await expect(page.getByRole('textbox', { name: '自定义输入', exact: true })).toHaveCSS('border-radius', '14px');
  await expect(page.getByRole('textbox', { name: '相邻默认输入', exact: true })).toHaveCSS('border-radius', '8px');
});
