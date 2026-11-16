import { renderToString } from 'react-dom/server';
import { Popover, type PopoverProps } from 'block-ui/popover';
import { Dialog } from 'block-ui/dialog';
import { Tooltip } from 'block-ui/tooltip';

const markup = renderToString(<><Popover defaultOpen trigger={props => <button {...props}>说明</button>}>浮层</Popover><Dialog title="编辑" defaultOpen>草稿</Dialog><Tooltip text="补充">{props => <button {...props}>帮助</button>}</Tooltip></>);
if (!markup.includes('popover="manual"') || !markup.includes('<dialog') || /<dialog[^>]*\sopen(?:[ =>])/.test(markup)) throw new Error('SSR 不应提前打开原生浮层。');
for (const render of [
  () => <Dialog title=" ">内容</Dialog>,
  () => <Tooltip text="" delayMs={-1}>{props => <button {...props}>说明</button>}</Tooltip>,
  () => <Popover {...{ open: true, trigger: () => <button>说明</button>, children: '内容' } as unknown as PopoverProps} />,
]) {
  let threw = false; try { renderToString(render()); } catch { threw = true; }
  if (!threw) throw new Error('浮层未拒绝非法配置。');
}
console.log('浮层 SSR：关闭初始标记与三项非法配置通过。');
