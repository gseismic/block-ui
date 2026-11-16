import { forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { SkeletonProps } from './types.js';

function dimension(value: unknown) {
  return value === undefined || typeof value === 'number' && Number.isFinite(value) && value >= 0 || typeof value === 'string' && Boolean(value.trim());
}
function expression(value: number | string) { return typeof value === 'number' ? `${value}px` : value.trim(); }
/** 占位布局始终隐藏于辅助技术；加载状态由父级负责。 */
export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
  { shape = 'text', lines, width, height, animated = true, style, className, ...native }, ref,
) {
  const count = lines ?? 1;
  if (!['text','rect','circle'].includes(shape)) throw new TypeError('Skeleton.shape 无效。');
  if (!Number.isInteger(count) || count < 1 || count > 100 || shape !== 'text' && lines !== undefined) throw new RangeError('Skeleton.lines 仅用于text，必须是1至100的整数。');
  if (!dimension(width) || !dimension(height)) throw new RangeError('Skeleton 尺寸必须是非负有限px或非空CSS长度。');
  if (shape === 'circle' && width !== undefined && height !== undefined && expression(width) !== expression(height)) throw new RangeError('Skeleton.circle 只能使用一个直径或相同尺寸表达式。');
  const dimensions = shape === 'circle' ? {width:width ?? height ?? 40,height:'auto',aspectRatio:'1'}
    : shape === 'rect' ? {width:width ?? '100%',height:height ?? 120} : {width:width ?? '100%','--bu-skeleton-line-height':typeof height === 'number' ? `${height}px` : height ?? '1em'};
  return <span {...native} ref={ref} aria-hidden="true" role={undefined} className={classNames('bu-skeleton',className)}
    data-shape={shape} data-animated={animated ? '' : undefined} style={{...dimensions,...style}}>
    {shape === 'text' && Array.from({length:count},(_,index)=><span className="bu-skeleton__line" key={index} />)}
  </span>;
});
