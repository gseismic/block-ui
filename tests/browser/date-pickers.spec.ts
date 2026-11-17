import {test,expect} from '@playwright/test';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

test('地区日期草稿、ISO 表单与非法输入恢复',async({page})=>{
  await page.goto('/date-picker');const group=page.getByRole('region',{name:'日期原生表单'}),input=group.getByRole('textbox',{name:'报告日期'});
  await input.fill('2026/11/18');await input.press('Tab');await group.getByRole('button',{name:'提交日期',exact:true}).click();
  await expect(page.getByTestId('date-submit')).toHaveText('2026-11-18');
  await input.fill('2026/02/30');await input.press('Tab');await expect(group.getByRole('alert')).toContainText('有效');
  await group.getByRole('button',{name:'提交日期',exact:true}).click();await expect(page.getByTestId('date-submit')).toHaveText('2026-11-18');
  await input.press('Escape');await expect(input).toHaveValue('2026/11/18');await expect(group.getByRole('alert')).toHaveCount(0);
});

test('尚未确认的日期不能被 requestSubmit 当成旧值提交',async({page})=>{
  await page.goto('/date-picker');const group=page.getByRole('region',{name:'日期原生表单'}),input=group.getByRole('textbox',{name:'报告日期'});
  await input.fill('2026/11/20');await group.locator('form').evaluate(form=>(form as HTMLFormElement).requestSubmit());
  await expect(page.getByTestId('date-submit')).toHaveText('尚未提交');await input.press('Enter');
  await group.locator('form').evaluate(form=>(form as HTMLFormElement).requestSubmit());await expect(page.getByTestId('date-submit')).toHaveText('2026-11-20');
});

test('日期原生 reset 和取消 reset 不产生伪确认值',async({page})=>{
  await page.goto('/date-picker');const group=page.getByRole('region',{name:'日期原生表单'}),input=group.getByRole('textbox',{name:'报告日期'});
  await input.fill('2026/11/21');await input.press('Enter');await group.getByRole('checkbox',{name:'取消日期重置'}).check();
  await group.getByRole('button',{name:'重置日期',exact:true}).click();await expect(input).toHaveValue('2026/11/21');
  await group.getByRole('checkbox').uncheck();await group.getByRole('button',{name:'重置日期',exact:true}).click();await expect(input).toHaveValue('2026/11/17');
});

test('日历方向键、跨月、闰日、禁用日和受控拒绝',async({page})=>{
  await page.goto('/date-picker');const group=page.getByRole('region',{name:'预约约束与宿主确认'}),trigger=group.getByRole('button',{name:/^选择预约日期/});
  await trigger.click();const calendar=page.getByRole('dialog',{name:'预约日期日历'});
  await expect(calendar.locator('[data-date="2024-02-29"]')).toBeFocused();await page.keyboard.press('ArrowRight');await expect(calendar.locator('[data-date="2024-03-01"]')).toBeFocused();
  await page.keyboard.press('ArrowRight');await expect(calendar.locator('[data-date="2024-03-02"]')).toHaveAttribute('aria-disabled','true');await page.keyboard.press('Enter');await expect(calendar).toBeVisible();
  await page.keyboard.press('ArrowLeft');await page.keyboard.press('Enter');await expect(calendar).toBeHidden();await expect(trigger).toBeFocused();await expect(group.getByRole('textbox')).toHaveValue('29/02/2024');
  await group.getByRole('checkbox').check();await trigger.click();await page.keyboard.press('PageDown');await expect(calendar.locator('[data-date="2024-03-29"]')).toBeFocused();
  await page.keyboard.press('Home');await expect(calendar.locator('[data-date="2024-03-25"]')).toBeFocused();await page.keyboard.press('End');await expect(calendar.locator('[data-date="2024-03-31"]')).toBeFocused();
  await page.keyboard.press('PageUp');await expect(calendar.locator('[data-date="2024-02-29"]')).toBeFocused();await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
  await expect(group.getByRole('textbox')).toHaveValue('01/03/2024');await expect(page.getByTestId('appointment-value')).toHaveText('确认值：2024-03-01');
});

test('范围未完成、完整提交、改变开始后清空结束与重置',async({page})=>{
  await page.goto('/date-range-picker');const sample=page.getByRole('region',{name:'报告筛选区间'}),start=sample.getByRole('textbox',{name:'开始日期'}),end=sample.getByRole('textbox',{name:'结束日期'});
  await expect(end).toHaveValue('');await expect(page.getByTestId('range-commit')).toHaveText('范围未完成');
  await end.fill('2026/11/20');await end.press('Enter');await expect(page.getByTestId('range-commit')).toHaveText('2026-11-01 至 2026-11-20');
  await sample.getByRole('button',{name:'应用日期范围'}).click();await expect(page.getByTestId('range-submit')).toHaveText('2026-11-01 至 2026-11-20');
  await start.fill('2026/11/25');await start.press('Enter');await expect(end).toHaveValue('');await expect(page.getByTestId('range-commit')).toHaveText('2026-11-01 至 2026-11-20');
  await end.fill('2026/11/24');await end.press('Tab');await expect(sample.getByRole('alert')).toContainText('有效');
  await sample.getByRole('button',{name:'重置日期范围'}).click();await expect(start).toHaveValue('2026/11/01');await expect(end).toHaveValue('');
});

test('受控范围可以拒绝更改，接受后不自动补齐结束日期',async({page})=>{
  await page.goto('/date-range-picker');const sample=page.getByRole('region',{name:'受控区间与未完成选择'}),start=sample.getByRole('textbox',{name:'起始日'}),end=sample.getByRole('textbox',{name:'截止日'});
  await start.fill('2026-11-20');await start.press('Enter');await expect(start).toHaveValue('2026-11-10');await expect(end).toHaveValue('2026-11-17');
  await sample.getByRole('checkbox').check();await start.fill('2026-11-20');await start.press('Enter');await expect(end).toHaveValue('');await expect(page.getByTestId('range-value')).toHaveText('2026-11-20 至 未选择');
});

for(const viewport of [{width:1280,height:900},{width:390,height:844},{width:768,height:1024},{width:1024,height:768}])test(`日期例子布局和日历边界 ${viewport.width}x${viewport.height}`,async({page})=>{
  await page.setViewportSize(viewport);
  for(const route of ['date-picker','date-range-picker']){
    await page.goto('/'+route);const trigger=page.getByRole('button',{name:/^选择/}).first();await trigger.click();const calendar=page.getByRole('dialog').first();
    const bounds=(await calendar.boundingBox())!;expect(bounds.x).toBeGreaterThanOrEqual(0);expect(bounds.x+bounds.width).toBeLessThanOrEqual(viewport.width+1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    const cell=calendar.locator('[data-date]').first(),target=(await cell.boundingBox())!;expect(target.width).toBeGreaterThanOrEqual(43);expect(target.height).toBeGreaterThanOrEqual(43);const previous=(await calendar.getByRole('button',{name:'上一月',exact:true}).boundingBox())!;expect(previous.width).toBeGreaterThanOrEqual(43);expect(previous.height).toBeGreaterThanOrEqual(43);await page.keyboard.press('Escape');
  }
});

for(const [name,viewport] of [['移动',{width:390,height:844}],['PAD竖屏',{width:768,height:1024}],['PAD横屏',{width:1024,height:768}]] as const)test.describe(name+'日期触屏',()=>{
  test.use({viewport,hasTouch:true,isMobile:true});
  test('触摸选择日期与范围',async({page})=>{
    await page.goto('/date-picker');await page.getByRole('button',{name:/^选择报告日期/}).tap();await page.getByRole('dialog',{name:'报告日期日历'}).locator('[data-date="2026-11-19"]').tap();await expect(page.getByRole('textbox',{name:'报告日期'})).toHaveValue('2026/11/19');
    await page.goto('/date-range-picker');const group=page.getByRole('region',{name:'报告筛选区间'});await group.getByRole('button',{name:/^选择结束日期/}).tap();await page.getByRole('dialog',{name:'结束日期日历'}).locator('[data-date="2026-11-20"]').tap();await expect(page.getByTestId('range-commit')).toHaveText('2026-11-01 至 2026-11-20');
  });
});

test('日期与范围独立离线例子可以提交',async({page})=>{
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(pathToFileURL(resolve('examples/html/date-picker.html')).href);await page.getByRole('button',{name:'提交日期',exact:true}).click();await expect(page.getByTestId('date-submit')).toHaveText('2026-11-17');
  await page.goto(pathToFileURL(resolve('examples/html/date-range-picker.html')).href);const end=page.getByRole('region',{name:'报告筛选区间'}).getByRole('textbox',{name:'结束日期'});await end.fill('2026/11/18');await end.press('Enter');await page.getByRole('button',{name:'应用日期范围'}).click();await expect(page.getByTestId('range-submit')).toHaveText('2026-11-01 至 2026-11-18');expect(errors).toEqual([]);
});
