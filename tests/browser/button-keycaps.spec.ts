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
      scale: style.scale,
    };
  });
}

test('六款键帽以 15° 俯视投影呈现并保持热区、悬停和回弹', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/button-keycaps');
  const samples = page.locator('.keycap-sample');
  await expect(samples).toHaveCount(6);
  const colors = new Set<string>();
  const angle = Math.PI / 12;
  const travel = 5 * Math.sin(angle);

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
    const [scaleX, scaleY] = rest.scale.split(' ').map(Number);
    expect(scaleX).toBe(1);
    expect(scaleY).toBeCloseTo(Math.cos(angle), 5);
    expect(rest.filter).toBe('brightness(1)');
    colors.add(rest.color);
    expect(new Set([rest.color, (await face(cancel)).color, (await face(download)).color]).size).toBe(3);
    const bounds = (await save.boundingBox())!;
    const iconTop = (await icon.boundingBox())!.y;
    const labelTop = (await label.boundingBox())!.y;

    await save.hover();
    await expect.poll(() => face(save)).toMatchObject({ filter: 'brightness(1.08)', offset: rest.offset, scale: rest.scale });
    await page.mouse.down();
    await expect.poll(() => face(save)).toMatchObject({ filter: 'brightness(0.94)', scale: rest.scale });
    const pressed = await face(save);
    const [offsetX, offsetY] = pressed.offset.split(' ').map(value => Number.parseFloat(value));
    expect(offsetX).toBe(0);
    expect(offsetY).toBeCloseTo(travel, 2);
    expect(await save.boundingBox()).toEqual(bounds);
    expect((await icon.boundingBox())!.y).toBeCloseTo(iconTop + travel, 1);
    expect((await label.boundingBox())!.y).toBeCloseTo(labelTop + travel, 1);
    expect(pressed.shadow).not.toBe(rest.shadow);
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

test('配置区同时显示 JSX 和配色、透明度、阴影及状态效果', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/button-keycaps#keycap-configurations');
  const configurations = page.getByRole('region', { name: '外观配置与代码' });
  await expect.poll(() => configurations.evaluate(node => node.getBoundingClientRect().top)).toBeLessThanOrEqual(25);
  await expect(configurations.getByRole('heading', { level: 3 })).toHaveCount(4);

  for (const [title, variable] of [
    ['配色', '--bu-button-fg'],
    ['透明度', 'opacity'],
    ['阴影', '--bu-button-shadow'],
    ['交互状态', '--bu-button-active-bg'],
  ]) {
    const group = configurations.getByRole('region', { name: title, exact: true });
    const source = group.getByLabel(`${title} JSX 代码`);
    await expect(source).toContainText("import 'block-ui/button/keycap.css';");
    await expect(source).toContainText(variable);
    const code = (await source.boundingBox())!;
    const preview = (await group.locator('.keycap-config-preview').boundingBox())!;
    expect(preview.x).toBeGreaterThanOrEqual(code.x + code.width);
  }

  const colors = configurations.getByRole('region', { name: '配色', exact: true });
  const violet = colors.getByRole('button', { name: '雾紫' });
  expect((await face(colors.getByRole('button', { name: '深靛蓝' }))).color).toBe('rgb(38, 61, 111)');
  expect((await face(violet)).color).toBe('rgb(214, 201, 244)');
  await violet.press('Space');
  await expect(colors.getByRole('status')).toHaveText('已试用 雾紫');

  const opacity = configurations.getByRole('region', { name: '透明度' });
  expect((await face(opacity.getByRole('button', { name: '键面 40%' }))).color).toBe('rgba(141, 192, 246, 0.4)');
  expect((await face(opacity.getByRole('button', { name: '键面 80%' }))).color).toBe('rgba(141, 192, 246, 0.8)');
  await expect(opacity.getByRole('button', { name: '整钮 75%' })).toHaveCSS('opacity', '0.75');

  const shadows = configurations.getByRole('region', { name: '阴影' });
  expect((await face(shadows.getByRole('button', { name: '贴面阴影' }))).shadow).toContain('0px 2px 3px 0px');
  expect((await face(shadows.getByRole('button', { name: '深投影' }))).shadow).toContain('0px 5px 10px 0px');

  const states = configurations.getByRole('region', { name: '交互状态' });
  const enabled = states.getByRole('button', { name: '悬停或按下' });
  await enabled.hover();
  expect((await face(enabled)).color).toBe('rgb(218, 235, 255)');
  await page.mouse.down();
  expect((await face(enabled)).color).toBe('rgb(173, 202, 238)');
  await page.mouse.up();
  await expect(states.getByRole('status')).toHaveText('已试用 悬停或按下');
  const disabled = states.getByRole('button', { name: '禁用样式' });
  await expect(disabled).toBeDisabled();
  expect((await face(disabled)).color).toBe('rgb(231, 224, 236)');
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
      const configuration = page.getByRole('region', { name: '透明度' });
      const source = (await configuration.getByLabel('透明度 JSX 代码').boundingBox())!;
      const preview = (await configuration.locator('.keycap-config-preview').boundingBox())!;
      if (viewport.width <= 860) {
        expect(preview.y).toBeGreaterThanOrEqual(source.y + source.height);
      } else {
        expect(preview.x).toBeGreaterThanOrEqual(source.x + source.width);
      }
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
  await expect(page.getByLabel('透明度 JSX 代码')).toContainText('rgb(141 192 246 / 40%)');
  const panel = page.getByRole('region', { name: '透明键帽' });
  const save = panel.getByRole('button', { name: '保存', exact: true });
  const icon = panel.getByRole('button', { name: '保存中' }).locator('.bu-button__icon');
  expect(await save.evaluate(node => getComputedStyle(node, '::before').transitionDuration)).toBe('0s');
  expect(await icon.evaluate(node => getComputedStyle(node, '::after').animationName)).toBe('none');
  await save.evaluate(node => {
    node.style.setProperty('--bu-button-bg', 'rgb(165 208 255 / 60%)');
    node.style.setProperty('--bu-button-shadow', '0 2px 5px rgb(15 23 42 / 22%)');
  });
  expect(await face(save)).toMatchObject({
    color: 'rgba(165, 208, 255, 0.6)',
    shadow: 'rgba(15, 23, 42, 0.22) 0px 2px 5px 0px',
  });
  await save.click();
  await expect(panel.getByRole('status')).toHaveText('已提交示例报告');

  const rgb = page.getByRole('region', { name: 'RGB 边光' }).getByRole('button', { name: '保存', exact: true });
  const rail = () => rgb.evaluate(node => {
    const style = getComputedStyle(node, '::after');
    return { size: Number.parseFloat(style.blockSize), bottom: style.insetBlockEnd, duration: style.transitionDuration };
  });
  const raised = await rail();
  expect(raised.duration).toBe('0s');
  expect(raised.size).toBeCloseTo(8 * Math.sin(Math.PI / 12), 1);
  await rgb.hover();
  await page.mouse.down();
  expect(await rail()).toMatchObject({ size: 1, bottom: raised.bottom });
  await page.mouse.up();

  await page.emulateMedia({ forcedColors: 'active' });
  expect(await save.evaluate(node => getComputedStyle(node, '::before').content)).toBe('none');
  expect(await rgb.evaluate(node => getComputedStyle(node, '::after').content)).toBe('none');
  await save.press('Space');
  await expect(save).toHaveCSS('outline-style', 'solid');
});
