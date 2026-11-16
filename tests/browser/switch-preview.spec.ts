import { test, expect, type FrameLocator } from '@playwright/test';
import { copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

async function assertViewport(frame: FrameLocator, width: number, height: number) {
  await expect.poll(() => frame.locator('html').evaluate(() => [innerWidth, innerHeight])).toEqual([width, height]);
  await expect(frame.locator('iframe')).toHaveCount(0);
  await expect(frame.locator('.example-panel')).toHaveCount(4);
  await expect(frame.locator('pre, code, .example-source, .example-comparison')).toHaveCount(0);
  expect(await frame.locator('.example-panels').evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length)).toBe(width > 760 ? 2 : 1);
  expect(await frame.locator('html').evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

for (const host of [
  { name: 'PC', width: 1440, height: 1000, touch: false },
  { name: '移动端', width: 390, height: 844, touch: true },
  { name: 'PAD', width: 820, height: 1180, touch: true },
]) {
  test.describe(`${host.name}打开Switch样板`, () => {
    test.use({ viewport: { width: host.width, height: host.height }, hasTouch: host.touch, isMobile: host.touch });
    test('三按钮切换真实视口、四组布局与状态保持', async ({ page }) => {
      const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      await page.goto('/switch');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Switch · 设备预览');
      const devices = page.getByRole('group', { name: '预览设备' }), frame = page.frameLocator('#switch-device-frame');
      await expect(devices.getByRole('button')).toHaveCount(3);
      await expect(page.getByRole('status')).toHaveCount(0);
      const initialDocument = await frame.locator('html').elementHandle();
      if (host.width >= 1100) {
        expect((await page.locator('.device-shell').first().boundingBox())!.y).toBeLessThanOrEqual(200);
        expect((await page.locator('.example-code details').first().boundingBox())!.y).toBeLessThanOrEqual(200);
      }
      const code = page.getByRole('region', { name: 'Switch示例代码' }).locator('.example-source');
      await expect(code).toHaveCount(4);
      await expect(code.first()).toBeVisible();
      await expect(code.nth(1)).not.toBeVisible();
      if (host.width <= 760) {
        const previewBox = (await page.getByRole('region', { name: '设备效果' }).boundingBox())!, codeBox = (await page.getByRole('region', { name: 'Switch示例代码' }).boundingBox())!;
        expect(previewBox.y + previewBox.height).toBeLessThanOrEqual(codeBox.y);
      }
      const summary = page.locator('.example-code summary').nth(2);
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.focus(); await summary.press('Enter');
      await expect(code.nth(2)).toBeVisible(); await expect(code.first()).not.toBeVisible();
      await expect(page.locator('.example-code details[open]')).toHaveCount(1);
      // 折叠内容由浏览器跳过布局；比较可见的details与打开代码，不依赖隐藏pre的缓存尺寸。
      const codeLayout = () => page.locator('.example-code details').evaluateAll(elements => elements.map(element => {
        const details = element as HTMLDetailsElement, source = details.querySelector('.example-source')!, box = details.getBoundingClientRect();
        return { text: source.textContent, open: details.open, width: box.width, height: box.height,
          source: details.open ? { width: source.getBoundingClientRect().width, height: source.getBoundingClientRect().height } : null };
      }));
      const initialCode = await codeLayout();
      const notice = frame.getByRole('switch', { name: '接收报告通知', exact: true });
      await notice.check();
      await frame.getByRole('switch', { name: '异常提醒', exact: true }).check();
      await frame.getByRole('button', { name: '保存偏好' }).click();
      await frame.getByRole('switch', { name: '自动归档报告', exact: true }).click();
      await expect(frame.getByTestId('switch-example-save')).toHaveText('设置已保存');
      for (const [name, width, height] of [['移动端', 390, 844], ['PAD', 820, 1180], ['PC', 1280, 900]] as const) {
        const button = devices.getByRole('button', { name, exact: true });
        const box = (await button.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44);
        if (host.touch) await button.tap(); else { await button.focus(); await button.press('Space'); }
        await expect(button).toHaveAttribute('aria-pressed', 'true');
        await expect(devices.locator('[aria-pressed="true"]')).toHaveCount(1);
        await expect(page.getByTestId('switch-device-frame-size')).toContainText(`${width} × ${height}`);
        await assertViewport(frame, width, height);
        expect(await codeLayout()).toEqual(initialCode);
        await expect(notice).toBeChecked();
        await expect(frame.getByRole('switch', { name: '异常提醒', exact: true })).toBeChecked();
        await expect(frame.getByRole('status')).toHaveText('已保存偏好：weekly、alerts');
        await expect(frame.getByRole('switch', { name: '自动归档报告', exact: true })).toBeChecked();
        const english = frame.getByRole('switch', { name: '英文反馈' });
        await english.check(); await expect(english.locator('..').locator('.bu-switch__on')).toHaveText('ON');
        await expect(frame.getByRole('switch', { name: '锁定设置' })).toBeDisabled();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
      expect(await initialDocument!.evaluate(element => element === document.documentElement)).toBe(true);
      await expect(code.nth(2)).toBeVisible();
      await devices.getByRole('button', { name: 'PAD', exact: true }).click();
      const landscape = page.frameLocator('#switch-pad-landscape-frame');
      await expect(page.getByRole('article', { name: 'PAD竖屏预览', exact: true })).toBeVisible();
      await expect(page.getByRole('article', { name: 'PAD横屏预览', exact: true })).toBeVisible();
      if (host.width >= 1100) {
        const portraitBox = (await page.locator('#switch-device-frame').boundingBox())!, landscapeBox = (await page.locator('#switch-pad-landscape-frame').boundingBox())!;
        expect(Math.abs(portraitBox.y - landscapeBox.y)).toBeLessThan(1);
        expect(portraitBox.x + portraitBox.width).toBeLessThan(landscapeBox.x);
        await expect(page.locator('#switch-device-frame')).toBeInViewport();
        await expect(page.locator('#switch-pad-landscape-frame')).toBeInViewport();
      }
      await expect(page.getByRole('button', { name: 'PAD横屏', exact: true })).toHaveCount(0);
      await assertViewport(frame, 820, 1180); await assertViewport(landscape, 1180, 820);
      const landscapeNotice = landscape.getByRole('switch', { name: '接收报告通知', exact: true });
      await landscapeNotice.check();
      await devices.getByRole('button', { name: '移动端', exact: true }).click();
      await expect(page.locator('#switch-pad-landscape-frame')).not.toBeVisible();
      await devices.getByRole('button', { name: 'PAD', exact: true }).click();
      await expect(landscapeNotice).toBeChecked();
      await expect(page.locator('.device-shell[data-kind="pad"]')).toHaveCount(2);
      await frame.getByRole('button', { name: '恢复偏好' }).click();
      await expect(frame.getByRole('switch', { name: '异常提醒', exact: true })).not.toBeChecked();
      await frame.getByRole('checkbox', { name: '模拟保存失败' }).check();
      await frame.getByRole('switch', { name: '自动归档报告', exact: true }).click();
      await expect(frame.getByTestId('switch-example-save')).toHaveText('保存失败，保持原设置');
      await expect(frame.getByRole('switch', { name: '自动归档报告', exact: true })).toBeChecked();
      await assertViewport(frame, 820, 1180);
      expect(await codeLayout()).toEqual(initialCode);
      expect(errors).toEqual([]);
    });
  });
}

test('直接内容入口无递归，外层返回目录可用', async ({ page }) => {
  await page.goto('/switch');
  const link = page.getByRole('link', { name: '打开自适应页面' });
  await expect(link).toHaveAttribute('href', /\/switch\?preview=content$/);
  await link.click(); await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page.locator('.example-comparison')).toHaveCount(4);
  await page.goBack();
  await expect(page.frameLocator('#switch-device-frame').getByRole('link', { name: '← 全部组件' })).toHaveCount(0);
  await page.getByRole('link', { name: '← 全部组件' }).click();
  await expect(page).toHaveURL(/\/index\.html$/);
  await expect(page.getByRole('navigation', { name: '使用例子' })).toBeVisible();
});

test('仅复制Switch单个HTML，断网仍可切换三端与同时操作PAD横竖屏', async ({ page, context }) => {
  const directory = await mkdtemp(join(tmpdir(), 'block-ui-switch-preview-'));
  try {
    const file = join(directory, 'switch.html');
    await copyFile(resolve('examples/html/switch.html'), file);
    const requests: string[] = [], errors: string[] = [];
    page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    page.on('pageerror', error => errors.push(error.message));
    await context.setOffline(true); await page.goto(pathToFileURL(file).href);
    const frame = page.frameLocator('#switch-device-frame');
    await assertViewport(frame, 1280, 900);
    await expect(page.getByRole('status')).toHaveCount(0);
    await frame.getByRole('switch', { name: '接收报告通知', exact: true }).check();
    await page.getByRole('button', { name: '移动端', exact: true }).click();
    await assertViewport(frame, 390, 844);
    await expect(frame.getByRole('switch', { name: '接收报告通知', exact: true })).toBeChecked();
    await page.getByRole('button', { name: 'PAD', exact: true }).click();
    await assertViewport(frame, 820, 1180);
    const landscape = page.frameLocator('#switch-pad-landscape-frame');
    await assertViewport(landscape, 1180, 820);
    await expect(page.locator('#switch-pad-landscape-frame')).toBeVisible();
    await landscape.getByRole('switch', { name: '异常提醒', exact: true }).check();
    await landscape.getByRole('button', { name: '保存偏好' }).click();
    await expect(landscape.getByRole('status')).toHaveText('已保存偏好：weekly、alerts');
    await frame.getByRole('switch', { name: '自动归档报告', exact: true }).click();
    await expect(frame.getByTestId('switch-example-save')).toHaveText('设置已保存');
    expect(requests).toEqual([]); expect(errors).toEqual([]);
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test('加载超时显示失败和重试，外部就绪消息不能伪造成功', async ({ page }) => {
  await page.clock.install();
  await page.route('**/switch?preview=screen', route => route.abort());
  await page.goto('/switch');
  await expect(page.getByRole('status')).toHaveText('正在加载Switch预览…');
  await page.evaluate(() => window.postMessage('block-ui:switch-preview-ready', '*'));
  await page.clock.runFor(10001);
  await expect(page.getByRole('alert')).toContainText('预览未能加载');
  await page.unroute('**/switch?preview=screen');
  await page.getByRole('button', { name: '重新加载', exact: true }).click();
  await expect(page.frameLocator('#switch-device-frame').getByRole('switch', { name: '接收报告通知', exact: true })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveCount(0);
});
