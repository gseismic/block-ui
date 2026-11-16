import { classNames } from '../../internal/utils/class-names.js';
import { collectionKeys } from '../../internal/utils/collection-keys.js';
import type { ListProps } from './types.js';

/** 保留原生列表语义，实际操作由renderItem提供。 */
export function List<Item>(props: ListProps<Item>) {
  const { items, getKey, label, renderItem, getItemProps, variant = 'plain', orientation = 'vertical', gap = 8,
    as = 'ul', ref, start, reversed, type, className, style, ...native } = props;
  const keys = collectionKeys(items, getKey, 'List.items');
  if (label !== undefined && (typeof label !== 'string' || !label.trim())) throw new TypeError('List.label必须是非空字符串。');
  if (!['ul', 'ol'].includes(as) || !['plain', 'divided'].includes(variant) || !['vertical', 'horizontal'].includes(orientation)) throw new TypeError('List的标签、样式或方向无效。');
  if (!Number.isFinite(gap) || gap < 0) throw new RangeError('List.gap必须是非负有限数。');
  if (as === 'ul' && (start !== undefined || reversed !== undefined || type !== undefined)) throw new TypeError('List的序号属性只能用于ol。');
  const children = items.map((item, index) => {
    const itemProps = getItemProps?.(item, index);
    const fallback = item !== null && typeof item === 'object' && 'label' in item && typeof item.label === 'string' ? item.label : keys[index];
    return <li {...itemProps} key={keys[index]} className={classNames('bu-list__item', itemProps?.className)}>{renderItem ? renderItem(item, index) : fallback}</li>;
  });
  const shared = { ...native, role: native.role ?? 'list', 'aria-label': native['aria-label'] ?? label,
    className: classNames('bu-list', className), 'data-variant': variant, 'data-orientation': orientation,
    style: { '--bu-list-gap': `${gap}px`, ...style }, children };
  // 保留ol/ul分支的精确DOM ref类型，节点在重排时仍由业务key识别。
  return as === 'ol'
    ? <ol {...shared} ref={ref as import('react').Ref<HTMLOListElement>} start={start} reversed={reversed} type={type} />
    : <ul {...shared} ref={ref as import('react').Ref<HTMLUListElement>} />;
}
