import { renderToString } from 'react-dom/server';
import { AppShell, type AppShellProps } from 'block-ui/app-shell';
import { BottomNav, type BottomNavProps } from 'block-ui/bottom-nav';
import { ActionSheet, type ActionSheetProps } from 'block-ui/action-sheet';

const shell = renderToString(<AppShell title="报告" mainId="reports" navigation={<a href="#report">报告</a>}>正文</AppShell>);
if (!shell.includes('href="#reports"') || !shell.includes('<main') || !shell.includes('id="reports"')) throw new Error('AppShell SSR 丢失区域或跳转关联。');
const nav = renderToString(<BottomNav currentKey="reports" items={[{key:'reports',label:'报告',href:'#reports',badge:'未读'}]} />);
if (!nav.includes('aria-current="page"') || !nav.includes('href="#reports"') || !nav.includes('未读')) throw new Error('BottomNav SSR 丢失链接、当前项或徽章。');
renderToString(<ActionSheet title="报告操作" actions={[{key:'save',label:'收藏'}]} />);
const invalid = [
  () => <AppShell {...{ navigationOpen: true, children:'内容' } as AppShellProps} />,
  () => <AppShell mobileNavigation="slot">内容</AppShell>,
  () => <AppShell navigationWidth={-1}>内容</AppShell>,
  () => <BottomNav {...{currentKey:'a',items:[{key:'a',label:'A',href:'#a'},{key:'a',label:'B',href:'#b'}]} as BottomNavProps} />,
  () => <BottomNav currentKey={null} items={[{key:'a',label:' ',href:'#a'}]} />,
  () => <ActionSheet {...{open:true,actions:[]} as unknown as ActionSheetProps} />,
  () => <ActionSheet actions={[{key:'x',label:' ' }]} />,
];
for (const render of invalid) {
  let rejected = false;
  try { renderToString(render()); } catch (error) { if (!(error instanceof TypeError || error instanceof RangeError)) throw error; rejected = true; }
  if (!rejected) throw new Error('应用导航未拒绝非法接口。');
}
// @ts-expect-error 受控导航需要回调。
const missingHandler: AppShellProps = {navigationOpen:true,children:'内容'};
// @ts-expect-error 不能同时提供两种状态来源。
const duplicateState: ActionSheetProps = {open:true,defaultOpen:true,onOpenChange(){},actions:[]};
void missingHandler; void duplicateState;
console.log('应用导航：3 项 SSR 与 7 项非法接口、受控类型检查通过。');
