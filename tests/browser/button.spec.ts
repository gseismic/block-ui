import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if(message.type()==='error') errors.push(message.text()); });
  await page.goto('/fixture');
  await expect(page.locator('main')).toHaveAttribute('data-ready','true');
  expect(errors).toEqual([]);
});

test('原生表单语义、键盘和 ref', async ({ page }) => {
  const button=page.getByRole('button',{name:'普通操作',exact:true});
  await button.click();
  await expect(page.getByTestId('clicks')).toHaveText('1');
  await expect(page.getByTestId('submits')).toHaveText('0');
  await button.press('Enter');
  await button.press('Space');
  await expect(button).toHaveCSS('outline-style','solid');
  await expect(page.getByTestId('clicks')).toHaveText('3');
  await page.getByRole('button',{name:'提交表单',exact:true}).click();
  await expect(page.getByTestId('submits')).toHaveText('1');
  await page.getByRole('button',{name:'聚焦普通操作',exact:true}).click();
  await expect(button).toBeFocused();
  await expect(page.getByTestId('icon').locator('svg').locator('..')).toHaveAttribute('aria-hidden','true');
});

test('公开示例可独立运行，不需要主题初始化', async ({ page }) => {
  await page.goto('/button');
  await page.getByRole('button',{name:'刷新报告',exact:true}).click();
  await expect(page.getByRole('status')).toHaveText('已请求刷新 1 次');
  await expect(page.getByRole('button',{name:'自定义外观',exact:true})).toHaveCSS('border-radius','14px');
});

test('禁用和忙碌阻止激活并保留名称，恢复后可操作', async ({ page }) => {
  const disabled=page.getByRole('button',{name:'禁用操作',exact:true});
  await expect(disabled).toBeDisabled();
  await disabled.evaluate((node: HTMLButtonElement)=>node.click());
  const width=await page.getByTestId('stable-loading').evaluate(node=>node.getBoundingClientRect().width);
  await page.getByRole('button',{name:'切换忙碌',exact:true}).click();
  const busy=page.getByRole('button',{name:'处理中',exact:true});
  await expect(busy).toBeDisabled();
  await expect(busy).toHaveAttribute('aria-busy','true');
  await busy.evaluate((node: HTMLButtonElement)=>node.click());
  await expect(page.getByTestId('clicks')).toHaveText('0');
  expect(await page.getByTestId('stable-loading').evaluate(node=>node.getBoundingClientRect().width)).toBe(width);
  await expect(page.getByTestId('stable-loading')).toHaveAccessibleName('固定文案操作');
  await page.emulateMedia({ reducedMotion:'reduce' });
  await expect(busy.locator('.bu-button__busy')).toHaveCSS('animation-name','none');
  await page.getByRole('button',{name:'切换忙碌',exact:true}).click();
  await page.getByRole('button',{name:'异步操作',exact:true}).click();
  await expect(page.getByTestId('clicks')).toHaveText('1');
});

test('主题、实例和状态覆盖按契约生效且不污染普通元素', async ({ page }) => {
  const normal=page.getByTestId('default'), custom=page.getByTestId('custom');
  await expect(normal).toHaveCSS('border-radius','8px');
  await expect(normal).toHaveCSS('color','rgb(29, 78, 216)');
  await expect(custom).toHaveCSS('border-radius','14px');
  await expect(custom).toHaveCSS('color','rgb(109, 40, 217)');
  await custom.hover();
  await expect(custom).toHaveCSS('color','rgb(91, 33, 182)');
  await expect(normal).toHaveCSS('color','rgb(29, 78, 216)');
  await expect(page.getByTestId('custom-disabled')).toHaveCSS('color','rgb(100, 116, 139)');
  await expect(page.getByTestId('reset')).toHaveCSS('border-radius','8px');
  await expect(page.getByTestId('reset')).toHaveCSS('color','rgb(29, 78, 216)');
  await expect(page.getByTestId('dark')).toHaveCSS('color','rgb(147, 197, 253)');
  await expect(page.getByTestId('direct-style')).toHaveCSS('color','rgb(109, 40, 217)');
  await expect(page.getByTestId('native')).not.toHaveCSS('display','inline-flex');
});
