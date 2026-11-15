import { test, expect } from '@playwright/test';

test.beforeEach(async ({page})=>{
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  await page.goto('/fixture');
  await expect(page.locator('main')).toHaveAttribute('data-ready','true');
  expect(errors).toEqual([]);
});

test('受控编辑、原生选择和 ref 保持工作',async({page})=>{
  const input=page.getByRole('textbox',{name:'受控查询',exact:true});
  await input.fill('月度报告');
  await expect(input).toHaveValue('月度报告');
  await input.evaluate((node:HTMLInputElement)=>node.setSelectionRange(1,1));
  await page.keyboard.insertText('新');
  await expect(input).toHaveValue('月新度报告');
  await page.getByRole('button',{name:'聚焦查询',exact:true}).click();
  await expect(input).toBeFocused();
  await input.dispatchEvent('compositionstart',{data:'中'});
  await input.dispatchEvent('compositionend',{data:'中'});
  await expect(page.getByTestId('composition')).toHaveText('start;end;');
});

test('非受控 reset、readOnly/disabled 与 FormData 保留原生语义',async({page})=>{
  const title=page.getByRole('textbox',{name:'非受控标题',exact:true});
  await title.fill('新标题');
  await page.getByRole('button',{name:'重置输入',exact:true}).click();
  await expect(title).toHaveValue('默认标题');
  await expect(page.getByRole('textbox',{name:'只读字段',exact:true})).not.toBeEditable();
  await expect(page.getByRole('textbox',{name:'禁用字段',exact:true})).toBeDisabled();
  await page.getByRole('button',{name:'提交输入',exact:true}).click();
  expect(JSON.parse(await page.getByTestId('values').innerText())).toEqual({query:'初始查询',title:'默认标题',fixed:'固定值'});
});

test('原生数字 size、绘制尺寸、错误关联和局部主题一致',async({page})=>{
  const size=page.getByRole('textbox',{name:'原生尺寸',exact:true});
  await expect(size).toHaveAttribute('size','10');
  await expect(size).toHaveCSS('min-height','32px');
  const invalid=page.getByRole('textbox',{name:'无效输入',exact:true});
  await expect(invalid).toHaveAttribute('aria-invalid','true');
  await expect(invalid).toHaveAccessibleDescription('请输入有效内容');
  await expect(invalid).toHaveCSS('border-top-color','rgb(185, 28, 28)');
  await expect(page.getByRole('textbox',{name:'原生无效语义',exact:true})).toHaveAttribute('aria-invalid','grammar');
  await expect(page.getByRole('textbox',{name:'局部输入',exact:true})).toHaveCSS('border-radius','14px');
  await expect(page.getByRole('textbox',{name:'深色输入',exact:true})).toHaveCSS('color','rgb(248, 250, 252)');
});

test('原生 email/required 校验和公开表单示例',async({page})=>{
  const email=page.getByRole('textbox',{name:'校验邮箱',exact:true});
  expect(await email.evaluate((node:HTMLInputElement)=>node.checkValidity())).toBe(false);
  await email.fill('not-an-email');
  expect(await email.evaluate((node:HTMLInputElement)=>node.validity.typeMismatch)).toBe(true);
  await email.fill('reader@example.com');
  expect(await email.evaluate((node:HTMLInputElement)=>node.checkValidity())).toBe(true);
  await page.goto('/input');
  await page.getByRole('textbox',{name:'报告名称'}).fill('季度报告');
  await page.getByRole('textbox',{name:'收件邮箱'}).fill('reader@example.com');
  await page.getByRole('button',{name:'生成报告'}).click();
  await expect(page.getByRole('status')).toHaveText('已提交：季度报告，收件人 reader@example.com');
});
