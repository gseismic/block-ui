import type { ReactNode } from 'react';
import type { DataTableData, DataTableDataRow } from '../../internal/utils/data-table-data.js';
import { classNames } from '../../internal/utils/class-names.js';
import { project, readPoints, sector, type Point } from './series.js';

export type DataTableChartProps<Row extends { readonly key: string } = DataTableDataRow> = DataTableData<Row> & {
  kind: 'line' | 'bar' | 'pie';
  labelField: Extract<keyof Row, string>;
  valueField: Extract<keyof Row, string>;
  unit?: string;
  selectedKey?: string | null;
  onSelect?: (key: string) => void;
  emptyContent?: ReactNode;
  className?: string;
};

const palette = ['#17675e', '#ed9c54', '#7376da', '#ca526a', '#459abb', '#92b963', '#976cb2', '#996346'];
const color = (index: number) => palette[index % palette.length];
const tick = new Intl.NumberFormat('zh-CN', { notation: 'compact', maximumSignificantDigits: 3 });
type PlotProps = {
  points: Point[];
  axis: ReturnType<typeof project>;
  selected: string | null;
  select: ((key: string) => void) | undefined;
};

function Pie({ points, axis, selected, select }: PlotProps) {
  let offset = 0;
  return <svg className="bu-chart__pie" viewBox="-104 -104 208 208" aria-hidden="true">
    {points.map(({ key, value, label }, index) => {
      if (!value) return null;
      const fraction = axis.ratio(value);
      const start = offset;
      offset += fraction;
      return <g key={key} fill={color(index)} data-active={selected === key || undefined}
        onClick={select && (() => select(key))}>
        <title>{label} · {value}</title>
        {fraction === 1 ? <circle r="100" /> : <path d={sector(start, fraction)} />}
      </g>;
    })}
  </svg>;
}

function Cartesian({ points, axis, selected, select, bars }: PlotProps & { bars: boolean }) {
  const zero = axis.y(0);
  const width = points.length * 100;
  const path = points.map(({ value }, index) => value === null ? '' :
    `${points[index - 1]?.value == null ? 'M' : 'L'}${index * 100 + 50} ${axis.y(value)}`).join(' ');
  const ticks = [0];
  for (const end of [axis.max, axis.min]) {
    const size = Math.abs(axis.y(end) - zero);
    if (size < 12) continue;
    const count = Math.max(1, Math.floor(size / 24));
    for (let i = 1; i <= count; i++) {
      const value = end * (i / count);
      if (!ticks.includes(value)) ticks.push(value);
    }
  }
  return <div className="bu-chart__scroll" tabIndex={0} role="region" aria-label="图形滚动区域">
    <div className="bu-chart__plot" style={{ minWidth: points.length * 40 }}>
      {ticks.map(value => <div key={value} className="bu-chart__tick" style={{ top: axis.y(value) + '%' }}>
        <span>{tick.format(value)}</span>
      </div>)}
      {!bars && <svg aria-hidden="true" viewBox={`0 0 ${width} 100`} preserveAspectRatio="none">
        <path d={path} fill="none" stroke="currentColor" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>}
      {points.map(({ key, value, label }) => {
        const y = axis.y(value ?? 0);
        return <div key={key} className="bu-chart__column" data-active={selected === key || undefined}
          title={label + ' · ' + (value ?? '—')} onClick={select && (() => select(key))}>
          {value !== null && <span className={bars ? 'bu-chart__bar' : 'bu-chart__dot'}
            style={bars ? { top: Math.min(zero, y) + '%', height: Math.abs(zero - y) + '%' } : { top: y + '%' }} />}
          <span className="bu-chart__label">{label}</span>
        </div>;
      })}
    </div>
  </div>;
}

/** 与表格共用行列。图例保留原值，并为图上的指针操作提供键盘入口。 */
export function DataTableChart<Row extends { readonly key: string }>({
  rows, columns, caption, kind, labelField, valueField, unit = '', selectedKey = null, onSelect,
  emptyContent = '没有可绘制的数值。', className,
}: DataTableChartProps<Row>) {
  if (!['line', 'bar', 'pie'].includes(kind)) throw new TypeError('DataTableChart.kind 无效。');
  const points = readPoints(rows, labelField, valueField);
  const axis = project(points);
  const plot = { points, axis, selected: selectedKey, select: onSelect };
  const pie = kind === 'pie';
  const invalidPie = pie && (axis.min < 0 || axis.max === 0);
  const heading = caption ?? columns.find(column => column.field === valueField)?.title ?? valueField;
  return <figure className={classNames('bu-chart', className)} data-interactive={onSelect ? '' : undefined}>
    <figcaption>{heading}{unit && <span>（{unit}）</span>}</figcaption>
    {!axis.count ? emptyContent : <div className="bu-chart__body" data-pie={pie || undefined}>
      {invalidPie ? <p>{axis.min < 0 ? '包含负数，请切换到柱状图或折线图。' : '总值为零，无法计算占比。'}</p> :
        pie ? <Pie {...plot} /> : <Cartesian {...plot} bars={kind === 'bar'} />}
      <ul className="bu-chart__values" role="list">
        {points.map(({ key, label, value }, index) => {
          const content = <>
            {pie && <i style={{ backgroundColor: color(index) }} />}
            <span>{label}</span><b>{value ?? '—'}{value != null && unit}</b>
            {pie && !invalidPie && value !== null && <span>{(axis.ratio(value) * 100).toFixed(1)}%</span>}
          </>;
          return <li key={key}>{onSelect
            ? <button type="button" aria-pressed={selectedKey === key} onClick={() => onSelect(key)}>{content}</button>
            : <div>{content}</div>}</li>;
        })}
      </ul>
    </div>}
  </figure>;
}
