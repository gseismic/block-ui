import { expect, type Page } from '@playwright/test';
export const formDevices = [
  { name: 'PC', width: 1280, height: 900, touch: false },
  { name: '移动端', width: 390, height: 844, touch: true },
  { name: 'PAD竖屏', width: 820, height: 1180, touch: true },
  { name: 'PAD横屏', width: 1180, height: 820, touch: true },
];
export async function checkFormExampleLayout(page: Page, component: string, width: number, touch: boolean) {
  await expect(page.locator('.example-comparison')).toHaveCount(4);
  for (const comparison of await page.locator('.example-comparison').all()) {
    const code = comparison.locator('.example-source'), preview = comparison.locator('.example-preview');
    await expect(code).toContainText('<' + component);
    const a = (await code.boundingBox())!, b = (await preview.boundingBox())!;
    if (width > 760) { expect(a.x + a.width).toBeLessThanOrEqual(b.x); expect(Math.abs(a.y - b.y)).toBeLessThan(1); }
    else expect(a.y + a.height).toBeLessThanOrEqual(b.y);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (touch) for (const input of await page.locator('.example-preview .bu-input:visible, .example-preview .bu-time-input:visible, .example-preview .bu-button:visible').all()) expect((await input.boundingBox())!.height).toBeGreaterThanOrEqual(44);
}
