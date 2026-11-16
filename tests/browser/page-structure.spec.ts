import { test, expect } from '@playwright/test';

async function structureFixture(page: import('@playwright/test').Page) {
  await page.goto('/fixture');await expect(page.locator('main')).toHaveAttribute('data-ready','true');
  await page.addStyleTag({content:'main > :not([aria-label="页面结构消费"]) { display:none; }'});
}
test('NavList 基本导航、独立展开与折叠回焦',async({page})=>{
  await page.goto('/nav-list');const example=page.getByRole('navigation',{name:'报告导航',exact:true});
  await example.getByRole('link',{name:'月度报告'}).click();expect(new URL(page.url()).hash).toBe('#nav-monthly');
  await example.getByRole('button',{name:'收起 报告中心'}).click();await expect(example.getByRole('link',{name:'月度报告'})).toHaveCount(0);
  await structureFixture(page);const nav=page.getByRole('navigation',{name:'结构导航'});
  const link=nav.getByRole('link',{name:'结构月报'});await expect(link).toHaveAttribute('aria-current','page');
  await link.focus();await link.press('F2');await expect(nav.getByRole('button',{name:'展开 报告'})).toBeFocused();
  await page.keyboard.press('Enter');await link.click();expect(new URL(page.url()).hash).toBe('#structure-month');
  await nav.getByRole('link',{name:'设置'}).click();expect(new URL(page.url()).hash).toBe('#structure-month');
});
test('Accordion 基本单开、拒绝意图和嵌套卸载回焦',async({page})=>{
  await page.goto('/accordion');const example=page.getByLabel('报告章节',{exact:true});
  await example.getByRole('button',{name:'报告摘要'}).click();await expect(page.getByRole('status')).toHaveText('已展开：summary');
  await structureFixture(page);const root=page.getByLabel('结构折叠',{exact:true}), a=root.getByRole('button',{name:'结构摘要',exact:true}), b=root.getByRole('button',{name:'结构明细',exact:true});
  const nested=root.getByRole('textbox',{name:'内层草稿'});await nested.fill('嵌套草稿');await nested.press('F2');await expect(a).toBeFocused();
  await a.press('Enter');await expect(root.getByRole('textbox',{name:'内层草稿'})).toHaveValue('');
  await b.click();await expect(a).toHaveAttribute('aria-expanded','false');await expect(b).toHaveAttribute('aria-expanded','true');
  await page.getByRole('button',{name:'切换折叠接受'}).click();await a.click();await expect(a).toHaveAttribute('aria-expanded','false');
});
test('PageHeader 基本宿主操作、路径接管与窄屏',async({page})=>{
  await page.goto('/page-header');await page.getByRole('button',{name:'刷新报告',exact:true}).click();await expect(page.getByRole('status')).toHaveText('刷新意图：1');
  await page.getByRole('navigation',{name:'页面路径'}).getByRole('link',{name:'报告列表'}).click();await expect(page.getByTestId('header-route')).toHaveText('当前视图：reports');
  await page.getByRole('button',{name:'保存草稿',exact:true}).click();await expect(page.getByRole('button',{name:'保存草稿',exact:true})).toBeDisabled();
  await page.getByRole('button',{name:'确认保存'}).click();await expect(page.getByText('已保存',{exact:true})).toBeVisible();
  await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
