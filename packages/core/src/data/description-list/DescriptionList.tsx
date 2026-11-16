import { forwardRef } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import { collectionKeys } from '../../internal/utils/collection-keys.js';
import { responsiveVariables } from '../../internal/utils/responsive-variables.js';
import type { DescriptionListProps } from './types.js';

const columnValue = (value: unknown) => typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? String(value) : undefined;

/** 原生定义列表；视觉多列不改变标签和值的对应关系。 */
export const DescriptionList = forwardRef<HTMLDListElement, DescriptionListProps>(function DescriptionList(
  { items, renderValue, columns, labelPlacement = 'start', labelWidth = 120, emptyText = '—', bordered = false,
    className, style, partClassNames, partStyles, ...native }, ref,
) {
  const keys = collectionKeys(items, undefined, 'DescriptionList.items');
  if (items.some(item => typeof item.label !== 'string' || !item.label.trim())) throw new TypeError('DescriptionList的label必须是非空字符串。');
  if (!['start', 'top'].includes(labelPlacement) || !Number.isFinite(labelWidth) || labelWidth <= 0) throw new RangeError('DescriptionList的标签位置无效，或标签宽度不是正有限数。');
  return <dl {...native} ref={ref} className={classNames('bu-description-list', className)} data-label-placement={labelPlacement}
    data-bordered={bordered || undefined} style={{ ...responsiveVariables('description-list-columns', columns, columnValue), '--bu-description-list-label-width': `${labelWidth}px`, ...style }}>
    {items.map((item, index) => <div key={keys[index]} className={classNames('bu-description-list__item', partClassNames?.item)} style={partStyles?.item}>
      <dt className={classNames('bu-description-list__label', partClassNames?.label)} style={partStyles?.label}>{item.label}</dt>
      <dd className={classNames('bu-description-list__value', partClassNames?.value)} style={partStyles?.value}>{renderValue ? renderValue(item, index) : item.value ?? emptyText}</dd>
    </div>)}
  </dl>;
});
