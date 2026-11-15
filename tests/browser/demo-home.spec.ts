import { test, expect } from '@playwright/test';

for (const route of ['/', '/index.html']) {
  test(`${route} 提供独立使用例子，测试夹具不再作为首页`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    if (route === '/index.html') await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    await expect(page).toHaveTitle('block-ui 使用例子');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('block-ui 使用例子');
    const examples = page.getByRole('navigation', { name: '使用例子' });
    await expect(examples.getByRole('link')).toHaveCount(11);
    await expect(page.getByRole('button')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    await examples.getByRole('link', { name: '按钮与局部外观' }).click();
    await expect(page).toHaveURL(/\/button$/);
    await page.getByRole('button', { name: '刷新报告', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('已请求刷新 1 次');

    await page.goBack();
    await examples.getByRole('link', { name: '输入与原生表单' }).click();
    await expect(page).toHaveURL(/\/input$/);
    await page.getByRole('textbox', { name: '报告名称' }).fill('示例报告');
    await page.getByRole('textbox', { name: '收件邮箱' }).fill('reader@example.com');
    await page.getByRole('button', { name: '生成报告' }).click();
    await expect(page.getByRole('status')).toHaveText('已提交：示例报告，收件人 reader@example.com');
    await page.goBack();
    await examples.getByRole('link', { name: '卡片与内容分区' }).click();
    await expect(page).toHaveURL(/\/card$/);
    await page.getByRole('button', { name: '收藏报告', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('报告已收藏');
    await page.goBack();
    await examples.getByRole('link', { name: '搜索与表单组合' }).click();
    await page.getByRole('searchbox', { name: '搜索报告', exact: true }).fill('月度');
    await page.getByRole('searchbox', { name: '搜索报告', exact: true }).press('Enter');
    await expect(page.getByRole('status')).toHaveText('已搜索：月度');
    await page.goBack();
    await examples.getByRole('link', { name: '图标按钮与原生操作' }).click();
    await page.getByRole('button', { name: '收藏报告', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('报告已收藏');
    await page.goBack();
    await examples.getByRole('link', { name: '按钮组与动作集合' }).click();
    await page.getByRole('group', { name: '报告操作', exact: true }).getByRole('button', { name: '保存报告', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('已选择：save');
    await page.goBack();
    await examples.getByRole('link', { name: '链接与原生导航' }).click();
    await page.getByRole('link', { name: '在当前视图查看详情' }).click();
    await expect(page.getByRole('status')).toHaveText('已在当前视图打开报告详情');
    await page.goBack();
    await examples.getByRole('link', { name: '图形与可访问名称' }).click();
    await page.getByRole('button', { name: '切换报告状态' }).click();
    await expect(page.getByRole('status')).toHaveText('报告已归档');
    await page.goBack();
    await examples.getByRole('link', { name: '正文与文本显示' }).click();
    await page.getByRole('button', { name: '展开摘要' }).click();
    await expect(page.getByRole('button', { name: '收起摘要' })).toHaveAttribute('aria-expanded', 'true');
    await page.goBack();
    await examples.getByRole('link', { name: '标题语义与视觉层次' }).click();
    await page.getByRole('button', { name: '展开标题' }).click();
    await expect(page.getByRole('button', { name: '收起标题' })).toHaveAttribute('aria-expanded', 'true');
    await page.goBack();
    await examples.getByRole('link', { name: '分组布局与响应式排列' }).click();
    await page.getByRole('button', { name: '打开报告', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('已打开季度报告');
    expect(errors).toEqual([]);
  });
}
