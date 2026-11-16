import { test, expect, type Page } from '@playwright/test';
import { formDevices, checkFormExampleLayout } from './form-example-devices.js';

async function fixture(page: Page, name: string) {
  await page.goto('/fixture');
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
  await page.addStyleTag({content:'main > :not([aria-label="'+name+'消费"]) { display:none; }'});
}
test.describe('Breadcrumb 路径', () => {
  test.beforeEach(async ({page})=>fixture(page,'Breadcrumb'));
  test('原生路径、末项文本、取消和ref', async ({page})=>{
    const full=page.getByRole('navigation',{name:'完整路径',exact:true});
    await expect(full.getByRole('listitem')).toHaveCount(5);
    await expect(full.locator('[aria-current="page"]')).toHaveText('季度报告');
    await expect(full.getByRole('link')).toHaveCount(4);
    await full.getByRole('link',{name:'团队空间'}).click();
    expect(new URL(page.url()).hash).toBe('');
    await expect(page.getByTestId('breadcrumb-result')).toHaveText('1');
    await full.getByRole('link',{name:'首页',exact:true}).click();
    expect(new URL(page.url()).hash).toBe('#navigation-destination');
    await expect(full.getByRole('link',{name:'研究中心'})).toHaveAttribute('rel','noopener noreferrer');
    await expect(page.getByRole('navigation',{name:'单项路径'}).getByRole('link')).toHaveCount(0);
    await expect(page.getByRole('navigation',{name:'文本路径'}).getByRole('link')).toHaveCount(0);
    await page.getByRole('button',{name:'读取路径引用'}).click();
    await expect(page.getByTestId('breadcrumb-result')).toHaveText('NAV');
  });
  test('展开全部祖先并恢复键盘焦点，分隔符不污染名称', async ({page})=>{
    const folded=page.getByRole('navigation',{name:'折叠路径',exact:true});
    await expect(folded.getByRole('listitem')).toHaveCount(3);
    const expand=folded.getByRole('button',{name:'展开中间 3 级路径'});
    await expand.focus();await expand.press('Enter');
    await expect(folded.getByRole('listitem')).toHaveCount(5);
    await expect(folded.getByRole('link',{name:'团队空间'})).toBeFocused();
    await expect(folded.getByRole('button')).toHaveCount(0);
    await expect(folded.getByRole('link',{name:'首页',exact:true})).toHaveAccessibleName('首页');
    const narrow=page.getByRole('navigation',{name:'窄路径'});
    expect(await narrow.evaluate(element=>element.scrollWidth<=element.clientWidth)).toBe(true);
    await expect(page.getByRole('navigation',{name:'深色反向路径'})).toHaveCSS('direction','rtl');
    await expect(page.getByRole('navigation',{name:'深色反向路径'})).toHaveCSS('color','rgb(248, 250, 252)');
  });
});
test.describe('Tabs 焦点和面板', () => {
  test.beforeEach(async ({page})=>fixture(page,'Tabs'));
  test('手动激活、跳过禁用、循环、Home/End和Tab重入', async ({page})=>{
    const list=page.getByRole('tablist',{name:'手动分区',exact:true}), root=list.locator('..');
    const a=list.getByRole('tab',{name:'概览',exact:true}), b=list.getByRole('tab',{name:'明细',exact:true}), c=list.getByRole('tab',{name:'备注',exact:true});
    await expect(list.locator('[tabindex="0"]')).toHaveCount(1);
    await a.focus();await a.press('ArrowRight');await expect(b).toBeFocused();
    await expect(a).toHaveAttribute('aria-selected','true');await expect(root.getByRole('tabpanel')).toHaveText('a的内容');
    await b.press('Enter');await expect(b).toHaveAttribute('aria-selected','true');
    await b.press('End');await expect(c).toBeFocused();await c.press('ArrowRight');await expect(a).toBeFocused();
    await a.press('Home');await expect(a).toBeFocused();
    await a.press('ArrowDown');await expect(a).toBeFocused();
    await a.press('Tab');await expect(root.getByRole('tabpanel')).toBeFocused();
    await page.keyboard.press('Shift+Tab');await expect(b).toBeFocused();
    await b.press('Space');await expect(b).toHaveAttribute('aria-selected','true');
    await page.getByRole('button',{name:'读取分区引用'}).click();await expect(page.getByTestId('tabs-ref')).toHaveText('DIV');
  });
  test('自动激活点击和方向键各只产生一次意图', async ({page})=>{
    const list=page.getByRole('tablist',{name:'自动分区',exact:true});
    await list.getByRole('tab',{name:'明细'}).click();
    await expect(page.getByTestId('tabs-events')).toHaveText('["b"]');
    await list.getByRole('tab',{name:'明细'}).press('ArrowRight');
    await expect(list.getByRole('tab',{name:'备注'})).toHaveAttribute('aria-selected','true');
    await expect(page.getByTestId('tabs-events')).toHaveText('["b","c"]');
  });
  test('受控拒绝、接受、空值和重排保持业务key', async ({page})=>{
    const list=page.getByRole('tablist',{name:'受控分区',exact:true}), root=list.locator('..');
    await list.getByRole('tab',{name:'明细'}).click();
    await expect(list.getByRole('tab',{name:'概览'})).toHaveAttribute('aria-selected','true');
    await expect(page.getByTestId('tabs-events')).toHaveText('["b"]');
    await page.getByRole('button',{name:'切换受控接受'}).click();await list.getByRole('tab',{name:'明细'}).click();
    const id=await list.getByRole('tab',{name:'明细'}).getAttribute('id');
    await page.getByRole('button',{name:'反转分区顺序'}).click();
    await expect(list.getByRole('tab',{name:'明细'})).toHaveAttribute('id',id!);
    await expect(list.getByRole('tab',{name:'明细'})).toHaveAttribute('aria-selected','true');
    await page.getByRole('button',{name:'清空分区'}).click();await expect(root.getByRole('tabpanel')).toHaveCount(0);
    await expect(list.locator('[tabindex="0"]')).toHaveCount(1);
    await list.locator('[tabindex="0"]').press('Enter');await expect(root.getByRole('tabpanel')).toHaveCount(1);
  });
  test('移除焦点项不暗选新面板，全部禁用有稳定焦点落点', async ({page})=>{
    const list=page.getByRole('tablist',{name:'受控分区',exact:true}), root=list.locator('..');
    await list.getByRole('tab',{name:'概览'}).focus();await page.keyboard.press('Delete');
    await expect(list.getByRole('tab',{name:'明细'})).toBeFocused();
    await expect(root.getByRole('tabpanel')).toHaveCount(0);
    await page.getByRole('button',{name:'禁用全部动态项'}).evaluate(element=>(element as HTMLButtonElement).click());
    await expect(list).toBeFocused();await expect(list.locator('[tabindex="0"]')).toHaveCount(0);
  });
  test('隐藏正在聚焦的面板回到标签，外部焦点不被受控更新抢占', async ({page})=>{
    const list=page.getByRole('tablist',{name:'受控分区',exact:true});
    const input=page.getByRole('textbox',{name:'受控草稿-a'});await input.focus();await input.press('F2');
    await expect(list.getByRole('tab',{name:'明细'})).toBeFocused();
    const external=page.getByRole('textbox',{name:'外部焦点'});await external.focus();
    await page.getByRole('button',{name:'清空分区'}).evaluate(element=>(element as HTMLButtonElement).click());await expect(external).toBeFocused();
    await page.getByRole('button',{name:'恢复动态分区'}).click();await input.focus();await input.evaluate(element=>(element as HTMLInputElement).blur());
    await page.getByRole('button',{name:'清空分区'}).evaluate(element=>(element as HTMLButtonElement).click());
    expect(await page.evaluate(()=>document.activeElement===document.body)).toBe(true);
  });
  test('保留与卸载面板草稿、只读和嵌套焦点隔离', async ({page})=>{
    for(const [name,prefix,expected] of [['保留分区','保留输入','草稿'],['卸载分区','卸载输入','']] as const){
      const list=page.getByRole('tablist',{name,exact:true});await page.getByRole('textbox',{name:prefix+'-a'}).fill('草稿');
      await list.getByRole('tab',{name:'明细'}).click();await list.getByRole('tab',{name:'概览'}).click();
      await expect(page.getByRole('textbox',{name:prefix+'-a'})).toHaveValue(expected);
    }
    const readonly=page.getByRole('tablist',{name:'只读分区'});await readonly.getByRole('tab',{name:'概览'}).focus();await page.keyboard.press('ArrowRight');await readonly.getByRole('tab',{name:'明细'}).press('Enter');await expect(readonly.getByRole('tab',{name:'概览'})).toHaveAttribute('aria-selected','true');
    const inner=page.getByRole('tablist',{name:'内层嵌套'});await inner.getByRole('tab',{name:'概览'}).focus();await page.keyboard.press('ArrowRight');await expect(inner.getByRole('tab',{name:'明细'})).toBeFocused();
    await expect(page.getByRole('tablist',{name:'外层嵌套'}).getByRole('tab')).toHaveAttribute('aria-selected','true');
  });
  test('RTL、纵向、修饰键、主题、局部样式和高对比', async ({page})=>{
    const rtl=page.getByRole('tablist',{name:'反向分区'});await rtl.getByRole('tab',{name:'概览'}).focus();await page.keyboard.press('ArrowLeft');await expect(rtl.getByRole('tab',{name:'明细'})).toBeFocused();
    await page.keyboard.press('Control+ArrowLeft');await expect(rtl.getByRole('tab',{name:'明细'})).toBeFocused();
    const vertical=page.getByRole('tablist',{name:'纵向分区'});await vertical.getByRole('tab',{name:'概览'}).focus();await page.keyboard.press('ArrowDown');await expect(vertical.getByRole('tab',{name:'明细'})).toBeFocused();
    await expect(page.getByRole('tablist',{name:'隔离分区'}).getByRole('tab',{name:'概览'})).toHaveCSS('color','rgb(29, 78, 216)');
    await expect(page.getByRole('tablist',{name:'局部分区'}).getByRole('tab',{name:'概览'})).toHaveCSS('color','rgb(128, 0, 128)');
    await expect(page.getByRole('tablist',{name:'主题分区',exact:true}).getByRole('tab',{name:'概览'})).toHaveCSS('color','rgb(147, 197, 253)');
    await page.emulateMedia({forcedColors:'active'});await vertical.getByRole('tab',{name:'明细'}).press('Enter');await expect(vertical.getByRole('tab',{name:'明细'})).toHaveAttribute('aria-selected','true');
  });
});
test.describe('Pagination 意图', () => {
  test.beforeEach(async ({page})=>fixture(page,'Pagination'));
  test('页码窗口、当前页、原生表单不提交与ref', async ({page})=>{
    const nav=page.getByRole('navigation',{name:'结果分页',exact:true});
    await expect(nav.locator('[aria-current="page"]')).toHaveText('4');
    await expect(nav.getByRole('button')).toHaveCount(8);
    await nav.getByRole('button',{name:'下一页'}).click();await expect(page.getByTestId('pagination-events')).toHaveText('[5]');
    await expect(page.getByTestId('pagination-submits')).toHaveText('0');
    await nav.getByRole('button',{name:'第 5 页',exact:true}).click();await expect(page.getByTestId('pagination-events')).toHaveText('[5]');
    await page.getByRole('button',{name:'读取分页引用'}).click();await expect(page.getByTestId('pagination-ref')).toHaveText('NAV');
  });
  test('受控拒绝、大小只发大小意图、当前大小不在选项时保留', async ({page})=>{
    const nav=page.getByRole('navigation',{name:'结果分页',exact:true});
    await nav.getByRole('combobox',{name:'每页条数'}).selectOption('20');
    await expect(page.getByTestId('size-events')).toHaveText('[20]');await expect(page.getByTestId('pagination-events')).toHaveText('[]');
    await expect(nav.locator('[aria-current="page"]')).toHaveText('4');
    const reject=page.getByRole('navigation',{name:'拒绝翻页'});await reject.getByRole('button',{name:'下一页'}).click();await expect(reject.locator('[aria-current]')).toHaveText('2');
    await expect(page.getByRole('navigation',{name:'不匹配大小'}).getByRole('combobox')).toHaveValue('15');
  });
  test('数据减少和零条不自动发意图，越界可恢复', async ({page})=>{
    const nav=page.getByRole('navigation',{name:'结果分页',exact:true});
    await page.getByRole('button',{name:'减少结果'}).click();await expect(page.getByTestId('pagination-events')).toHaveText('[]');
    await expect(nav).toContainText('第 4 页超出范围，共 1 页');await expect(nav.locator('[aria-current]')).toHaveCount(0);
    await expect(nav.getByRole('button',{name:'下一页'})).toBeDisabled();await nav.getByRole('button',{name:'上一页'}).click();await expect(page.getByTestId('pagination-events')).toHaveText('[1]');
    const empty=page.getByRole('navigation',{name:'空分页'});await expect(empty).toContainText('暂无结果');await expect(empty.getByRole('button',{name:'上一页'})).toBeDisabled();await expect(empty.getByRole('button',{name:'下一页'})).toBeDisabled();
    await expect(page.getByRole('navigation',{name:'静态分页'}).getByRole('combobox')).toBeDisabled();
  });
  test('超安全整数末页有限窗口、窄容器、深色本地文案', async ({page})=>{
    const huge=page.getByRole('navigation',{name:'超大分页'});expect(await huge.getByRole('button').count()).toBeLessThan(10);
    await expect(huge.locator('[aria-current]')).toHaveText('9007199254740991');await huge.getByRole('button',{name:'上一页'}).click();await expect(page.getByTestId('pagination-events')).toHaveText('[9007199254740990]');
    const narrow=page.getByRole('navigation',{name:'窄分页'});expect(await narrow.evaluate(element=>element.scrollWidth<=element.clientWidth)).toBe(true);
    const dark=page.getByRole('navigation',{name:'深色分页'});await expect(dark).toHaveCSS('color','rgb(248, 250, 252)');await expect(dark.getByRole('button',{name:'Page 1'})).toHaveAttribute('aria-current','page');
  });
});

for(const device of formDevices)test.describe('导航例子 '+device.name,()=>{
  test.use({viewport:{width:device.width,height:device.height},hasTouch:device.touch,isMobile:device.touch});
  test('Breadcrumb四组',async({page})=>{
    await page.goto('/breadcrumb');await checkFormExampleLayout(page,'Breadcrumb',device.width,device.touch);
    await page.getByRole('navigation',{name:'报告路径',exact:true}).getByRole('link',{name:'报告列表'}).click();expect(new URL(page.url()).hash).toBe('#breadcrumb-reports');
    await page.getByRole('navigation',{name:'当前视图路径'}).getByRole('link',{name:'工作台'}).click();await expect(page.getByRole('status')).toHaveText('当前视图：home');
    const research=page.getByRole('navigation',{name:'研究路径'});await research.getByRole('button').click();await expect(research.getByRole('link')).toHaveCount(5);
    await page.getByRole('navigation',{name:'深色路径'}).getByRole('link',{name:'报告列表'}).click();expect(new URL(page.url()).hash).toBe('#breadcrumb-reports');
    if(device.touch)for(const link of await page.locator('.example-preview .bu-link').all())expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });
  test('Tabs四组',async({page})=>{
    await page.goto('/tabs');await checkFormExampleLayout(page,'Tabs',device.width,device.touch);
    const report=page.getByRole('tablist',{name:'报告分区'});await report.getByRole('tab',{name:'明细数据'}).click();await expect(page.getByRole('status')).toHaveText('当前分区：details');
    await page.getByRole('button',{name:'切换激活方式'}).click();const keyboard=page.getByRole('tablist',{name:'键盘浏览'});await keyboard.getByRole('tab',{name:'明细数据'}).click();await expect(page.getByTestId('tabs-keyboard')).toHaveText('自动激活，当前：details');
    for(const [name,prefix,expected] of [['保留草稿','保留-','草稿'],['按需草稿','按需-','']] as const){const list=page.getByRole('tablist',{name});await page.getByRole('textbox',{name:prefix+'overview',exact:true}).fill('草稿');await list.getByRole('tab',{name:'明细数据'}).click();await list.getByRole('tab',{name:'报告概览'}).click();await expect(page.getByRole('textbox',{name:prefix+'overview',exact:true})).toHaveValue(expected);}
    const theme=page.getByRole('tablist',{name:'主题分区'});await theme.getByRole('tab').last().click();await expect(theme.getByRole('tab').last()).toHaveAttribute('aria-selected','true');
    if(device.touch)for(const tab of await page.locator('.example-preview [role="tab"]').all())expect((await tab.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });
  test('Pagination四组',async({page})=>{
    await page.goto('/pagination');await checkFormExampleLayout(page,'Pagination',device.width,device.touch);
    await page.getByRole('navigation',{name:'报告分页'}).getByRole('button',{name:'下一页'}).click();await expect(page.getByRole('status')).toHaveText('当前报告页：2');
    const compact=page.getByRole('navigation',{name:'简洁分页'});await compact.getByRole('button',{name:'上一页'}).click();await expect(compact).toContainText('第 11–20 条');
    const sized=page.getByRole('navigation',{name:'可调分页'});await sized.getByRole('combobox').selectOption('50');await expect(page.getByTestId('pagination-intents')).toHaveText('翻页意图：0，当前：4');
    await page.getByRole('button',{name:'减少到5条'}).click();await sized.getByRole('button',{name:'上一页'}).click();await expect(page.getByTestId('pagination-intents')).toHaveText('翻页意图：1，当前：1');
    const theme=page.getByRole('navigation',{name:'主题分页'});await theme.getByRole('button',{name:'下一页'}).click();await expect(theme.locator('[aria-current]')).toHaveText('2');
  });
});
