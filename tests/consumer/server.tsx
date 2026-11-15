import { renderToString } from 'react-dom/server';
import { Fixture } from './Fixture.js';
import { Heading, type HeadingProps } from 'block-ui/heading';
import { Grid, type GridProps } from 'block-ui/grid';
import { Avatar } from 'block-ui/avatar';
import { Badge, type BadgeProps } from 'block-ui/badge';
import { Tag, type TagProps } from 'block-ui/tag';

// 真实安装包的 SSR 单元边界：非法 JS 输入不能变成 h7 或静默猜测层级。
for (const invalid of [undefined, null, 0, 7, -1, 1.5, NaN, Infinity, '2']) {
  let rejected = false;
  try { renderToString(<Heading level={invalid as HeadingProps['level']}>无效标题</Heading>); }
  catch (error) { if (!(error instanceof RangeError) || !error.message.includes('Heading.level')) throw error; rejected = true; }
  if (!rejected) throw new Error(`Heading 未拒绝非法层级：${String(invalid)}`);
}
for (const props of [{ columns: 2, minItemWidth: 180 }, { columns: {}, minItemWidth: 0 }, { columns: 0, minItemWidth: NaN }]) {
  let rejected = false;
  try { renderToString(<Grid {...props as unknown as GridProps} />); }
  catch (error) { if (!(error instanceof TypeError) || !error.message.includes('Grid.columns')) throw error; rejected = true; }
  if (!rejected) throw new Error('Grid 未拒绝同时提供两种列模式。');
}
for (const name of [undefined, null, '', '  ']) {
  let rejected = false;
  try { renderToString(<Avatar name={name as unknown as string} />); }
  catch (error) { if (!(error instanceof TypeError) || !error.message.includes('Avatar.name')) throw error; rejected = true; }
  if (!rejected) throw new Error('Avatar未拒绝缺失或空白姓名。');
}
for (const props of [{ text: '就绪', count: 1 }, { text: 0, count: 0 }, { text: null, count: 1 }]) {
  let rejected = false;
  try { renderToString(<Badge {...props as unknown as BadgeProps} />); }
  catch (error) { if (!(error instanceof TypeError) || !error.message.includes('Badge.text')) throw error; rejected = true; }
  if (!rejected) throw new Error('Badge未拒绝同时指定两种内容。');
}
for (const count of [-1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, 0]) {
  if (renderToString(<Badge count={count} />) !== '') throw new Error('Badge未省略无效或默认零计数。');
}
for (const props of [{ selected: false }, { selected: true }, { removable: true }, { selected: false, removable: true }]) {
  let rejected = false;
  try { renderToString(<Tag {...props as unknown as TagProps}>缺少回调</Tag>); }
  catch (error) { if (!(error instanceof TypeError) || !error.message.includes('Tag')) throw error; rejected = true; }
  if (!rejected) throw new Error('Tag未拒绝缺少必要回调的可编辑能力。');
}
export const markup = renderToString(<Fixture />);
