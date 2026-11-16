import { renderToString } from 'react-dom/server';
import { Combobox } from 'block-ui/combobox';
import { MultiSelect } from 'block-ui/multi-select';
import { Menu } from 'block-ui/menu';
const items = [{ key: 'a', label: '报告' }];
const markup = renderToString(<><Combobox label="报告" items={items} name="report" defaultValue="a" /><MultiSelect label="批量" items={items} name="reports" defaultSelectedKeys={['a', 'off-page']} /><Menu label="操作" items={[]} /></>);
if (!markup.includes('role="combobox"') || !markup.includes('aria-multiselectable="true"') || !markup.includes('value="off-page"') || (markup.match(/name="reports"/g)?.length ?? 0) !== 2) throw new Error('搜索选择 SSR 业务值或语义丢失。');
for (const render of [
  () => <Combobox label="报告" items={[...items, ...items]} />,
  () => <MultiSelect label="报告" items={items} defaultSelectedKeys={['a', 'a']} />,
  () => <Menu label=" " items={[]} />,
]) { let threw = false; try { renderToString(render()); } catch { threw = true; } if (!threw) throw new Error('搜索选择未拒绝非法配置。'); }
console.log('搜索选择 SSR：业务 key、原生字段和三项非法配置通过。');
