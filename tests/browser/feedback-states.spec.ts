import { test, expect } from '@playwright/test';

test('Spinner 基本状态、装饰模式及减少动效',async({page})=>{
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  await page.goto('/fixture');await expect(page.locator('main')).toHaveAttribute('data-ready','true');
  await page.goto('/spinner');await expect(page.getByRole('status',{name:'正在读取报告'})).toBeVisible();
  await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('.bu-spinner__ring').first()).toHaveCSS('animation-name','none');
  await expect(page.getByRole('status',{name:'结果刷新状态'}).locator('.bu-spinner')).toHaveAttribute('aria-hidden','true');
  await page.getByRole('button',{name:'确认载入',exact:true}).click();await expect(page.getByRole('status',{name:'正在读取报告'})).toHaveCount(0);await expect(page.getByText('报告已载入，可以继续阅读。',{exact:true})).toBeVisible();expect(errors).toEqual([]);
});
test('Skeleton 父级busy、确定性占位与载入替换',async({page})=>{
  await page.goto('/skeleton');const article=page.getByRole('article',{name:'报告正文'});
  await expect(article).toHaveAttribute('aria-busy','true');await expect(article.locator('.bu-skeleton')).toHaveAttribute('aria-hidden','true');await expect(article.locator('.bu-skeleton__line')).toHaveCount(3);
  await page.emulateMedia({reducedMotion:'reduce'});await expect(article.locator('.bu-skeleton')).toHaveCSS('animation-name','none');
  const circle=page.locator('.bu-skeleton[data-shape="circle"]'),box=(await circle.boundingBox())!;expect(Math.abs(box.width-box.height)).toBeLessThan(1);
  await page.getByRole('button',{name:'载入正文',exact:true}).click();await expect(article).toHaveAttribute('aria-busy','false');await expect(article.locator('.bu-skeleton')).toHaveCount(0);
});
test('Progress 零值、未知总量和明确完成',async({page})=>{
  await page.goto('/progress');const exportProgress=page.getByRole('progressbar',{name:'报告导出进度'}),unknown=page.getByRole('progressbar',{name:'文件分析进度'}),archive=page.getByRole('progressbar',{name:'归档进度'});
  await expect(exportProgress).toHaveAttribute('aria-valuenow','0');await page.getByRole('button',{name:'完成下一批'}).click();await expect(exportProgress).toHaveAttribute('aria-valuenow','3');await expect(exportProgress).toContainText('30%');
  await expect(unknown).not.toHaveAttribute('aria-valuenow');await page.getByRole('button',{name:'确认文件总量'}).click();await expect(unknown).toHaveAttribute('aria-valuenow','4');await expect(unknown).toHaveAttribute('aria-valuemax','8');
  await expect(archive).toContainText('99%');await page.getByRole('button',{name:'确认归档完成'}).click();await expect(archive).toContainText('100%');
});
test('Alert 静态区域、关闭意图及显式紧急播报',async({page})=>{
  await page.goto('/alert');const notice=page.getByRole('region',{name:'保存提示'});await notice.getByRole('button',{name:'关闭提示'}).click();await expect(notice).toBeVisible();await expect(page.getByTestId('alert-close')).toHaveText('已收到关闭意图，等待确认');
  await page.getByRole('button',{name:'确认移除提示'}).click();await expect(notice).toHaveCount(0);await expect(page.getByRole('region',{name:'无法继续导出'})).toBeVisible();
  await page.getByRole('button',{name:'启用紧急播报'}).click();await expect(page.getByRole('alert',{name:'无法继续导出'})).toBeVisible();
});
test('EmptyState 创建意图与清除筛选',async({page})=>{
  await page.goto('/empty-state');await page.getByRole('button',{name:'创建报告',exact:true}).click();await expect(page.getByText('第一份报告已创建。',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'清除筛选',exact:true}).click();await expect(page.getByRole('listitem')).toHaveText(['月度报告','季度报告']);
});
test('ErrorState 重试忙碌、宿主确认及不可重试错误',async({page})=>{
  await page.goto('/error-state');const error=page.getByRole('region',{name:'读取报告失败'});await error.getByRole('button',{name:'重新读取'}).click();await expect(error).toHaveAttribute('aria-busy','true');await expect(error.getByRole('button',{name:'正在重试'})).toBeDisabled();
  await page.getByRole('button',{name:'确认读取成功'}).click();await expect(page.getByText('报告已成功载入。',{exact:true})).toBeVisible();await expect(page.getByRole('region',{name:'当前报告不可访问'}).getByRole('button')).toHaveCount(0);
  await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
