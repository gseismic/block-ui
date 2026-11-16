import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

for(const name of ['button','input','card','search-field','icon-button','button-group','link','icon','text','heading','stack','grid','divider','image','avatar','badge','tag','textarea','checkbox','radio-group','switch','select','password-input','date-input','number-input','time-input','form-field','form','breadcrumb','tabs','pagination','nav-list','accordion','page-header','spinner','skeleton','progress','alert','empty-state','error-state'] as const){
  test(`${name} HTML 可直接离线打开和交互`,async({page,context})=>{
    const errors:string[]=[],network:string[]=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url());});
    await context.setOffline(true);
    await page.goto(pathToFileURL(resolve('examples/html/index.html')).href);
    const label={button:'按钮与局部外观',input:'输入与原生表单',card:'卡片与内容分区','search-field':'搜索与表单组合','icon-button':'图标按钮与原生操作','button-group':'按钮组与动作集合',link:'链接与原生导航',icon:'图形与可访问名称',text:'正文与文本显示',heading:'标题语义与视觉层次',stack:'分组布局与响应式排列',grid:'网格列数与自动布局',divider:'分隔线与内容分组',image:'图片与失败恢复',avatar:'头像与姓名缩写',badge:'状态徽章与完整计数',tag:'标签选择与移除',textarea:'多行输入与自动高度',checkbox:'复选与原生半选','radio-group':'单选分组与动态选项',switch:'二态设置与保存确认',select:'原生选择与报告筛选','password-input':'密码输入与显隐核对','date-input':'无时区日期与原生校验','number-input':'精确数值与编辑草稿','time-input':'一天内时间与原生约束','form-field':'字段标签、说明与纠错',form:'原生表单与明确提交',breadcrumb:'路径导航与层级展开',tabs:'面板切换与键盘阅读',pagination:'分页意图与结果边界','nav-list':'普通导航与分组展开',accordion:'折叠阅读与分组草稿','page-header':'页面标题与上下文操作',spinner:'忙碌状态与加载确认',skeleton:'确定性占位与内容载入',progress:'明确进度与未知总量',alert:'持续提示与明确播报','empty-state':'空结果与下一步行动','error-state':'加载失败与宿主重试'}[name];
    await page.getByRole('link',{name:label}).click();
    expect(page.url()).toBe(pathToFileURL(resolve(`examples/html/${name}.html`)).href);
    const groups={button:7,input:7,card:5,'search-field':6,'icon-button':5,'button-group':5,link:5,icon:5,text:5,heading:4,stack:5,grid:4,divider:4,image:4,avatar:4,badge:4,tag:4,textarea:4,checkbox:4,'radio-group':4,switch:4,select:4,'password-input':4,'date-input':4,'number-input':4,'time-input':4,'form-field':4,form:4,breadcrumb:4,tabs:4,pagination:4,'nav-list':4,accordion:4,'page-header':4,spinner:2,skeleton:2,progress:3,alert:3,'empty-state':2,'error-state':2}[name];
    const example = name === 'switch' ? page.frameLocator('#switch-device-frame') : page;
    await expect(example.locator(name === 'switch' ? '.example-panel' : '.example-comparison')).toHaveCount(groups);
    for (const code of await page.locator('.example-source code').all()) {
      await expect(code).not.toBeEmpty();
    }
    if(name==='number-input'){
      await page.getByLabel('报告数量',{exact:true}).fill('5'); await page.getByRole('button',{name:'应用数量'}).click(); await expect(page.getByRole('status')).toHaveText('数量：5');
    }else if(name==='time-input'){
      await page.getByLabel('发送时间',{exact:true}).fill('10:35'); await page.getByRole('button',{name:'应用时间'}).click(); await expect(page.getByRole('status')).toHaveText('发送时间：10:35');
    }else if(name==='spinner'){
      await page.getByRole('button',{name:'确认载入',exact:true}).click();await expect(page.getByText('报告已载入，可以继续阅读。',{exact:true})).toBeVisible();
    }else if(name==='skeleton'){
      await page.getByRole('button',{name:'载入正文',exact:true}).click();await expect(page.getByRole('status')).toHaveText('正文已载入');
    }else if(name==='progress'){
      await page.getByRole('button',{name:'完成下一批'}).click();await expect(page.getByRole('progressbar',{name:'报告导出进度'})).toHaveAttribute('aria-valuenow','3');
    }else if(name==='alert'){
      await page.getByRole('button',{name:'启用紧急播报'}).click();await expect(page.getByRole('alert',{name:'无法继续导出'})).toBeVisible();
    }else if(name==='empty-state'){
      await page.getByRole('button',{name:'创建报告',exact:true}).click();await expect(page.getByText('第一份报告已创建。',{exact:true})).toBeVisible();
    }else if(name==='error-state'){
      await page.getByRole('button',{name:'重新读取',exact:true}).click();await expect(page.getByRole('button',{name:'正在重试'})).toBeDisabled();
    }else if(name==='nav-list'){

      const nav=page.getByRole('navigation',{name:'报告导航',exact:true});await nav.getByRole('button',{name:'收起 报告中心'}).click();await expect(nav.getByRole('button',{name:'展开 报告中心'})).toBeVisible();
    }else if(name==='accordion'){
      await page.getByLabel('报告章节',{exact:true}).getByRole('button',{name:'报告摘要'}).click();await expect(page.getByRole('status')).toHaveText('已展开：summary');
    }else if(name==='page-header'){
      await page.getByRole('button',{name:'刷新报告',exact:true}).click();await expect(page.getByRole('status')).toHaveText('刷新意图：1');
    }else if(name==='breadcrumb'){

      const nav=page.getByRole('navigation',{name:'研究路径'});await nav.getByRole('button').click();await expect(nav.getByRole('link')).toHaveCount(5);
    }else if(name==='tabs'){
      const nav=page.getByRole('tablist',{name:'报告分区'});await nav.getByRole('tab',{name:'明细数据'}).click();await expect(page.getByRole('status')).toHaveText('当前分区：details');
    }else if(name==='pagination'){
      const nav=page.getByRole('navigation',{name:'报告分页'});await nav.getByRole('button',{name:'下一页'}).click();await expect(page.getByRole('status')).toHaveText('当前报告页：2');
    }else if(name==='form-field'){

      await page.getByRole('textbox',{name:'报告名称',exact:true}).fill('离线报告'); await page.getByRole('button',{name:'应用名称'}).click(); await expect(page.getByRole('status')).toHaveText('报告名称：离线报告');
    }else if(name==='form'){
      await page.getByRole('button',{name:'保存报告'}).click(); await expect(page.getByRole('status')).toContainText('"intent":"save"');
    }else if(name==='password-input'){
      const input=page.getByLabel('演示密码',{exact:true}); await input.fill('offline-demo');
      await page.getByRole('button',{name:'显示演示密码',exact:true}).click(); await expect(input).toHaveAttribute('type','text');
      await page.getByRole('button',{name:'确认凭据'}).click(); await expect(page.getByRole('status')).toHaveText('已确认演示凭据');
    }else if(name==='date-input'){
      await page.getByLabel('报告日期',{exact:true}).fill('2026-12-01'); await page.getByRole('button',{name:'应用日期'}).click();
      await expect(page.getByRole('status')).toHaveText('报告日期：2026-12-01');
    }else if(name==='select'){

      await page.getByRole('combobox',{name:'报告导出格式'}).selectOption('json');
      await page.getByRole('button',{name:'生成导出'}).click();
      await expect(page.getByRole('status')).toHaveText('已选择格式：json');
      await page.getByRole('combobox',{name:'筛选报告周期'}).selectOption('weekly');
      await expect(page.getByTestId('select-example-count')).toHaveText('当前显示1份报告');
    }else if(name==='button'){
      await page.getByRole('button',{name:'刷新报告',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('已请求刷新 1 次');
      await expect(page.getByRole('button',{name:'自定义外观'})).toHaveCSS('border-radius','14px');
    }else if(name==='input'){
      await page.getByRole('textbox',{name:'报告名称'}).fill('离线报告');
      await page.getByRole('textbox',{name:'收件邮箱'}).fill('offline@example.com');
      await page.getByRole('button',{name:'生成报告'}).click();
      await expect(page.getByRole('status')).toHaveText('已提交：离线报告，收件人 offline@example.com');
    }else if(name==='card'){
      await page.getByRole('button',{name:'收藏报告',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('报告已收藏');
    }else if(name==='search-field'){
      const input=page.getByRole('searchbox',{name:'搜索报告',exact:true});
      await input.fill('月度');
      await input.press('Enter');
      await expect(page.getByRole('status')).toHaveText('已搜索：月度');
    }else if(name==='icon-button'){
      await page.getByRole('button',{name:'收藏报告',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('报告已收藏');
    }else if(name==='button-group'){
      await page.getByRole('group',{name:'报告操作',exact:true}).getByRole('button',{name:'保存报告',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('已选择：save');
    }else if(name==='link'){
      await page.getByRole('link',{name:'阅读季度摘要'}).press('Enter');
      await expect(page).toHaveURL(/link\.html#report-summary$/);
      await page.getByRole('link',{name:'在当前视图查看详情'}).click();
      await expect(page.getByRole('status')).toHaveText('已在当前视图打开报告详情');
      const downloadPromise=page.waitForEvent('download');
      await page.getByRole('link',{name:'下载报告摘要'}).click();
      expect((await downloadPromise).suggestedFilename()).toBe('summary.txt');
    }else if(name==='icon'){
      await page.getByRole('button',{name:'切换报告状态'}).click();
      await expect(page.getByRole('status')).toHaveText('报告已归档');
      await page.getByRole('checkbox',{name:'加粗描边'}).check();
      await expect(page.getByRole('img',{name:'描边预览'}).locator('svg')).toHaveCSS('stroke-width','3px');
    }else if(name==='text'){
      await page.getByRole('link',{name:'阅读本期摘要'}).press('Enter');
      await expect(page).toHaveURL(/text\.html#text-example-summary$/);
      await page.getByRole('button',{name:'展开摘要'}).click();
      await expect(page.getByRole('button',{name:'收起摘要'})).toHaveAttribute('aria-expanded','true');
    }else if(name==='heading'){
      await page.getByRole('link',{name:'跳到长标题'}).press('Enter');
      await expect(page).toHaveURL(/heading\.html#heading-example-title$/);
      await page.getByRole('checkbox',{name:'使用页面字号'}).uncheck();
      await expect(page.getByRole('heading',{name:'复核结论',level:3})).toHaveCSS('font-size','20px');
      await page.getByRole('button',{name:'展开标题'}).click();
      await expect(page.getByRole('button',{name:'收起标题'})).toHaveAttribute('aria-expanded','true');
    }else if(name==='switch'){
      await example.getByRole('switch',{name:'接收报告通知',exact:true}).check();
      await expect(example.getByTestId('switch-example-enabled')).toHaveText('已开启报告通知');
      await example.getByRole('switch',{name:'自动归档报告',exact:true}).click();
      await expect(example.getByTestId('switch-example-save')).toHaveText('设置已保存');
      await expect(example.getByRole('switch',{name:'自动归档报告',exact:true})).toBeChecked();
    }else if(name==='radio-group'){

      await page.getByRole('radio',{name:'JSON数据',exact:true}).check();
      await page.getByRole('button',{name:'生成导出',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('已选择：json');
      await page.getByRole('button',{name:'清空发送方式',exact:true}).click();
      await expect(page.getByTestId('radio-group-example-delivery')).toHaveText('发送方式：未选择');
    }else if(name==='checkbox'){

      await page.getByRole('checkbox',{name:'异常提醒',exact:true}).check();
      await page.getByRole('button',{name:'保存订阅',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('已保存订阅：weekly、alerts');
      await page.getByRole('checkbox',{name:'选择全部报告',exact:true}).click();
      await expect(page.getByTestId('checkbox-example-count')).toHaveText('已选择3份报告');
    }else if(name==='textarea'){

      await page.getByRole('textbox',{name:'报告说明',exact:true}).fill('离线核验\n保留换行');
      await page.getByRole('button',{name:'保存说明',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('已保存：2行说明');
      const auto=page.getByRole('textbox',{name:'自动高度说明',exact:true});
      const before=(await auto.boundingBox())!.height;
      await auto.fill('一\n二\n三\n四');
      await expect.poll(async()=> (await auto.boundingBox())!.height).toBeGreaterThan(before);
    }else if(name==='tag'){

      await page.getByRole('button',{name:'移除 北京',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('已移除：北京');
      await expect(page.getByRole('button',{name:'恢复筛选条件',exact:true})).toBeFocused();
    }else if(name==='badge'){
      await page.getByRole('button',{name:'完成复核',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('报告已完成复核');
      await page.getByRole('button',{name:'标记已读',exact:true}).click();
      await expect(page.getByTestId('badge-example-count')).not.toBeVisible();
    }else if(name==='avatar'){
      await page.getByRole('button',{name:'恢复头像',exact:true}).click();
      await expect(page.getByRole('img',{name:'Grace Hopper',exact:true})).toHaveJSProperty('naturalWidth',64);
      await page.getByRole('button',{name:'查看成员资料',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('已查看 Ada Lovelace');
    }else if(name==='image'){
      await page.getByRole('button',{name:'恢复图片',exact:true}).click();
      await expect(page.getByRole('img',{name:'可恢复插图',exact:true})).toHaveJSProperty('naturalWidth',320);
      await page.getByRole('button',{name:'阅读图注',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('已阅读报告插图说明');
    }else if(name==='divider'){
      await page.getByRole('button',{name:'阅读下一段',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('已阅读下一段');
      await expect(page.getByRole('separator',{name:'本期重点',exact:true})).toBeVisible();
    }else if(name==='grid'){
      await page.getByRole('button',{name:'查看报告',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('已打开网格报告');
      await page.getByRole('checkbox',{name:'收窄目录'}).check();
      await expect(page.getByTestId('grid-example-auto')).toHaveCSS('width','220px');
    }else{
      await page.getByRole('button',{name:'打开报告',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('已打开季度报告');
      await page.getByRole('textbox',{name:'筛选报告'}).fill('离线');
      await page.getByRole('button',{name:'筛选',exact:true}).click();
      await expect(page.getByRole('status')).toHaveText('已筛选：离线');
    }
    await page.getByRole('link',{name:'← 全部组件'}).click();
    expect(page.url()).toBe(pathToFileURL(resolve('examples/html/index.html')).href);
    await expect(page.getByRole('navigation',{name:'使用例子'})).toBeVisible();
    expect(errors).toEqual([]);
    expect(network).toEqual([]);
  });
}
