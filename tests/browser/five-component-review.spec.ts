import {test,expect} from '@playwright/test';

test('导航主动释放焦点后，宿主折叠不重新抢焦点',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/app-shell');
  const region=page.getByRole('region',{name:'宿主控制折叠'}),link=region.getByRole('link',{name:'受控导航链接'});
  await link.focus();await link.evaluate(element=>(element as HTMLElement).blur());
  await region.getByRole('button',{name:'宿主关闭导航'}).evaluate(element=>(element as HTMLButtonElement).click());
  await expect(link).toBeHidden();expect(await page.evaluate(()=>document.activeElement===document.body)).toBe(true);
});

test('范围 reset 在父级同步重绘后仍恢复完整默认值',async({page})=>{
  await page.goto('/fixture');await expect(page.locator('main[data-ready]')).toHaveAttribute('data-ready','true');
  const region=page.getByTestId('date-reset-review'),form=region.getByRole('form',{name:'同步更新范围宿主'});
  const start=form.getByRole('textbox',{name:'开始日期'}),end=form.getByRole('textbox',{name:'结束日期'});
  await start.fill('2026-11-10');await start.press('Enter');await end.fill('2026-11-12');await end.press('Enter');
  await form.getByRole('button',{name:'恢复默认范围'}).click();await expect(region.getByTestId('review-resets')).toHaveText('1');
  await expect(start).toHaveValue('2026-11-01');await expect(end).toHaveValue('2026-11-03');
});

test('日期 reset 使用同步更新后的默认值，取消 reset 保留当前范围',async({page})=>{
  await page.goto('/fixture');const region=page.getByTestId('date-reset-review');
  const input=region.getByRole('textbox',{name:'复核单日期'});await input.fill('2026-11-20');await input.press('Enter');
  await region.getByRole('button',{name:'更新并恢复默认日期'}).click();await expect(input).toHaveValue('2026-11-02');
  const form=region.getByRole('form',{name:'同步更新范围宿主'}),start=form.getByRole('textbox',{name:'开始日期'}),end=form.getByRole('textbox',{name:'结束日期'});
  await start.fill('2026-11-10');await start.press('Enter');await end.fill('2026-11-12');await end.press('Enter');
  await form.getByRole('checkbox',{name:'取消复核重置'}).check();await form.getByRole('button',{name:'恢复默认范围'}).click();
  await expect(start).toHaveValue('2026-11-10');await expect(end).toHaveValue('2026-11-12');
});
