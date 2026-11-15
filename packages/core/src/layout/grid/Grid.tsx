import { forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import { responsiveVariables } from '../../internal/utils/responsive-variables.js';
import type { GridProps } from './types.js';

const columnsValue = (value: unknown) => typeof value === 'number' && Number.isInteger(value) && value > 0 ? String(value) : undefined;
const gapValue = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value >= 0 ? `${value}px` : undefined;

/** 静态 CSS 负责响应式布局；两种列模式互斥，不管理子项或窗口状态。 */
export const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid(
  { children, columns, minItemWidth, gap, className, style, ...native }, ref,
) {
  if (columns !== undefined && minItemWidth !== undefined) {
    throw new TypeError('Grid.columns 与 Grid.minItemWidth 不能同时提供。');
  }
  const minimum = typeof minItemWidth === 'number' && Number.isFinite(minItemWidth) && minItemWidth > 0
    ? `${minItemWidth}px` : undefined;
  return <div {...native} ref={ref} className={classNames('bu-grid', className)} data-auto-fit={minimum ? '' : undefined}
    style={{
      ...responsiveVariables('grid-columns', columns, columnsValue),
      ...responsiveVariables('grid-gap', gap, gapValue),
      ...(minimum ? { '--_bu-grid-min-item-width': minimum } : {}), ...style,
    }}>{children}</div>;
});
