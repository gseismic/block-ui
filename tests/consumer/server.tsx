import { renderToString } from 'react-dom/server';
import { Fixture } from './Fixture.js';
import { Heading, type HeadingProps } from 'block-ui/heading';
import { Grid, type GridProps } from 'block-ui/grid';
import { Avatar } from 'block-ui/avatar';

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
export const markup = renderToString(<Fixture />);
