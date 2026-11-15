import { test, expect, type Locator, type Route } from '@playwright/test';

const frame = (image: Locator) => image.locator('..');

test.describe('Image 真实消费', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/fixture');
    await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  });

  test('原生img属性、加载尺寸与框架class、当前img ref', async ({ page }) => {
    const image = page.getByTestId('image-native');
    await expect(image).toHaveRole('img'); await expect(image).toHaveAccessibleName('报告封面');
    await expect(image).toHaveAttribute('id', 'image-native'); await expect(image).toHaveAttribute('loading', 'eager');
    await expect(image).toHaveAttribute('decoding', 'async'); await expect(image).toHaveAttribute('title', '封面说明');
    await expect(image).toHaveJSProperty('naturalWidth', 320);
    await expect(frame(image)).toHaveClass(/consumer-image/);
    const box = (await frame(image).boundingBox())!; expect(box.width).toBeCloseTo(160, 1); expect(box.height).toBeCloseTo(80, 1);
    await page.getByRole('button', { name: '读取图片节点' }).click();
    await expect(page.getByTestId('image-event')).toHaveText('IMG:切换封面');
  });

  test('水合前已失败的缓存图、默认替代文字/0、空地址与装饰语义', async ({ page }) => {
    let capture!: (route: Route) => void;
    const blocked = new Promise<Route>(resolve => { capture = resolve; });
    await page.route('**/client.js', route => capture(route));
    await page.reload({ waitUntil: 'commit' });
    const script = await blocked;
    const cached = page.getByTestId('image-cached-error');
    await expect(cached).toHaveJSProperty('complete', true); await expect(cached).toHaveJSProperty('naturalWidth', 0);
    await expect(frame(cached)).not.toHaveAttribute('data-error');
    await script.continue(); await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
    await expect(frame(cached)).toHaveAttribute('data-error', ''); await expect(frame(cached)).toHaveAccessibleName('缓存前已失败');
    await expect(frame(cached).locator('.bu-image__fallback')).toHaveText('缓存前已失败');
    const empty = page.getByTestId('image-empty'); await expect(empty).not.toHaveAttribute('src');
    await expect(frame(empty)).toHaveAccessibleName('未选择图片');
    const zero = page.getByTestId('image-zero'); await expect(frame(zero).locator('.bu-image__fallback')).toHaveText('0');
    await expect(frame(zero)).toHaveAccessibleName('零占位');
    const decorative = page.getByTestId('image-decorative-error'); await expect(frame(decorative)).toHaveAttribute('aria-hidden', 'true');
    expect(await frame(decorative).ariaSnapshot()).toBe('');
    await expect(page.getByTestId('image-decorative')).toHaveAttribute('alt', '');
    await expect(page.getByRole('img', { name: '调用方图片名称', exact: true })).toBeVisible();
    await expect(page.getByRole('img', { name: '外部图片名称', exact: true })).toBeVisible();
  });

  test('更换src或srcSet可恢复，原生事件与ref均指向当前img', async ({ page }) => {
    const image = page.getByTestId('image-changing');
    await expect(frame(image)).toHaveAttribute('data-error', '');
    await page.getByRole('button', { name: '恢复封面' }).click();
    await expect(image).toHaveJSProperty('naturalWidth', 320); await expect(frame(image)).not.toHaveAttribute('data-error');
    await expect(page.getByTestId('image-event')).toHaveText('load:IMG:320');
    await page.getByRole('button', { name: '读取图片节点' }).click(); await expect(page.getByTestId('image-event')).toHaveText('IMG:切换封面');
    await page.getByRole('button', { name: '破坏封面' }).click(); await expect(frame(image)).toHaveAttribute('data-error', '');
    await expect(page.getByTestId('image-event')).toHaveText('error:IMG');
    await page.getByRole('button', { name: '候选图恢复' }).click();
    await expect(image).toHaveJSProperty('naturalWidth', 320); await expect(frame(image)).not.toHaveAttribute('data-error');
    await expect(page.getByTestId('image-event')).toHaveText('load:IMG:320');
  });

  test('旧资源晚到错误不会覆盖新资源状态', async ({ page }) => {
    let capture!: (route: Route) => void;
    const blocked = new Promise<Route>(resolve => { capture = resolve; });
    await page.route('**/slow-image.png', route => capture(route));
    await page.getByRole('button', { name: '延迟封面' }).click(); const old = await blocked;
    await page.getByRole('button', { name: '恢复封面' }).click();
    const image = page.getByTestId('image-changing'); await expect(image).toHaveJSProperty('naturalWidth', 320);
    await old.fulfill({ contentType: 'image/png', body: Buffer.from([0]) });
    await page.waitForLoadState('networkidle');
    await expect(frame(image)).not.toHaveAttribute('data-error');
    await expect(page.getByTestId('image-event')).toHaveText('load:IMG:320');
  });

  test('原生srcSet/sizes随窗口选图，失败后新候选成功可以恢复', async ({ page }) => {
    await page.route('**/image-candidate-*', async route => {
      const small = route.request().url().endsWith('small.png');
      await route.fulfill({ contentType: small ? 'image/png' : 'image/svg+xml',
        body: small ? Buffer.from([0]) : '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320"><rect width="640" height="320" fill="#2563eb"/></svg>' });
    });
    await page.setViewportSize({ width: 390, height: 900 });
    await page.getByRole('button', { name: '启用原生候选' }).click();
    const image = page.getByTestId('image-responsive');
    await expect(frame(image)).toHaveAttribute('data-error', '');
    await expect(image).toHaveJSProperty('naturalWidth', 0);
    await expect(image).toHaveJSProperty('currentSrc', new URL('/image-candidate-small.png', page.url()).href);
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(image).toHaveJSProperty('naturalWidth', 640);
    await expect(image).toHaveJSProperty('currentSrc', new URL('/image-candidate-large.svg', page.url()).href);
    await expect(frame(image)).not.toHaveAttribute('data-error');
    await expect(image).toHaveAttribute('sizes', '(max-width: 500px) 160px, 640px');
  });

  test('比例、自然尺寸/非法值、局部imageStyle、主题及窄区不溢出', async ({ page }) => {
    const ratio = page.getByTestId('image-ratio'); await expect(ratio).toHaveJSProperty('naturalWidth', 320);
    const square = (await frame(ratio).boundingBox())!; expect(square.width).toBeCloseTo(200, 1); expect(square.height).toBeCloseTo(200, 1);
    await expect(ratio).toHaveCSS('object-fit', 'cover');
    for (const name of ['image-intrinsic', 'image-invalid']) {
      const image = page.getByTestId(name); await expect(image).toHaveJSProperty('naturalWidth', 320);
      const box = (await frame(image).boundingBox())!; expect(box.width).toBeCloseTo(320, 1); expect(box.height).toBeCloseTo(160, 1);
    }
    const custom = page.getByTestId('image-custom');
    const box = (await frame(custom).boundingBox())!; expect(box.width).toBeCloseTo(120, 1); expect(box.height).toBeCloseTo(120, 1);
    await expect(custom).toHaveCSS('object-fit', 'contain'); await expect(custom).toHaveCSS('object-position', '10% 20%');
    await expect(frame(custom)).toHaveCSS('border-radius', '20px'); await expect(frame(custom)).toHaveCSS('background-color', 'rgb(220, 252, 231)');
    await expect(frame(page.getByTestId('image-reset'))).toHaveCSS('border-radius', '8px');
    await expect(frame(page.getByTestId('image-reset'))).toHaveCSS('background-color', 'rgb(241, 245, 249)');
    await expect(frame(page.getByTestId('image-dark'))).toHaveCSS('color', 'rgb(203, 213, 225)');
    const narrow = frame(page.getByTestId('image-narrow'));
    expect((await narrow.boundingBox())!.width).toBeCloseTo(120, 1);
    expect(await narrow.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
  });
});

for (const width of [1280, 390]) {
  test(`Image 四组代码/UI、图注、比例和失败恢复 ${width}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 900 }); await page.goto('/image');
    const comparisons = page.locator('.example-comparison'); await expect(comparisons).toHaveCount(4);
    for (const comparison of await comparisons.all()) {
      const source = comparison.locator('.example-source'), preview = comparison.locator('.example-preview');
      await expect(source).toContainText('<Image'); await expect(preview).toBeVisible();
      const a = (await source.boundingBox())!, b = (await preview.boundingBox())!;
      if (width > 760) { expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1); }
      else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
    }
    const cover = page.getByTestId('image-example-cover'); await cover.scrollIntoViewIfNeeded(); await expect(cover).toHaveJSProperty('naturalWidth', 320);
    const contain = page.getByTestId('image-example-contain'); await expect(contain).toHaveCSS('object-fit', 'contain');
    const square = (await frame(cover).boundingBox())!; expect(square.width).toBeCloseTo(160, 1); expect(square.height).toBeCloseTo(160, 1);
    await expect(page.getByRole('img', { name: '可恢复插图', exact: true })).toHaveText('插图暂不可用');
    await page.getByRole('button', { name: '恢复图片', exact: true }).click();
    await expect(page.getByRole('img', { name: '可恢复插图', exact: true })).toHaveJSProperty('naturalWidth', 320);
    await expect(page.getByRole('status')).toHaveText('图片已恢复');
    await page.getByRole('button', { name: '模拟失败', exact: true }).click();
    await expect(page.getByRole('img', { name: '可恢复插图', exact: true })).toHaveText('插图暂不可用');
    await page.getByRole('button', { name: '阅读图注', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('已阅读报告插图说明');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}
