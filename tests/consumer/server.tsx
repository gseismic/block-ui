import { renderToString } from 'react-dom/server';
import { Fixture } from './Fixture.js';
import { Heading, type HeadingProps } from 'block-ui/heading';

// 真实安装包的 SSR 单元边界：非法 JS 输入不能变成 h7 或静默猜测层级。
for (const invalid of [undefined, null, 0, 7, -1, 1.5, NaN, Infinity, '2']) {
  let rejected = false;
  try { renderToString(<Heading level={invalid as HeadingProps['level']}>无效标题</Heading>); }
  catch (error) { if (!(error instanceof RangeError) || !error.message.includes('Heading.level')) throw error; rejected = true; }
  if (!rejected) throw new Error(`Heading 未拒绝非法层级：${String(invalid)}`);
}
export const markup = renderToString(<Fixture />);
