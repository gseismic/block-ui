import { renderToStaticMarkup as render } from 'react-dom/server';
import { DataTableChart } from 'block-ui/data-table/chart';

function chart(values: (number | string | null)[], kind: 'line' | 'bar' | 'pie') {
  const rows = values.map((value, index) => ({ key: String(index), value }));
  return render(<DataTableChart kind={kind} rows={rows} labelField="key" valueField="value"
    columns={[{ key: 'value', field: 'value', title: '指标' }]} />);
}
function verify(condition: boolean) {
  if (!condition) throw Error('数值视图的几何、文本或空值语义错误。');
}
verify(chart([null], 'line').includes('没有可绘制'));
verify(/M50 [^"]+ M250 0/.test(chart([1, null, 3], "line")));
verify(chart([0, null, 1], 'pie').includes('<circle') && chart([0, null, 1], 'pie').includes('100.0%'));
verify(chart([0, 0], 'pie').includes('总值为零'));
verify(chart([-1, 2], 'pie').includes('包含负数'));
verify(chart([1, 3], 'pie').includes('75.0%'));
verify(chart([Number.MAX_VALUE, Number.MAX_VALUE], 'pie').includes('50.0%'));
const signed = chart([-Number.MAX_VALUE, Number.MAX_VALUE], 'bar');
verify(!/NaN|Infinity/.test(signed) && signed.match(/height:50%/g)?.length === 2);
for (const bad of ['3', NaN, Infinity]) {
  let rejected = false;
  try { chart([bad], 'bar'); } catch (error) { rejected = error instanceof TypeError; }
  verify(rejected);
}
console.log('数值视图 SSR 通过，含极值、断点与非法值。');
