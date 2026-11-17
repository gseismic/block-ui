import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';

let bundles: { javascript: string; css: string }[];
test.beforeAll(async () => {
  const { consumer } = JSON.parse(await readFile(path.resolve('.artifacts/consumer-result.json'), 'utf8'));
  bundles = await Promise.all([
    ['price-text', 'number-text'], ['number-text', 'price-text'],
  ].map(async order => {
    const output = await build({ stdin: { contents: `import { createRoot } from 'react-dom/client';
      import { ReviewBoundaryFixture } from './ReviewBoundaryFixture.js';
      ${[...order, 'combobox', 'multi-select', 'dialog', 'popover', 'file-upload'].map(name => `import 'block-ui/${name}/style.css';`).join('\n')}
      createRoot(document.getElementById('root')).render(<ReviewBoundaryFixture />);`, resolveDir: consumer, loader: 'tsx' },
      bundle: true, write: false, outdir: 'boundary-fixture', format: 'iife', jsx: 'automatic', target: 'es2022',
      define: { 'process.env.NODE_ENV': '"production"' }, minify: true });
    return { javascript: output.outputFiles.find(file => file.path.endsWith('.js'))!.text,
      css: output.outputFiles.find(file => file.path.endsWith('.css'))!.text };
  }));
});

async function mount(page: Page, order = 0) {
  const bundle = bundles[order]!;
  await page.route('**/review-boundaries', route => route.fulfill({ contentType: 'text/html', body:
    `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>${bundle.css}</style><div id="root"></div><script>${bundle.javascript}</script></html>` }));
  await page.goto('/review-boundaries');
  await expect(page.getByRole('button', { name: '同时挂载嵌套窗口' })).toBeVisible();
}

for (const kind of ['单选', '多选']) {
  test(`React onReset 取消后保留${kind}业务值，放行后恢复默认`, async ({ page }) => {
    await mount(page);
    const input = page.getByRole('combobox', { name: `重置${kind}`, exact: true });
    await input.fill('季度'); await input.press('Enter'); await input.press('Escape');
    const values = () => page.locator(kind === '单选' ? '#boundary-combo' : '#boundary-multi')
      .evaluate((form: HTMLFormElement) => new FormData(form).getAll('report'));
    expect(await values()).toEqual(kind === '单选' ? ['quarter'] : ['month', 'quarter']);
    await page.getByRole('button', { name: `重置${kind}表单` }).click();
    // 等待 reset 的异步处理后再读 FormData，避免用例在错误发生前通过。
    await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 20)));
    expect(await values()).toEqual(kind === '单选' ? ['quarter'] : ['month', 'quarter']);
    await page.getByLabel('取消选择重置').uncheck();
    await page.getByRole('button', { name: `重置${kind}表单` }).click();
    await expect.poll(values).toEqual(['month']);
  });
}

test('同时打开的嵌套模态以子窗为顶层，逐层 Esc、回焦与锁恢复', async ({ page }) => {
  await mount(page);
  await page.evaluate(() => document.documentElement.style.setProperty('overflow', 'scroll', 'important'));
  const trigger = page.getByRole('button', { name: '同时挂载嵌套窗口' }); await trigger.click();
  await expect(page.getByRole('button', { name: '内窗焦点', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('modal-events')).toHaveText('inner:escape');
  await expect(page.getByRole('dialog', { name: '同时打开外窗', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '外窗焦点', exact: true })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');
  await page.keyboard.press('Escape'); await expect(page.getByTestId('modal-events')).toHaveText('inner:escape,outer:escape');
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => [document.documentElement.style.overflow, document.documentElement.style.getPropertyPriority('overflow')])).toEqual(['scroll', 'important']);
});

test('嵌套模态整树卸载与布局期间取消挂载不遗留 open 或滚动锁', async ({ page }) => {
  await mount(page); await page.getByRole('button', { name: '同时挂载嵌套窗口' }).click();
  await page.getByRole('button', { name: '卸载嵌套窗口' }).click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
  await page.getByRole('button', { name: '挂载后立即卸载窗口' }).click();
  await expect(page.getByRole('dialog', { name: '短暂窗口' })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});

test('祖先初焦引起宿主同步更新时，内窗仍按最新初焦配置打开', async ({ page }) => {
  await mount(page); await page.getByRole('button', { name: '初焦时更新内窗配置' }).click();
  await expect(page.getByRole('button', { name: '更新后的内窗焦点' })).toBeFocused();
  await expect(page.getByRole('dialog', { name: '焦点更新内窗', exact: true })).toBeVisible();
  for (let index = 0; index < 3; index++) await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});

for (const reject of [false, true]) {
  test(`一次遮罩点击只请求关闭最上层浮层，拒绝关闭=${reject}`, async ({ page }) => {
    await mount(page); await page.getByRole('button', { name: '打开遮罩回归窗口' }).click();
    if (reject) await page.getByLabel('拒绝浮层关闭').check();
    await page.getByRole('button', { name: '打开遮罩内浮层' }).click();
    await page.mouse.click(2, 2);
    await expect(page.getByTestId('outside-events')).toHaveText('popover:outside');
    await expect(page.getByRole('dialog', { name: '遮罩回归窗口', exact: true })).toBeVisible();
    if (!reject) {
      await page.mouse.click(2, 2);
      await expect(page.getByTestId('outside-events')).toHaveText('popover:outside,dialog:outside');
      await expect(page.getByRole('dialog', { name: '遮罩回归窗口', exact: true })).toBeHidden();
    }
  });
}

test('遮罩关闭尊重宿主 pointerdown 取消和从窗内拖到遮罩', async ({ page }) => {
  await mount(page); await page.getByRole('button', { name: '打开遮罩回归窗口' }).click();
  await page.getByLabel('阻止遮罩按下').check(); await page.mouse.click(2, 2);
  await expect(page.getByTestId('outside-events')).toHaveText('');
  await page.getByLabel('阻止遮罩按下').uncheck();
  const bounds = (await page.getByRole('dialog', { name: '遮罩回归窗口', exact: true }).boundingBox())!;
  await page.mouse.move(bounds.x + 5, bounds.y + 5); await page.mouse.down(); await page.mouse.move(2, 2); await page.mouse.up();
  await expect(page.getByTestId('outside-events')).toHaveText('');
  await page.mouse.click(2, 2); await expect(page.getByTestId('outside-events')).toHaveText('dialog:outside');
});

async function dragFiles(page: Page, name: string, kind: string) {
  return page.getByRole('group', { name: '分组附件', exact: true }).locator('.bu-file-upload__select')
    .evaluate((element, options) => {
      const transfer = new DataTransfer(); transfer.items.add(new File(['x'], options.name, { type: 'text/plain' }));
      const event = new DragEvent(options.kind, { bubbles: true, cancelable: true, dataTransfer: transfer });
      element.dispatchEvent(event); return event.defaultPrevented;
    }, { name, kind });
}

test('FileUpload 遵守 fieldset 实际禁用，恢复后可选择与拖放', async ({ page }) => {
  await mount(page);
  const group = page.getByRole('group', { name: '分组附件', exact: true }), input = group.locator('input[type=file]');
  await expect(input).toBeDisabled(); await expect(group.getByRole('button')).toBeDisabled();
  expect(await dragFiles(page, 'report.csv', 'dragenter')).toBe(false);
  await expect(group.locator('[data-dragging]')).toHaveCount(0);
  await dragFiles(page, 'report.csv', 'drop'); await dragFiles(page, 'rejected.txt', 'drop');
  await input.setInputFiles({ name: 'report.csv', mimeType: 'text/csv', buffer: Buffer.from('x') });
  await expect(page.getByTestId('file-events')).toHaveText('0:0');
  await page.getByRole('button', { name: '切换附件组禁用' }).click();
  expect(await dragFiles(page, 'report.csv', 'dragenter')).toBe(true);
  await expect(group.locator('[data-dragging]')).toHaveCount(1);
  await dragFiles(page, 'report.csv', 'drop');
  await input.setInputFiles({ name: 'report.csv', mimeType: 'text/csv', buffer: Buffer.from('x') });
  await expect(page.getByTestId('file-events')).toHaveText('2:0');
});

test('FileUpload 尊重禁用 fieldset 首个 legend 的原生例外', async ({ page }) => {
  await mount(page);
  const group = page.getByRole('group', { name: '分组附件', exact: true });
  await group.evaluate(element => element.closest('fieldset')!.querySelector('legend')!.append(element));
  await expect(group.locator('input[type=file]')).toBeEnabled();
  await dragFiles(page, 'legend.csv', 'drop'); await expect(page.getByTestId('file-events')).toHaveText('1:0');
});

for (const order of [0, 1]) {
  test(`PriceText 公开变量映射与实例隔离不依赖基础样式顺序 ${order}`, async ({ page }) => {
    await mount(page, order);
    await expect(page.getByTestId('boundary-price')).toHaveCSS('color', 'rgb(255, 0, 0)');
    for (const id of ['boundary-price-default', 'boundary-price-isolated', 'boundary-number']) {
      await expect(page.getByTestId(id)).toHaveCSS('color', 'rgb(0, 0, 128)');
    }
    await page.addStyleTag({ content: '.boundary-price-custom { --bu-price-text-fg: rgb(0, 128, 0); }' });
    await page.getByTestId('boundary-price-default').evaluate(element => element.classList.add('boundary-price-custom'));
    await expect(page.getByTestId('boundary-price-default')).toHaveCSS('color', 'rgb(0, 128, 0)');
  });
}

test('compact 的小数只在最终摘要精度舍入', async ({ page }) => {
  await mount(page); await expect(page.getByTestId('boundary-compact').locator('[aria-hidden]')).toHaveText('1.23K');
  await expect(page.getByTestId('boundary-compact').locator('.bu-number-text__accessible')).toHaveText('1,234.5');
});
