import { test, expect } from '@playwright/test';

test('输入类焦点使用单线与浅晕，错误和系统颜色可辨认',async({page})=>{
  await page.goto('/accordion');const input=page.getByRole('textbox',{name:'编辑-summary',exact:true});
  await input.click();await expect(input).toBeFocused();await expect(input).toHaveCSS('border-top-width','1px');await expect(input).toHaveCSS('border-top-color','rgb(71, 121, 181)');await expect(input).toHaveCSS('outline-style','none');await expect(input).not.toHaveCSS('box-shadow','none');
  await input.fill('研究摘要');await page.getByLabel('分组编辑',{exact:true}).screenshot({path:'.artifacts/focus-accordion.png',caret:'initial'});
  await page.goto('/fixture');await expect(page.locator('main')).toHaveAttribute('data-ready','true');
  for(const selector of ['.bu-input:not([data-invalid]):not(:disabled)','.bu-textarea:not([data-invalid]):not(:disabled)','.bu-select:not([data-invalid]):not(:disabled)','.bu-date-input:not([data-invalid]):not(:disabled)','.bu-time-input:not([data-invalid]):not(:disabled)']){
    const field=page.locator(selector).first();await field.focus();await expect(field).toHaveCSS('outline-style','none');await expect(field).toHaveCSS('border-top-width','1px');await expect(field).not.toHaveCSS('box-shadow','none');
  }
  const dark=page.getByRole('textbox',{name:'深色输入',exact:true});await dark.focus();await expect(dark).toHaveCSS('border-top-color','rgb(147, 184, 232)');await expect(dark).not.toHaveCSS('box-shadow','none');
  const invalid=page.getByRole('textbox',{name:'错误原文',exact:true});await invalid.focus();await expect(invalid).toHaveCSS('border-top-color','rgb(185, 28, 28)');
  await page.emulateMedia({forcedColors:'active'});await invalid.focus();await expect(invalid).toHaveCSS('outline-style','solid');await expect(invalid).toHaveCSS('box-shadow','none');
});
test('分页指针提交结束聚焦，键盘来源的提交保留焦点',async({page})=>{
  await page.goto('/pagination');await page.getByRole('button',{name:'减少到5条'}).click();
  const nav=page.getByRole('navigation',{name:'可调分页'}),select=nav.getByRole('combobox',{name:'每页条数'});
  // 展开的原生菜单会接管方向键，先关闭菜单，再让 select 收到真实键盘事件。
  await select.click();await select.press('Escape');await expect(select).toBeFocused();
  await select.press('ArrowDown');await expect(select).toHaveValue('50');await expect(select).toBeFocused();
  await select.press('ArrowUp');await expect(select).toHaveValue('20');await expect(select).toBeFocused();
  await expect(select).toHaveCSS('outline-style','none');await expect(select).toHaveCSS('border-top-color','rgb(71, 121, 181)');
  await select.click();await select.selectOption('10');await expect(select).toHaveValue('10');await expect(select).not.toBeFocused();
  await expect(page.getByTestId('pagination-intents')).toHaveText('翻页意图：0，当前：4');
  await nav.screenshot({path:'.artifacts/focus-pagination.png'});
});
