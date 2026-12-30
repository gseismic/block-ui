import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/fixture');
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  expect(errors).toEqual([]);
});

test('SearchField hydration、label、根与输入 ref 保持明确', async ({ page }) => {
  const input = page.getByRole('searchbox', { name: '非受控搜索', exact: true });
  await expect(input).toHaveValue('默认查询');
  await page.getByRole('button', { name: '聚焦搜索输入', exact: true }).click();
  await expect(input).toBeFocused();
  await expect(page.getByTestId('search-ref-tags')).toHaveText('DIV/INPUT');
  await expect(page.locator('#search-form form')).toHaveCount(0);
  await expect(input.locator('..').getByRole('button', { name: '搜索', exact: true })).toHaveAttribute('type', 'button');
});

test('SearchField 点击、键盘与原样 query 不触发外层提交', async ({ page }) => {
  const input = page.getByRole('searchbox', { name: '非受控搜索', exact: true });
  const submit = input.locator('..').getByRole('button', { name: '搜索', exact: true });
  await input.fill(' 关键词 ');
  await input.press('Enter');
  await submit.click();
  await submit.press('Space');
  await expect(page.getByTestId('search-count')).toHaveText('3');
  expect(JSON.parse((await page.getByTestId('search-last').textContent())!)).toEqual({ id: 'free', value: ' 关键词 ' });
  await expect(page.getByTestId('search-submits')).toHaveText('0');
  expect(await page.locator('#search-form').evaluate((form: HTMLFormElement) => Object.fromEntries(new FormData(form))))
    .toEqual({ searchTerm: ' 关键词 ', controlled: '受控默认' });
  await page.getByRole('button', { name: '外层真正提交', exact: true }).click();
  await expect(page.getByTestId('search-submits')).toHaveText('1');
});

test('SearchField 尊重取消事件，忽略重复和修饰 Enter', async ({ page }) => {
  await page.getByRole('searchbox', { name: '取消键盘搜索', exact: true }).press('Enter');
  const input = page.getByRole('searchbox', { name: '非受控搜索', exact: true });
  await input.press('Shift+Enter');
  await input.press('Control+Enter');
  await input.dispatchEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true });
  await expect(page.getByTestId('search-count')).toHaveText('0');
  await expect(page.getByTestId('search-submits')).toHaveText('0');
  await input.press('Enter');
  await expect(page.getByTestId('search-count')).toHaveText('1');
});

test('SearchField 组合事件、native isComposing 与 229 不发送搜索意图', async ({ page }) => {
  const input = page.getByRole('searchbox', { name: '非受控搜索', exact: true });
  await input.dispatchEvent('compositionstart', { data: '中' });
  await input.fill('中文查询');
  await input.dispatchEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
  await input.dispatchEvent('compositionend', { data: '中文' });
  await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true });
  await input.dispatchEvent('keydown', { key: 'Enter', keyCode: 229, bubbles: true, cancelable: true });
  await expect(page.getByTestId('search-count')).toHaveText('0');
  await expect(page.getByTestId('search-composition')).toHaveText('start;end;');
  await input.press('Enter');
  await expect(page.getByTestId('search-count')).toHaveText('1');
  expect(JSON.parse((await page.getByTestId('search-last').textContent())!)).toEqual({ id: 'free', value: '中文查询' });
});

test('SearchField 受控更改和清空保持焦点，不自动搜索', async ({ page }) => {
  const input = page.getByRole('searchbox', { name: '受控搜索', exact: true });
  await input.fill('新草稿');
  await expect(input).toHaveValue('新草稿');
  await input.locator('..').getByRole('button', { name: '清空搜索', exact: true }).click();
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
  await expect(input.locator('..').getByRole('button', { name: '清空搜索', exact: true })).toHaveCount(0);
  await expect(page.getByTestId('search-count')).toHaveText('0');
  await input.press('Enter');
  expect(JSON.parse((await page.getByTestId('search-last').textContent())!)).toEqual({ id: 'controlled', value: '' });
});

test('SearchField reset 同步默认值、尊重取消，保留受控值及原生 form 关联', async ({ page }) => {
  const input = page.getByRole('searchbox', { name: '非受控搜索', exact: true });
  const controlled = page.getByRole('searchbox', { name: '受控搜索', exact: true });
  await input.fill('编辑草稿');
  await controlled.fill('受控草稿');
  await page.getByRole('button', { name: '重置搜索表单', exact: true }).click();
  await expect(input).toHaveValue('默认查询');
  await expect(controlled).toHaveValue('受控草稿');
  await expect(page.getByTestId('search-changes')).toHaveText('1');
  await input.fill('保留草稿');
  await page.getByRole('checkbox', { name: '取消搜索重置' }).check();
  await page.getByRole('button', { name: '重置搜索表单', exact: true }).click();
  await expect(input).toHaveValue('保留草稿');
  await page.getByRole('button', { name: '更新默认词', exact: true }).click();
  await expect(input).toHaveValue('保留草稿');
  await page.getByRole('checkbox', { name: '取消搜索重置' }).uncheck();
  await page.getByRole('button', { name: '重置搜索表单', exact: true }).click();
  await expect(input).toHaveValue('新默认词');
  await expect(page.getByTestId('search-changes')).toHaveText('2');
  const external = page.getByRole('searchbox', { name: '外部关联搜索', exact: true });
  await external.fill('外部草稿');
  await page.getByRole('button', { name: '重置外部搜索', exact: true }).click();
  await expect(external).toHaveValue('外部默认');
});

test('SearchField disabled/loading/readOnly 的搜索和清空边界', async ({ page }) => {
  const loading = page.getByRole('searchbox', { name: '加载搜索', exact: true });
  const loadingRoot = loading.locator('..');
  await expect(loadingRoot.getByRole('button', { name: '搜索', exact: true })).toBeDisabled();
  await loading.fill('加载中编辑');
  await loading.press('Enter');
  await expect(page.getByTestId('search-count')).toHaveText('0');
  await loadingRoot.getByRole('button', { name: '清空搜索', exact: true }).click();
  await expect(loading).toHaveValue('');
  await expect(loading).toBeFocused();
  await loading.fill('下一次查询');
  await page.getByRole('button', { name: '切换搜索加载', exact: true }).click();
  await loadingRoot.getByRole('button', { name: '搜索', exact: true }).click();
  await expect(page.getByTestId('search-count')).toHaveText('1');
  const disabled = page.getByRole('searchbox', { name: '禁用搜索', exact: true });
  await expect(disabled).toBeDisabled();
  for (const button of await disabled.locator('..').getByRole('button').all()) {
    await expect(button).toBeDisabled();
    await button.evaluate((element: HTMLButtonElement) => element.click());
  }
  const readonly = page.getByRole('searchbox', { name: '只读搜索', exact: true });
  await expect(readonly).not.toBeEditable();
  await expect(readonly.locator('..').getByRole('button', { name: '清空搜索', exact: true })).toBeDisabled();
  await readonly.press('Enter');
  await expect(page.getByTestId('search-count')).toHaveText('2');
  const fieldset = page.getByRole('searchbox', { name: '字段组搜索', exact: true });
  await expect(fieldset).toBeDisabled();
  await fieldset.dispatchEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
  await expect(page.getByTestId('search-count')).toHaveText('2');
});

test('SearchField 搜索前执行原生 required/pattern 校验', async ({ page }) => {
  const input = page.getByRole('searchbox', { name: '约束搜索', exact: true });
  const submit = input.locator('..').getByRole('button', { name: '搜索', exact: true });
  await submit.click();
  await expect(page.getByTestId('search-count')).toHaveText('0');
  expect(await input.evaluate((element: HTMLInputElement) => element.validity.valueMissing)).toBe(true);
  await input.fill('a');
  await input.press('Enter');
  expect(await input.evaluate((element: HTMLInputElement) => element.validity.patternMismatch)).toBe(true);
  await expect(page.getByTestId('search-count')).toHaveText('0');
  await input.fill('AB');
  await submit.click();
  await expect(page.getByTestId('search-count')).toHaveText('1');
});

test('SearchField 六组代码/UI、组合 CSS、清空/状态/表单与主题示例', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/search-field');
  const groups = page.locator('.example-comparison');
  await expect(groups).toHaveCount(6);
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const group of await groups.all()) {
      await expect(group.locator('code')).toContainText('SearchField');
      const code = (await group.locator('.example-source').boundingBox())!;
      const ui = (await group.locator('.example-preview').boundingBox())!;
      if (width === 1280) {
        expect(ui.x).toBeGreaterThanOrEqual(code.x + code.width);
        expect(Math.abs(ui.y - code.y)).toBeLessThan(1);
      } else {
        expect(Math.abs(ui.x - code.x)).toBeLessThan(1);
        expect(ui.y).toBeGreaterThanOrEqual(code.y + code.height);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  const quick = page.getByRole('searchbox', { name: '搜索报告', exact: true });
  await quick.fill('月度');
  await quick.press('Enter');
  await expect(page.getByRole('status')).toHaveText('已搜索：月度');
  await expect(groups.nth(0).getByRole('listitem')).toHaveCount(1);
  await quick.fill('无此报告');
  await quick.press('Enter');
  await expect(groups.nth(0).getByText('没有匹配报告，请尝试“月度”或清空后搜索。', { exact: true })).toBeVisible();
  await quick.locator('..').getByRole('button', { name: '清空搜索', exact: true }).click();
  await expect(quick).toBeFocused();
  await expect(page.getByRole('status')).toHaveText('已搜索：无此报告');
  await quick.press('Enter');
  await expect(groups.nth(0).getByRole('listitem')).toHaveCount(3);
  const controlled = page.getByRole('searchbox', { name: '受控查询', exact: true });
  await controlled.locator('..').getByRole('button', { name: '清空搜索', exact: true }).click();
  await expect(controlled).toHaveValue('');
  await page.getByRole('checkbox', { name: '正在搜索', exact: true }).uncheck();
  await page.getByRole('searchbox', { name: '加载查询', exact: true }).press('Enter');
  await expect(page.getByTestId('secondary-result')).toHaveText('已提交查询：月度');
  const small = page.getByRole('searchbox', { name: '小尺寸搜索', exact: true });
  await expect(small).toHaveCSS('min-height', '32px');
  await expect(small.locator('..').getByRole('button', { name: '搜索', exact: true })).toHaveCSS('min-height', '32px');
  const form = page.getByRole('searchbox', { name: '表单查询词', exact: true });
  await form.fill('年度');
  await form.press('Enter');
  await expect(page.getByTestId('form-result')).toHaveText('搜索：年度，外层提交 0 次');
  await page.getByRole('button', { name: '重置查询', exact: true }).click();
  await expect(form).toHaveValue('月度');
  await expect(page.getByRole('searchbox', { name: '深色搜索', exact: true })).toHaveCSS('background-color', 'rgb(51, 65, 85)');
  await expect(page.getByRole('searchbox', { name: '局部搜索', exact: true })).toHaveCSS('border-radius', '14px');
  await page.getByRole('link', { name: '← 全部组件' }).click();
  await expect(page.getByRole('navigation', { name: '使用例子' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('清空操作位于输入框内，窄栏和反向布局输入时不推移搜索按钮', async ({ page }) => {
  await page.goto('/search-field');
  const field = page.getByRole('searchbox', { name: '搜索报告', exact: true });
  const root = field.locator('..');
  const submit = root.getByRole('button', { name: '搜索', exact: true });
  const clear = root.getByRole('button', { name: '清空搜索', exact: true });
  for (const width of [360, 200, 140]) {
    for (const dir of ['ltr', 'rtl']) {
      await root.evaluate((node, props) => {
        node.toggleAttribute('data-full-width', props.width !== 140);
        node.style.maxWidth = props.width + 'px';
        node.dir = props.dir;
      }, { width, dir });
      await field.scrollIntoViewIfNeeded();
      const before = await submit.boundingBox();
      await field.fill('年度报告'.repeat(12));
      expect(await submit.boundingBox()).toEqual(before);
      const input = (await field.boundingBox())!, action = (await clear.boundingBox())!;
      expect(action.x).toBeGreaterThanOrEqual(input.x);
      expect(action.x + action.width).toBeLessThanOrEqual(input.x + input.width);
      expect(dir === 'rtl' ? action.x - input.x : input.x + input.width - action.x - action.width).toBeLessThan(4);
      if (width <= 200) expect(before!.y).toBeGreaterThanOrEqual(input.y + input.height);
      const textWidth = await field.evaluate(node => {
        const style = getComputedStyle(node);
        return node.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      });
      expect(textWidth).toBeGreaterThan(48);
      await clear.click();
      await expect(field).toBeFocused();
      await expect(field).toHaveValue('');
    }
  }
});
