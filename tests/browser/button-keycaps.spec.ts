import { test, expect, type Locator } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

function face(button: Locator) {
  return button.evaluate(node => {
    const style = getComputedStyle(node, '::before');
    return {
      color: style.backgroundColor,
      shadow: style.boxShadow,
      filter: style.filter,
      offset: style.translate,
    };
  });
}

test('六款键帽保持热区，悬停提亮、按下收缩、释放回弹', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/button-keycaps');
  const samples = page.locator('.keycap-sample');
  await expect(samples).toHaveCount(6);
  const colors = new Set<string>();

  for (const sample of await samples.all()) {
    const save = sample.getByRole('button', { name: '保存', exact: true });
    const cancel = sample.getByRole('button', { name: '取消' });
    const download = sample.getByRole('button', { name: '下载报告' });
    const busy = sample.getByRole('button', { name: '保存中' });
    const icon = save.locator('.bu-button__icon');
    const label = save.locator('.bu-button__label');
    await save.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);

    const rest = await face(save);
    expect(rest.filter).toBe('brightness(1)');
    colors.add(rest.color);
    expect(new Set([rest.color, (await face(cancel)).color, (await face(download)).color]).size).toBe(3);
    const bounds = (await save.boundingBox())!;
    const iconTop = (await icon.boundingBox())!.y;
    const labelTop = (await label.boundingBox())!.y;

    await save.hover();
    await expect.poll(() => face(save)).toMatchObject({ filter: 'brightness(1.08)', offset: rest.offset });
    await page.mouse.down();
    await expect.poll(() => face(save)).toMatchObject({ filter: 'brightness(0.94)', offset: '0px 3px' });
    expect(await save.boundingBox()).toEqual(bounds);
    expect((await icon.boundingBox())!.y).toBeCloseTo(iconTop + 3);
    expect((await label.boundingBox())!.y).toBeCloseTo(labelTop + 3);
    expect((await face(save)).shadow).not.toBe(rest.shadow);
    await page.mouse.up();
    await expect.poll(() => face(save)).toMatchObject({ filter: 'brightness(1.08)', offset: rest.offset });
    await expect(sample.getByRole('status')).toHaveText('已提交示例报告');

    await expect(busy).toBeDisabled();
    await expect(busy).toHaveAttribute('aria-busy', 'true');
    await expect(busy.locator('.bu-button__label')).toHaveCSS('opacity', '1');
    const spinner = busy.locator('.bu-button__icon');
    expect(await spinner.evaluate(node => getComputedStyle(node, '::after').borderTopStyle)).toBe('dotted');
    await busy.hover();
    expect(await face(busy)).toEqual(rest);
  }
  expect(colors.size).toBe(6);
});

test('松开到控件之外取消，键盘可提交并下载，加载按钮保持禁用', async ({ page }) => {
  await page.goto('/button');
  await page.getByRole('link', { name: '查看机械键帽按钮' }).click();
  const panel = page.getByRole('region', { name: '经典双色' });
  const save = panel.getByRole('button', { name: '保存', exact: true });
  const status = panel.getByRole('status');
  const rest = await face(save);
  await save.hover();
  await page.mouse.down();
  await page.mouse.move(0, 0);
  await page.mouse.up();
  await expect.poll(() => face(save)).toEqual(rest);
  await expect(status).toBeEmpty();

  await save.press('Space');
  await expect(save).toHaveCSS('outline-style', 'solid');
  await expect(status).toHaveText('已提交示例报告');
  await panel.getByRole('button', { name: '取消' }).press('Enter');
  await expect(status).toHaveText('已取消保存');
  await panel.getByRole('button', { name: '保存中' }).evaluate(node => (node as HTMLButtonElement).click());
  await expect(status).toHaveText('已取消保存');

  const download = page.waitForEvent('download');
  await panel.getByRole('button', { name: '下载报告' }).press('Enter');
  expect((await download).suggestedFilename()).toBe('report.txt');
  await expect(status).toHaveText('已发起报告下载');
});

test('窄屏和 PAD 视口支持触控且没有横向溢出', async ({ browser, baseURL }) => {
  for (const viewport of [{ width: 320, height: 780 }, { width: 768, height: 1024 }, { width: 1024, height: 768 }]) {
    const context = await browser.newContext({ baseURL, viewport, hasTouch: true, isMobile: true });
    try {
      const page = await context.newPage();
      await page.goto('/button-keycaps');
      await expect(page.locator('.keycap-sample')).toHaveCount(6);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      const panel = page.getByRole('region', { name: '圆润球帽' });
      const download = (await panel.getByRole('button', { name: '下载报告' }).boundingBox())!;
      expect(download.width).toBe(download.height);
      expect(download.height).toBeGreaterThanOrEqual(44);
      const save = panel.getByRole('button', { name: '保存', exact: true });
      await save.tap();
      await expect(panel.getByRole('status')).toHaveText('已提交示例报告');
      await expect.poll(async () => (await face(save)).filter).toBe('brightness(1)');
    } finally {
      await context.close();
    }
  }
});

test('离线示例保留样式并尊重减少动效和高对比度设置', async ({ page, context }) => {
  await context.setOffline(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(pathToFileURL(resolve('examples/html/button.html')).href);
  await page.getByRole('link', { name: '查看机械键帽按钮' }).click();
  const panel = page.getByRole('region', { name: '透明键帽' });
  const save = panel.getByRole('button', { name: '保存', exact: true });
  const icon = panel.getByRole('button', { name: '保存中' }).locator('.bu-button__icon');
  expect(await save.evaluate(node => getComputedStyle(node, '::before').transitionDuration)).toBe('0s');
  expect(await icon.evaluate(node => getComputedStyle(node, '::after').animationName)).toBe('none');
  await save.click();
  await expect(panel.getByRole('status')).toHaveText('已提交示例报告');
  await page.emulateMedia({ forcedColors: 'active' });
  expect(await save.evaluate(node => getComputedStyle(node, '::before').content)).toBe('none');
  await save.press('Space');
  await expect(save).toHaveCSS('outline-style', 'solid');
});
