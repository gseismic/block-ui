import { test, expect } from '@playwright/test';
test('FileUpload 原生选择、同文件重选、拒绝与拖放一致', async ({ page }) => {
  await page.goto('/file-upload'); const group = page.getByRole('group', { name: '报告附件', exact: true });
  const chooser = page.waitForEvent('filechooser'); await group.getByRole('button', { name: '选择文件' }).click(); await (await chooser).setFiles({ name: 'report.csv', mimeType: 'text/csv', buffer: Buffer.from('1,2') });
  await expect(page.getByTestId('file-count')).toHaveText('已接收 1 个文件');
  await group.locator('input[type=file]').setInputFiles({ name: 'report.csv', mimeType: 'text/csv', buffer: Buffer.from('1,2') }); await expect(page.getByTestId('file-count')).toHaveText('已接收 2 个文件');
  await group.locator('input[type=file]').setInputFiles([{ name: 'image.png', mimeType: 'image/png', buffer: Buffer.from('a') }, { name: 'large.txt', mimeType: 'text/plain', buffer: Buffer.alloc(1025) }]);
  await expect(group.getByRole('alert')).toContainText('文件类型不符合要求'); await expect(group.getByRole('alert')).toContainText('文件超过 1024 字节限制');
  await group.locator('.bu-file-upload__select').evaluate(element => { const transfer = new DataTransfer(); transfer.items.add(new File(['x'], 'dropped.csv', { type: 'text/csv' })); element.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer })); });
  await expect(page.getByTestId('file-count')).toHaveText('已接收 3 个文件'); await group.getByRole('button', { name: '移除 dropped.csv' }).click(); await expect(page.getByTestId('file-count')).toHaveText('已接收 2 个文件');
  await page.getByRole('button', { name: '暂停附件操作' }).click(); await expect(group.getByRole('button', { name: '选择文件' })).toBeDisabled();
});
test('FileUpload 宿主重试、零进度与明确成功', async ({ page }) => {
  await page.goto('/file-upload'); const group = page.getByRole('group', { name: '归档附件', exact: true }); await expect(group).toContainText('连接中断，请重试。');
  await group.getByRole('button', { name: '重试 archive.csv' }).click(); await expect(group.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  await page.getByRole('button', { name: '推进上传进度' }).click(); await expect(group.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
  await page.getByRole('button', { name: '确认上传结果' }).click(); await expect(group).toContainText('已完成'); await expect(group.getByRole('progressbar')).toHaveCount(0);
});
