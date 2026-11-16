import { test, expect } from '@playwright/test';

test('List的实际动作、有序语义与重排草稿',async({page})=>{
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  await page.goto('/fixture');await expect(page.getByTestId('data-ref-status')).toHaveText('数据引用就绪');
  await page.goto('/list');await page.getByRole('list',{name:'报告操作'}).getByRole('button',{name:'打开月度报告'}).click();await expect(page.getByRole('status')).toHaveText('当前阅读：月度报告');
  const draft=page.getByRole('textbox',{name:'草稿-annual'});await draft.fill('年度草稿仍在');await page.getByRole('button',{name:'反转草稿顺序'}).click();await expect(draft).toHaveValue('年度草稿仍在');await expect(page.getByRole('list',{name:'草稿顺序'}).getByRole('textbox').first()).toHaveAttribute('aria-label','草稿-quarter');
  await expect(page.getByRole('list',{name:'报告步骤'})).toHaveJSProperty('tagName','OL');await expect(page.getByRole('list',{name:'报告步骤'})).toHaveAttribute('start','3');expect(errors).toEqual([]);
});
test('DescriptionList保留零值、补齐缺失与解释业务值',async({page})=>{
  await page.goto('/description-list');const details=page.getByTestId('report-details');await expect(details.locator('dt')).toHaveText(['报告名称','待处理条数','核对来源']);await expect(details.locator('dd')).toHaveText(['现金流日报','0','—']);
  await page.getByRole('button',{name:'补齐来源'}).click();await expect(details.locator('dd').last()).toHaveText('财务确认');await expect(page.getByTestId('business-details').locator('dd')).toHaveText(['0%','尚未复核']);
  await page.getByRole('button',{name:'确认复核',exact:true}).click();await expect(page.getByTestId('business-details').locator('dd')).toHaveText(['100%','已经复核']);
  await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const group=details.locator('.bu-description-list__item').first();expect(await group.evaluate(element=>{const label=element.querySelector('dt')!.getBoundingClientRect(),value=element.querySelector('dd')!.getBoundingClientRect();return value.top>=label.bottom;})).toBe(true);
});
test('Table原生表头、行内草稿、空体与局部滚动',async({page})=>{
  await page.goto('/table');const reading=page.getByRole('table',{name:'报告明细',exact:true});await expect(reading.getByRole('columnheader')).toHaveText(['报告','条数','负责人','操作']);await expect(reading.getByRole('rowheader')).toHaveText(['月度报告','季度报告']);await expect(reading.getByRole('cell').first()).toHaveText('0');await expect(reading.getByRole('cell').nth(1)).toHaveText('—');
  await reading.getByRole('button',{name:'打开月度报告'}).click();await expect(page.getByRole('status')).toHaveText('当前阅读：月度报告');
  const draft=page.getByRole('textbox',{name:'表格草稿-month'});await draft.fill('仍然属于月度报告');await page.getByRole('button',{name:'反转报告顺序'}).click();await expect(draft).toHaveValue('仍然属于月度报告');await page.getByRole('button',{name:'切换滚动方式'}).click();await expect(draft).toHaveValue('仍然属于月度报告');
  const archive=page.getByRole('table',{name:'宽内容与空结果',exact:true});await expect(archive.getByRole('cell')).toHaveText('尚未载入归档记录');await expect(archive.getByRole('cell')).toHaveAttribute('colspan','2');
  await page.getByRole('button',{name:'载入宽内容'}).click();await page.setViewportSize({width:390,height:844});const region=page.getByRole('region',{name:'归档横向滚动'});expect(await region.evaluate(element=>element.scrollWidth>element.clientWidth)).toBe(true);await region.focus();await page.keyboard.press('ArrowRight');await expect.poll(()=>region.evaluate(element=>element.scrollLeft)).toBeGreaterThan(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
