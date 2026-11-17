import { test, expect, type Locator, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

test('四组件真实包 hydration、宿主定位焦点、页大小和表单 ref', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/fixture');
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  const fixture = page.getByTestId('composition-fixture');
  const remove = fixture.getByRole('button', { name: '移除 状态：生效' });
  await remove.focus(); await page.keyboard.press('Enter');
  await expect(page.getByTestId('composition-focus')).toBeFocused();
  await fixture.getByRole('combobox', { name: '每页条数' }).selectOption('2');
  await expect(fixture.getByRole('combobox', { name: '每页条数' })).toHaveValue('2');
  await fixture.getByRole('textbox', { name: '接续名称' }).fill('hydrate 后的草稿');
  await fixture.getByRole('button', { name: '通过表单 ref 提交' }).click();
  await expect(page.getByTestId('composition-form-result')).toHaveText('hydrate 后的草稿');
  expect(errors).toEqual([]);
});

test('FilterBar 应用查询、移除生效条件并恢复搜索焦点', async ({ page }) => {
  await page.goto('/filter-bar');
  const region = page.getByRole('region', { name: '报告筛选', exact: true });
  const query = region.getByRole('searchbox', { name: '搜索报告' });
  await query.fill('季度'); await query.press('Enter');
  await expect(page.getByTestId('filter-results')).toHaveText('季度报告');
  await region.getByRole('button', { name: '移除 状态：已就绪' }).focus();
  await page.keyboard.press('Enter');
  await expect(region.getByRole('button', { name: '移除 名称：季度' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(region.getByRole('list', { name: '已生效条件' })).toHaveCount(0);
  await expect(query).toBeFocused();
  await expect(region.getByRole('button', { name: '清空条件' })).toBeDisabled();
  await query.fill('年度');
  await region.getByRole('button', { name: '清空条件' }).click();
  await expect(query).toHaveValue('');
  await expect(page.getByTestId('filter-results')).toContainText('月度报告');
});

test('FilterBar 尊重宿主拒绝删除，相邻标签接续焦点且搜索忙碌可完成', async ({ page }) => {
  await page.goto('/filter-bar');
  const region = page.getByRole('region', { name: '受控条件', exact: true });
  const first = region.getByRole('button', { name: '移除 地区：北区' });
  await first.focus(); await page.keyboard.press('Enter');
  await expect(first).toBeFocused(); await expect(first).toBeVisible();
  await expect(page.getByTestId('filter-intent')).toContainText('region');
  await page.getByRole('button', { name: '允许移除条件' }).click();
  await first.focus(); await page.keyboard.press('Enter');
  await expect(region.getByRole('button', { name: '移除 审核：已通过' })).toBeFocused();
  await region.getByRole('button', { name: '搜索', exact: true }).click();
  await expect(region).toHaveAttribute('aria-busy', 'true');
  await expect(region.getByRole('button', { name: '搜索', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: '确认载入完成' }).click();
  await expect(region.getByRole('button', { name: '搜索', exact: true })).toBeEnabled();
});

test('DataListPanel 只展示当前页，排序与跨页选择由宿主控制', async ({ page }) => {
  await page.goto('/data-list-panel');
  const region = page.getByRole('region', { name: '报告列表', exact: true });
  const table = region.getByRole('table');
  await expect(table.getByRole('rowheader')).toHaveText(['月度报告', '季度报告']);
  await table.getByRole('checkbox', { name: '选择 月度报告', exact: true }).check();
  await region.getByRole('button', { name: '下一页' }).click();
  await expect(table.getByRole('rowheader')).toHaveText(['年度报告', '归档报告']);
  await table.getByRole('checkbox', { name: '选择 年度报告', exact: true }).check();
  await expect(page.getByTestId('panel-selection')).toHaveText('已选：month、year');
  await region.getByRole('button', { name: '上一页' }).click();
  await expect(table.getByRole('checkbox', { name: '选择 月度报告', exact: true })).toBeChecked();
  await table.getByRole('button', { name: '按条数排序' }).click();
  await expect(table.getByRole('rowheader').first()).toHaveText('季度报告');
  await expect(table.getByRole('columnheader').last()).toHaveAttribute('aria-sort', 'ascending');
});

test('DataListPanel 的刷新、失败重试和初载不丢内部选择', async ({ page }) => {
  await page.goto('/data-list-panel');
  const group = page.getByRole('region', { name: '处理载入、失败和空页', exact: true });
  const region = group.getByRole('region', { name: '结果恢复', exact: true });
  const selected = region.getByRole('checkbox', { name: '选择 年度报告', exact: true });
  await expect(selected).toBeChecked();
  await group.getByRole('button', { name: '刷新当前结果' }).click();
  await expect(selected).toBeVisible(); await expect(selected).toBeDisabled();
  await expect(region).toHaveAttribute('aria-busy', 'true');
  await expect(region.getByRole('button', { name: '上一页' })).toBeDisabled();
  await group.getByRole('button', { name: '完成刷新' }).click();
  await group.getByRole('button', { name: '首次载入' }).click();
  await expect(region.getByRole('rowheader')).toHaveCount(0);
  await expect(region.getByRole('cell')).toContainText('正在载入记录');
  await group.getByRole('button', { name: '载入失败', exact: true }).click();
  await expect(region.getByRole('heading', { name: '载入失败', exact: true })).toBeVisible();
  await region.getByRole('button', { name: '重试' }).click();
  await expect(selected).toBeChecked(); await expect(selected).toBeEnabled();
});

test('DataListPanel 保留越界页恢复与零结果操作', async ({ page }) => {
  await page.goto('/data-list-panel');
  const region = page.getByRole('region', { name: '结果恢复', exact: true });
  await region.getByRole('button', { name: '仅保留第一条' }).click();
  await expect(region.getByText('第 2 页超出范围，共 1 页')).toBeVisible();
  await region.getByRole('button', { name: '上一页' }).click();
  await expect(region.getByRole('rowheader')).toHaveText(['月度报告']);
  await region.getByRole('button', { name: '清空结果' }).click();
  await expect(region.getByRole('heading', { name: '暂无结果' })).toBeVisible();
  await region.getByRole('button', { name: '恢复结果' }).click();
  await expect(region.getByRole('rowheader')).toHaveText(['月度报告', '季度报告']);
});

test('DetailPanel 的零值、空节、自定义节和失败恢复', async ({ page }) => {
  await page.goto('/detail-panel');
  const detail = page.getByRole('region', { name: '报告详情', exact: true });
  await expect(detail.getByRole('definition').last()).toHaveText('0');
  await expect(detail.getByRole('heading', { name: '补充说明' })).toBeVisible();
  await detail.getByRole('button', { name: '隐藏空节' }).click();
  await expect(detail.getByRole('heading', { name: '补充说明' })).toHaveCount(0);
  const group = page.getByRole('region', { name: '特殊内容与失败恢复' });
  await group.getByRole('button', { name: '查看来源说明' }).click();
  await expect(page.getByTestId('detail-action')).toHaveText('已打开来源说明');
  await group.getByRole('button', { name: '载入详情', exact: true }).click();
  await expect(group.getByRole('status')).toHaveText('正在载入详情…');
  await expect(group.getByRole('button', { name: '查看来源说明' })).toHaveCount(0);
  await group.getByRole('button', { name: '模拟详情失败' }).click();
  await group.getByRole('button', { name: '重试' }).click();
  await expect(group.getByRole('button', { name: '查看来源说明' })).toBeVisible();
});

test('EditFormPanel 原生 FormData、提交来源、取消及宿主取消默认提交', async ({ page }) => {
  await page.goto('/edit-form-panel');
  const group = page.getByRole('region', { name: '原生字段与提交来源' });
  const name = group.getByRole('textbox', { name: '报告名称' });
  await name.fill('修改后的报告');
  await group.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByTestId('edit-native-result')).toHaveText('修改后的报告；来源：save');
  await group.getByRole('checkbox', { name: '只预览，不提交' }).check();
  await name.fill('被拦截的报告'); await name.press('Enter');
  await expect(page.getByTestId('edit-native-result')).toHaveText('修改后的报告；来源：save');
  await group.getByRole('button', { name: '取消', exact: true }).click();
  await expect(name).toHaveValue('月度报告');
  await expect(page.getByTestId('edit-native-result')).toHaveText('已取消并恢复原值');
});

test('EditFormPanel 错误定位、保存等待、重复提交与恢复', async ({ page }) => {
  await page.goto('/edit-form-panel');
  const group = page.getByRole('region', { name: '错误定位与等待保存' });
  const name = group.getByRole('textbox', { name: '编辑名称' });
  await name.fill('一'); await group.getByRole('button', { name: '保存', exact: true }).click();
  await expect(group.getByRole('alert')).toBeFocused();
  await group.getByRole('link', { name: '报告名称至少两个字' }).click();
  await expect(name).toBeFocused();
  await name.fill('有效名称'); await name.press('Enter');
  await expect(page.getByTestId('edit-requests')).toHaveText('保存请求：1；等待结果');
  await name.press('Enter');
  await expect(page.getByTestId('edit-requests')).toHaveText('保存请求：1；等待结果');
  await expect(group.getByRole('button', { name: '取消', exact: true })).toBeDisabled();
  await expect(name).toBeEnabled();
  await group.getByRole('button', { name: '模拟保存失败' }).click();
  await expect(group.getByRole('link', { name: '该名称已存在，请换一个名称' })).toBeVisible();
  await expect(name).toHaveValue('有效名称');
  await group.getByRole('button', { name: '保存', exact: true }).click();
  await group.getByRole('button', { name: '确认保存成功' }).click();
  await expect(page.getByTestId('edit-requests')).toHaveText('保存请求：2；可以编辑');
});

async function editWorkflow(page: Page, touch = false) {
  const activate = (target: Locator) => touch ? target.tap() : target.click();
  await activate(page.getByRole('button', { name: '查看 月度报告', exact: true }));
  const drawer = page.getByRole('dialog', { name: '报告详情', exact: true });
  await expect(drawer).toBeVisible();
  await activate(drawer.getByRole('button', { name: '编辑报告', exact: true }));
  const dialog = page.getByRole('dialog', { name: '编辑报告', exact: true });
  await dialog.getByRole('textbox', { name: '报告名称' }).fill('未保存的草稿');
  await dialog.getByRole('combobox', { name: '报告状态' }).selectOption('draft');
  await activate(dialog.getByRole('button', { name: '取消', exact: true }));
  await activate(drawer.getByRole('button', { name: '编辑报告', exact: true }));
  await expect(dialog.getByRole('textbox', { name: '报告名称' })).toHaveValue('月度报告');
  await expect(dialog.getByRole('combobox', { name: '报告状态' })).toHaveValue('ready');
  await dialog.getByRole('textbox', { name: '报告名称' }).fill('已确认的月报');
  await activate(dialog.getByRole('button', { name: '检查并保存' }));
  const confirmation = page.getByRole('dialog', { name: '保存报告修改', exact: true });
  await activate(confirmation.getByRole('button', { name: '取消', exact: true }));
  await expect(dialog.getByRole('textbox', { name: '报告名称' })).toHaveValue('已确认的月报');
  await activate(dialog.getByRole('button', { name: '检查并保存' }));
  await activate(confirmation.getByRole('button', { name: '确认保存', exact: true }));
  await expect(dialog).not.toBeVisible();
  await expect(drawer.getByRole('heading', { name: '已确认的月报', exact: true })).toBeVisible();
  await activate(drawer.getByRole('button', { name: '关闭', exact: true }));
  await expect(page.getByRole('rowheader', { name: '已确认的月报', exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: '报告操作结果' })).toContainText('已保存：已确认的月报');
}

test('综合流程：筛选、空结果、排序分页选择、详情与确认保存', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/report-workflow');
  const filters = page.getByRole('region', { name: '报告筛选', exact: true });
  const query = filters.getByRole('searchbox', { name: '搜索报告' });
  await query.fill('无此报告'); await query.press('Enter');
  await expect(page.getByRole('heading', { name: '暂无结果', exact: true })).toBeVisible();
  await filters.getByRole('button', { name: '清空条件' }).click();
  await filters.getByRole('combobox', { name: '报告状态' }).selectOption('ready');
  await expect(page.getByRole('rowheader')).toHaveText(['月度报告', '年度报告']);
  await filters.getByRole('button', { name: '清空条件' }).click();
  await page.getByRole('button', { name: '按条数排序' }).click();
  await expect(page.getByRole('rowheader').first()).toHaveText('季度报告');
  await page.getByRole('checkbox', { name: '选择 季度报告', exact: true }).check();
  await page.getByRole('button', { name: '下一页' }).click();
  await page.getByRole('checkbox', { name: '选择 月度报告', exact: true }).check();
  await expect(page.getByTestId('workflow-selection')).toHaveText('已选 2 份报告');
  await editWorkflow(page);
  expect(errors).toEqual([]);
});

test('新增五页 PC、移动和 PAD 的基本宽度与阅读顺序', async ({ page }) => {
  for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }, { width: 820, height: 1180 }, { width: 1180, height: 820 }]) {
    await page.setViewportSize(viewport);
    for (const route of ['filter-bar', 'data-list-panel', 'detail-panel', 'edit-form-panel', 'report-workflow']) {
      await page.goto('/' + route);
      await expect(page.locator('.example-preview').first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${route} at ${viewport.width}`).toBe(true);
      const layout = await page.locator('.example-comparison').first().evaluate(element => {
        const [source, preview] = Array.from(element.children).map(child => child.getBoundingClientRect());
        return { stacked: preview!.top >= source!.bottom - 1, sideBySide: preview!.left >= source!.right - 1 };
      });
      expect(viewport.width <= 760 ? layout.stacked : layout.sideBySide).toBe(true);
    }
  }
});

test('综合流程离线单文件无需网络也可确认保存', async ({ page, context }) => {
  await context.setOffline(true);
  const requests: string[] = []; page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
  await page.goto(pathToFileURL(resolve('examples/html/report-workflow.html')).href);
  await editWorkflow(page);
  expect(requests).toEqual([]);
});

for (const device of [
  { name: '移动触屏', width: 390, height: 844 },
  { name: 'PAD竖屏触屏', width: 820, height: 1180 },
  { name: 'PAD横屏触屏', width: 1180, height: 820 },
]) test.describe(device.name, () => {
  test.use({ viewport: { width: device.width, height: device.height }, hasTouch: true, isMobile: true });
  test('逐组操作新增例子并检查触屏目标', async ({ page }) => {
    test.setTimeout(60_000);
    const failures: string[] = [];
    page.on('pageerror', error => failures.push(error.message));
    async function checkTargets() {
      expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      const small = await page.locator('.example-preview').evaluateAll(previews => previews.flatMap(preview =>
        Array.from(preview.querySelectorAll<HTMLElement>('button, input:not([type="hidden"]), select, textarea')).filter(element => element.getClientRects().length > 0).flatMap(element => {
          const target = element.matches('input[type="checkbox"], input[type="radio"]') ? element.closest('label') ?? element : element;
          const box = target.getBoundingClientRect();
          return box.width < 44 || box.height < 44 ? [`${element.getAttribute('aria-label') ?? element.textContent}: ${box.width}×${box.height}`] : [];
        })));
      expect(small).toEqual([]);
    }
    await page.goto('/filter-bar'); await checkTargets();
    const filter = page.getByRole('region', { name: '报告筛选', exact: true });
    await filter.getByRole('searchbox').fill('季度');
    await filter.getByRole('button', { name: '搜索', exact: true }).tap();
    await expect(page.getByTestId('filter-results')).toHaveText('季度报告');
    await filter.getByRole('button', { name: '移除 状态：已就绪' }).tap();
    await filter.getByRole('searchbox').fill('');
    await expect(filter.getByRole('button', { name: '移除 名称：季度' })).toBeVisible();
    await expect(filter.getByRole('button', { name: '清空条件' })).toBeEnabled();
    await filter.getByRole('button', { name: '清空条件' }).tap();
    await expect(page.getByTestId('filter-results')).toHaveText('月度报告、季度报告、年度总结');
    const held = page.getByRole('region', { name: '受控条件', exact: true });
    await held.getByRole('button', { name: '移除 地区：北区' }).tap();
    await expect(held.getByRole('button', { name: '移除 地区：北区' })).toBeVisible();
    await page.getByRole('button', { name: '允许移除条件' }).tap();
    await held.getByRole('button', { name: '移除 地区：北区' }).tap();
    await expect(held.getByRole('button', { name: '移除 地区：北区' })).toHaveCount(0);
    await held.getByRole('button', { name: '搜索', exact: true }).tap();
    await page.getByRole('button', { name: '确认载入完成' }).tap();

    await page.goto('/data-list-panel'); await checkTargets();
    const list = page.getByRole('region', { name: '报告列表', exact: true });
    await list.getByRole('checkbox', { name: '选择 月度报告', exact: true }).tap();
    await list.getByRole('button', { name: '下一页' }).tap();
    await list.getByRole('checkbox', { name: '选择 年度报告', exact: true }).tap();
    await expect(page.getByTestId('panel-selection')).toHaveText('已选：month、year');
    await list.getByRole('button', { name: '上一页' }).tap();
    const stateGroup = page.getByRole('region', { name: '处理载入、失败和空页', exact: true });
    await stateGroup.getByRole('button', { name: '载入失败', exact: true }).tap();
    await stateGroup.getByRole('button', { name: '重试' }).tap();
    await stateGroup.getByRole('button', { name: '仅保留第一条' }).tap();
    await stateGroup.getByRole('button', { name: '上一页' }).tap();
    await expect(stateGroup.getByRole('rowheader')).toHaveText(['月度报告']);

    await page.goto('/detail-panel'); await checkTargets();
    await page.getByRole('button', { name: '隐藏空节' }).tap();
    await expect(page.getByRole('heading', { name: '补充说明' })).toHaveCount(0);
    await page.getByRole('button', { name: '查看来源说明' }).tap();
    await expect(page.getByTestId('detail-action')).toHaveText('已打开来源说明');
    await page.getByRole('button', { name: '模拟详情失败' }).tap();
    await page.getByRole('button', { name: '重试' }).tap();

    await page.goto('/edit-form-panel'); await checkTargets();
    const native = page.getByRole('region', { name: '原生字段与提交来源' });
    await native.getByRole('textbox', { name: '报告名称' }).fill('触屏报告');
    await native.getByRole('button', { name: '保存', exact: true }).tap();
    await expect(page.getByTestId('edit-native-result')).toHaveText('触屏报告；来源：save');
    const editor = page.getByRole('region', { name: '错误定位与等待保存' });
    await editor.getByRole('textbox', { name: '编辑名称' }).fill('一');
    await editor.getByRole('button', { name: '保存', exact: true }).tap();
    await editor.getByRole('link', { name: '报告名称至少两个字' }).tap();
    await expect(editor.getByRole('textbox', { name: '编辑名称' })).toBeFocused();
    await editor.getByRole('textbox', { name: '编辑名称' }).fill('触屏保存');
    await editor.getByRole('button', { name: '保存', exact: true }).tap();
    await editor.getByRole('button', { name: '确认保存成功' }).tap();
    await expect(page.getByTestId('edit-requests')).toHaveText('保存请求：1；可以编辑');

    await page.goto('/report-workflow'); await checkTargets();
    await editWorkflow(page, true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    expect(failures).toEqual([]);
  });
});
