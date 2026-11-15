import { forwardRef } from 'react';
import { Image } from '../image/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { AvatarProps, AvatarStyle } from './types.js';

const segmenter = new Intl.Segmenter('und', { granularity: 'grapheme' });
function first(value: string, count: number) {
  let result = '';
  for (const part of segmenter.segment(value)) {
    result += part.segment;
    if (--count === 0) break;
  }
  return result;
}

/** 只派生姓名外观，图片加载/失败/恢复由Image统一负责。 */
export const Avatar = forwardRef<HTMLImageElement, AvatarProps>(function Avatar(
  { name, src = '', size = 32, shape = 'circle', decorative = false, className, style, ...native }, ref,
) {
  const fullName = typeof name === 'string' ? name.trim() : '';
  if (!fullName) throw new TypeError('Avatar.name 必须是非空姓名。');
  const words = fullName.split(/\s+/u);
  const initials = first((words.length > 1 ? first(words[0]!, 1) + first(words.at(-1)!, 1) : first(fullName, 2)).toUpperCase(), 2);
  const pixels = Number.isFinite(size) && size > 0 ? size : 32;
  const appearance: AvatarStyle = { fontSize: Math.max(12, pixels * 0.4), ...style };
  return <Image {...native} ref={ref} src={src} alt={decorative ? '' : fullName} aria-hidden={decorative ? true : undefined}
    width={pixels} height={pixels} fallback={initials} className={classNames('bu-avatar', shape === 'square' && 'bu-avatar--square', className)}
    style={appearance} />;
});
