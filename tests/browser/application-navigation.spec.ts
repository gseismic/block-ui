import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

test('AppShell 折叠、断点、跳转主内容与草稿保留', async ({page}) => {
  await page.setViewportSize({width:390,height:844}); await page.goto('/app-shell');
  const sample = page.getByRole('region',{name:'常用工作台'}), toggle=sample.getByRole('button',{name:'切换导航'});
  await expect(sample.getByRole('link',{name:'报告摘要'})).toBeHidden();
  await toggle.click(); await sample.getByRole('link',{name:'报告摘要'}).focus();
  await toggle.evaluate(button=>(button as HTMLButtonElement).click()); await expect(toggle).toBeFocused();
  await sample.getByRole('textbox',{name:'报告草稿'}).fill('保留草稿');
  await page.setViewportSize({width:1024,height:768});
  const link=sample.getByRole('link',{name:'报告摘要'}); await expect(link).toBeVisible(); await link.focus();
  await page.setViewportSize({width:390,height:844}); await expect(toggle).toBeFocused();
  const skip=sample.getByRole('link',{name:'跳转到主内容'}); await skip.focus(); await skip.press('Enter');
  await expect(sample.getByRole('main')).toBeFocused(); await expect(sample.getByRole('textbox')).toHaveValue('保留草稿');
});

test('AppShell 受控拒绝与外部折叠的焦点恢复', async ({page})=>{
  await page.setViewportSize({width:390,height:844}); await page.goto('/app-shell');
  const sample=page.getByRole('region',{name:'宿主控制折叠'}),toggle=sample.getByRole('button',{name:'切换导航'}),link=sample.getByRole('link',{name:'受控导航链接'});
  await toggle.click(); await expect(toggle).toHaveAttribute('aria-expanded','true'); await expect(link).toBeVisible();
  await link.focus(); await sample.getByRole('button',{name:'宿主关闭导航'}).evaluate(button=>(button as HTMLButtonElement).click());
  await expect(link).toBeHidden(); await expect(toggle).toBeFocused();
});

test('BottomNav 保留链接语义、徽章与宿主当前页',async({page})=>{
  await page.goto('/bottom-nav'); const nav=page.getByRole('navigation',{name:'示例底部导航'});
  await expect(nav.getByRole('link',{name:'报告 2 份待阅'})).toHaveAttribute('aria-current','page');
  await nav.getByRole('link',{name:'设置',exact:true}).click(); await expect(page.getByTestId('bottom-page')).toHaveText('当前页面：设置');
  await expect(nav.getByRole('link',{name:'设置'})).toHaveAttribute('aria-current','page');
  expect(new URL(page.url()).hash).toBe('');
  await page.getByRole('button',{name:'显示固定底部导航'}).click();
  await expect(page.getByRole('navigation',{name:'固定底部导航'})).toBeVisible();
});

test('ActionSheet 取消初焦、禁用动作、关闭回焦和宿主拒绝',async({page})=>{
  await page.goto('/action-sheet'); const trigger=page.getByRole('button',{name:'打开报告操作'}); await trigger.click();
  const sheet=page.getByRole('dialog',{name:'报告操作',exact:true}); await expect(sheet.getByRole('button',{name:'取消',exact:true})).toBeFocused();
  await expect(sheet.getByRole('button',{name:'导出报告'})).toBeDisabled();
  await sheet.getByRole('button',{name:'收藏报告'}).click(); await expect(sheet).toBeHidden(); await expect(trigger).toBeFocused();
  await expect(page.getByTestId('sheet-result')).toHaveText('已收藏报告');
  await trigger.click(); await page.keyboard.press('Escape'); await expect(trigger).toBeFocused();
  await page.getByRole('button',{name:'打开等待确认面板'}).click(); const held=page.getByRole('dialog',{name:'等待宿主确认'});
  await held.getByRole('button',{name:'取消',exact:true}).click(); await expect(held).toBeVisible();
  await held.getByRole('button',{name:'收藏报告'}).click(); await page.keyboard.press('Escape'); await expect(held).toBeVisible();
  await held.getByRole('button',{name:'确认操作完成'}).click(); await expect(held).toBeHidden();
});

for(const viewport of [{width:1280,height:900},{width:390,height:844},{width:768,height:1024},{width:1024,height:768}]) {
  test(`工作台主要操作与布局 ${viewport.width}x${viewport.height}`,async({page})=>{
    await page.setViewportSize(viewport); await page.goto('/workspace-workflow');
    const nav=viewport.width<768?page.getByRole('navigation',{name:'工作台底部导航'}):page.getByRole('navigation',{name:'工作台导航'});
    if(viewport.width<768){const preview=(await page.locator('.example-preview').boundingBox())!,code=(await page.locator('.example-source').boundingBox())!;expect(preview.y).toBeLessThan(code.y);}
    await nav.getByRole('link',{name:'设置',exact:true}).click(); await page.getByRole('textbox',{name:'工作台备注'}).fill('跨导航保留');
    await nav.getByRole('link',{name:'报告',exact:true}).click(); await expect(page.getByRole('region',{name:'报告管理流程'})).toBeVisible();
    await nav.getByRole('link',{name:'设置',exact:true}).click(); await expect(page.getByRole('textbox',{name:'工作台备注'})).toHaveValue('跨导航保留');
    await page.getByRole('button',{name:'更多工作台操作'}).click(); await page.getByRole('dialog',{name:'工作台操作'}).getByRole('button',{name:'查看帮助'}).click();
    await expect(page.getByRole('region',{name:'工作台帮助'})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    if(viewport.width<768){ const bottom=(await nav.boundingBox())!;const text=(await page.getByRole('region',{name:'工作台帮助'}).boundingBox())!;expect(text.y+text.height).toBeLessThanOrEqual(bottom.y); }
  });
}

test('工作台离线导航与报告编辑确认',async({page})=>{
  const failures:string[]=[];page.on('pageerror',error=>failures.push(error.message));
  await page.goto(pathToFileURL(resolve('examples/html/workspace-workflow.html')).href);
  await page.getByRole('button',{name:'查看 月度报告'}).click();
  const detail=page.getByRole('dialog',{name:'报告详情',exact:true});await detail.getByRole('button',{name:'编辑报告'}).click();
  const edit=page.getByRole('dialog',{name:'编辑报告',exact:true});await edit.getByRole('textbox',{name:'报告名称'}).fill('离线工作台报告');await edit.getByRole('button',{name:'检查并保存'}).click();
  await page.getByRole('dialog',{name:'保存报告修改'}).getByRole('button',{name:'确认保存',exact:true}).click();
  await expect(detail.getByRole('heading',{name:'离线工作台报告',exact:true})).toBeVisible();expect(failures).toEqual([]);
});
