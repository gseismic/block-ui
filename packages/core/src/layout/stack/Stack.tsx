import { createElement, forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import { responsiveVariables } from '../../internal/utils/responsive-variables.js';
import type { StackProps } from './types.js';

function cssEnum<T extends string>(values: Record<T, string>) {
  return (value: unknown) => typeof value === 'string' && Object.hasOwn(values, value) ? values[value as T] : undefined;
}
const directionValue = cssEnum({ row: 'row', column: 'column' });
const alignValue = cssEnum({ start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch', baseline: 'baseline' });
const justifyValue = cssEnum({ start: 'flex-start', center: 'center', end: 'flex-end', between: 'space-between', around: 'space-around', evenly: 'space-evenly' });
const gapValue = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value >= 0 ? `${value}px` : undefined;
const wrapValue = (value: unknown) => typeof value === 'boolean' ? value ? 'wrap' : 'nowrap' : undefined;

/** 所有断点由静态 CSS 执行，缩放不重建子节点或管理窗口状态。 */
export const Stack = forwardRef<HTMLElement, StackProps>(function Stack(
  { as = 'div', children, direction, gap, align, justify, wrap, className, style, ...native }, ref,
) {
  return createElement(as, { ...native, ref, className: classNames('bu-stack', className), style: {
    ...responsiveVariables('stack-direction', direction, directionValue),
    ...responsiveVariables('stack-gap', gap, gapValue),
    ...responsiveVariables('stack-align', align, alignValue),
    ...responsiveVariables('stack-justify', justify, justifyValue),
    ...responsiveVariables('stack-wrap', wrap, wrapValue), ...style,
  } }, children);
});
