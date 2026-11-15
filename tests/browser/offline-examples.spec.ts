import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

for(const name of ['button','input'] as const){
  test(`${name} HTML 可直接离线打开和交互`,async({page,context})=>{
    const errors:string[]=[],network:string[]=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url());});
    await context.setOffline(true);
    await page.goto(pathToFileURL(resolve('examples/html/index.html')).href);
    await page.getByRole('link',{name:name==='button'?'按钮与局部外观':'输入与原生表单'}).click();
    expect(page.url()).toBe(pathToFileURL(resolve(`examples/html/${name}.html`)).href);
    await expect(page.locator('.example-comparison')).toHaveCount(7);
    for (const code of await page.locator('.example-source code').all()) {
      await expect(code).not.toBeEmpty();
    }
    if(name==='button'){
      await page.getByRole('button',{name:'刷新报告',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('已请求刷新 1 次');
      await expect(page.getByRole('button',{name:'自定义外观'})).toHaveCSS('border-radius','14px');
    }else{
      await page.getByRole('textbox',{name:'报告名称'}).fill('离线报告');
      await page.getByRole('textbox',{name:'收件邮箱'}).fill('offline@example.com');
      await page.getByRole('button',{name:'生成报告'}).click();
      await expect(page.getByRole('status')).toHaveText('已提交：离线报告，收件人 offline@example.com');
    }
    await page.getByRole('link',{name:'← 全部组件'}).click();
    expect(page.url()).toBe(pathToFileURL(resolve('examples/html/index.html')).href);
    await expect(page.getByRole('navigation',{name:'使用例子'})).toBeVisible();
    expect(errors).toEqual([]);
    expect(network).toEqual([]);
  });
}
