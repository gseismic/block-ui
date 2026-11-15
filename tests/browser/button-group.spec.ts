import { test, expect, type Locator } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/fixture');
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  expect(errors).toEqual([]);
});

test('ButtonGroup 是命名的普通组，保留 Tab/方向键和根 ref', async ({ page }) => {
  const group = page.getByRole('group', { name: '原生焦点组', exact: true });
  await expect(group).toHaveCSS('display', 'inline-flex');
  await expect(group).toHaveAttribute('data-orientation', 'horizontal');
  await expect(group.getByRole('toolbar')).toHaveCount(0);
  const first = group.getByRole('button', { name: '焦点第一项' });
  const second = group.getByRole('button', { name: '焦点第二项' });
  const third = group.getByRole('button', { name: '焦点第三项' });
  await first.focus();
  await first.press('ArrowRight');
  await expect(first).toBeFocused();
  await first.press('Tab');
  await expect(second).toBeFocused();
  await second.press('Tab');
  await expect(third).toBeFocused();
  await third.press('Shift+Tab');
  await expect(second).toBeFocused();
  await page.getByRole('button', { name: '聚焦动作组根', exact: true }).click();
  await expect(group).toBeFocused();
  expect(await group.evaluate(node => node.tagName)).toBe('DIV');
});

test('ButtonGroup pendingKey=0、键类型、回调事件与禁用优先级', async ({ page }) => {
  const group = page.getByRole('group', { name: '键值操作', exact: true });
  const numeric = group.getByRole('button', { name: '数字零项' });
  const text = group.getByRole('button', { name: '字符零项' });
  const locked = group.getByRole('button', { name: '锁定项' });
  await expect(numeric).toBeDisabled();
  await expect(numeric).toHaveAttribute('aria-busy', 'true');
  await expect(text).toBeEnabled();
  await text.click();
  expect(JSON.parse((await page.getByTestId('group-last').textContent())!)).toEqual({ key: '0', kind: 'string', tag: 'BUTTON' });
  await page.getByRole('button', { name: '切换组内忙碌', exact: true }).click();
  await numeric.press('Enter');
  expect(JSON.parse((await page.getByTestId('group-last').textContent())!)).toEqual({ key: 0, kind: 'number', tag: 'BUTTON' });
  await expect(page.getByTestId('group-calls')).toHaveText('2');
  await expect(locked).toBeDisabled();
  await locked.evaluate((node: HTMLButtonElement) => node.click());
  await page.getByRole('button', { name: '切换整组禁用', exact: true }).click();
  await expect(group).toHaveAttribute('aria-disabled', 'true');
  for (const button of await group.getByRole('button').all()) {
    await expect(button).toBeDisabled();
    await button.evaluate((node: HTMLButtonElement) => node.click());
  }
  await expect(page.getByTestId('group-calls')).toHaveText('2');
  await page.getByRole('button', { name: '切换整组禁用', exact: true }).click();
  await expect(numeric).toBeEnabled();
  await expect(locked).toBeDisabled();
});

test('ButtonGroup 的原生 submit/reset 与 preventDefault 保留', async ({ page }) => {
  const group = page.getByRole('group', { name: '组内原生表单', exact: true });
  const input = page.getByRole('textbox', { name: '组表单输入', exact: true });
  await input.fill('编辑组值');
  await group.getByRole('button', { name: '取消组内提交', exact: true }).click();
  await expect(page.getByTestId('group-submits')).toHaveText('0');
  await group.getByRole('button', { name: '组内提交', exact: true }).click();
  await expect(page.getByTestId('group-submits')).toHaveText('1');
  await group.getByRole('button', { name: '取消组内重置', exact: true }).click();
  await expect(input).toHaveValue('编辑组值');
  await group.getByRole('button', { name: '组内重置', exact: true }).click();
  await expect(input).toHaveValue('默认组值');
});

async function corners(button: Locator) {
  return button.evaluate(node => {
    const style = getComputedStyle(node);
    return [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius];
  });
}

test('ButtonGroup 连体横纵/RTL 边角、hover/disabled、单项与空组', async ({ page }) => {
  for (const [id, first, last] of [
    ['group-joined-ltr', ['8px', '0px', '0px', '8px'], ['0px', '8px', '8px', '0px']],
    ['group-joined-rtl', ['0px', '8px', '8px', '0px'], ['8px', '0px', '0px', '8px']],
    ['group-joined-vertical', ['8px', '8px', '0px', '0px'], ['0px', '0px', '8px', '8px']],
  ] as const) {
    const group = page.getByTestId(id), buttons = group.getByRole('button');
    expect(await corners(buttons.first())).toEqual(first);
    expect(await corners(buttons.nth(1))).toEqual(['0px', '0px', '0px', '0px']);
    expect(await corners(buttons.last())).toEqual(last);
    await buttons.first().hover();
    expect(await corners(buttons.first())).toEqual(first);
    const a = (await buttons.first().boundingBox())!, b = (await buttons.nth(1).boundingBox())!;
    if (id.endsWith('vertical')) expect(Math.abs(a.y + a.height - b.y - 1)).toBeLessThan(1);
    else if (id.endsWith('rtl')) expect(Math.abs(b.x + b.width - a.x - 1)).toBeLessThan(1);
    else expect(Math.abs(a.x + a.width - b.x - 1)).toBeLessThan(1);
  }
  await expect(page.getByTestId('group-joined-ltr').getByRole('button').nth(1)).toBeDisabled();
  expect(await corners(page.getByTestId('group-single').getByRole('button'))).toEqual(['8px', '8px', '8px', '8px']);
  await expect(page.getByRole('group', { name: '空动作组', exact: true }).getByRole('button')).toHaveCount(0);
});

test('ButtonGroup gap=0、变量隔离、换行及窄区滚动焦点', async ({ page }) => {
  await expect(page.getByTestId('group-gap-zero')).toHaveCSS('gap', '0px');
  await expect(page.getByTestId('group-gap-invalid')).toHaveCSS('gap', '8px');
  await expect(page.getByTestId('group-gap-reset')).toHaveCSS('gap', '8px');
  expect(await corners(page.getByTestId('group-custom').getByRole('button').first())).toEqual(['14px', '0px', '0px', '14px']);
  const wrap = page.getByTestId('group-wrap').getByRole('button');
  const first = (await wrap.first().boundingBox())!, last = (await wrap.last().boundingBox())!;
  expect(last.y).toBeGreaterThan(first.y);
  const scroll = page.getByTestId('group-scroll');
  expect(await scroll.evaluate(node => node.scrollWidth > node.clientWidth)).toBe(true);
  const scrollButtons = scroll.getByRole('button');
  await scrollButtons.first().focus();
  await scrollButtons.first().press('Tab');
  await scrollButtons.nth(1).press('Tab');
  await expect(scrollButtons.last()).toBeFocused();
  expect(await scroll.evaluate(node => Math.abs(node.scrollLeft))).toBeGreaterThan(0);
  const root = (await scroll.boundingBox())!, focused = (await scroll.getByRole('button').last().boundingBox())!;
  expect(focused.x).toBeGreaterThanOrEqual(root.x);
  expect(focused.x + focused.width).toBeLessThanOrEqual(root.x + root.width);
});

test('ButtonGroup 不覆盖 Button 的粗指针最小尺寸', async ({ browser, page }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  try {
    const touchPage = await context.newPage();
    await touchPage.goto(page.url());
    const button = touchPage.getByTestId('group-short').getByRole('button');
    const bounds = (await button.boundingBox())!;
    expect(bounds.width).toBeGreaterThanOrEqual(44);
    expect(bounds.height).toBeGreaterThanOrEqual(44);
  } finally { await context.close(); }
});

test('ButtonGroup 五组代码/UI 的宽窄屏、状态、表单和主题', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/button-group');
  const groups = page.locator('.example-comparison');
  await expect(groups).toHaveCount(5);
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const group of await groups.all()) {
      await expect(group.locator('code')).toContainText('ButtonGroup');
      await expect(group.locator('.example-preview').getByRole('group').first()).toBeVisible();
      const source = (await group.locator('.example-source').boundingBox())!, ui = (await group.locator('.example-preview').boundingBox())!;
      if (width === 1280) {
        expect(ui.x).toBeGreaterThanOrEqual(source.x + source.width);
        expect(Math.abs(ui.y - source.y)).toBeLessThan(1);
      } else {
        expect(Math.abs(ui.x - source.x)).toBeLessThan(1);
        expect(ui.y).toBeGreaterThanOrEqual(source.y + source.height);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await page.getByRole('group', { name: '报告操作', exact: true }).getByRole('button', { name: '保存报告' }).click();
  await expect(page.getByRole('status')).toHaveText('已选择：save');
  await page.getByRole('group', { name: '时段', exact: true }).getByRole('button', { name: '周', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('已选择：week');
  const sync = page.getByRole('group', { name: '同步操作', exact: true });
  await expect(sync.getByRole('button', { name: '同步报告' })).toBeDisabled();
  await sync.getByRole('button', { name: '重新检查' }).click();
  await expect(page.getByRole('status')).toHaveText('已选择：0');
  await page.getByRole('checkbox', { name: '显示同步加载' }).uncheck();
  await sync.getByRole('button', { name: '同步报告' }).press('Enter');
  await expect(sync.getByRole('button', { name: '无权限操作' })).toBeDisabled();
  const title = page.getByRole('textbox', { name: '报告名称', exact: true });
  await title.fill('年度报告');
  await page.getByRole('group', { name: '表单操作', exact: true }).getByRole('button', { name: '提交报告' }).click();
  await expect(page.getByTestId('group-form-result')).toHaveText('已提交：年度报告');
  await page.getByRole('button', { name: '重置表单', exact: true }).click();
  await expect(title).toHaveValue('月度报告');
  await expect(page.getByTestId('group-form-result')).toHaveText('尚未提交');
  const local = page.getByRole('group', { name: '局部连体样式', exact: true });
  await expect(local.getByRole('button', { name: '详情' })).toHaveCSS('color', 'rgb(109, 40, 217)');
  expect(await corners(local.getByRole('button').first())).toEqual(['14px', '0px', '0px', '14px']);
  await page.getByRole('group', { name: '深色报告操作', exact: true }).getByRole('button', { name: '导出报告' }).click();
  await expect(page.getByRole('status')).toHaveText('已选择：export');
  await page.getByRole('link', { name: '← 全部组件' }).click();
  await expect(page.getByRole('navigation', { name: '使用例子' })).toBeVisible();
  expect(errors).toEqual([]);
});
