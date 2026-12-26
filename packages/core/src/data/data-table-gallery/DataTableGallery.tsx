import type { ReactNode } from 'react';
import { Image } from '../../content/image/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { DataTableData, DataTableDataRow } from '../../internal/utils/data-table-data.js';

type Field<Row> = Extract<keyof Row, string>;
export type DataTableGalleryProps<Row extends { readonly key: string } = DataTableDataRow> = DataTableData<Row> & {
  layout?: 'album' | 'masonry' | 'list';
  imageField: Field<Row>;
  titleField: Field<Row>;
  altField?: Field<Row>;
  descriptionField?: Field<Row>;
  onPreview?: (row: NoInfer<Row>) => void;
  renderFooter?: (row: NoInfer<Row>) => ReactNode;
  emptyContent?: ReactNode;
  className?: string;
};

function read(row: DataTableDataRow, field: string | undefined) {
  return field !== undefined && Object.hasOwn(row, field) ? row[field] : undefined;
}

/** 只绑定图文与当前记录，收藏、预览和筛选由宿主持有。 */
export function DataTableGallery<Row extends { readonly key: string }>({
  rows, caption, layout = 'album', imageField, titleField, altField, descriptionField,
  onPreview, renderFooter, className, emptyContent = '没有匹配的图片，请调整筛选条件。',
}: DataTableGalleryProps<Row>) {
  if (!['album', 'masonry', 'list'].includes(layout)) throw new TypeError('DataTableGallery.layout 无效。');
  return <figure className={classNames('bu-gallery', className)} data-layout={layout}>
    {caption !== undefined && <figcaption>{caption}</figcaption>}
    {rows.length === 0 ? emptyContent : <ul className="bu-gallery__items" role="list">
      {rows.map(row => {
        const src = read(row, imageField);
        const title = String(read(row, titleField) ?? row.key);
        const alt = String(read(row, altField) ?? title);
        const description = read(row, descriptionField);
        const image = <Image src={typeof src === 'string' ? src : ''} alt={alt}
          loading="lazy" className="bu-gallery__image" fallback={alt || '暂无图片'} />;
        return <li className="bu-gallery__item" key={row.key}>
          {onPreview && typeof src === 'string' && src.trim()
            ? <button type="button" className="bu-gallery__preview" aria-label={`预览 ${title}`}
                onClick={() => onPreview(row)}>{image}</button>
            : image}
          <div className="bu-gallery__text">
            <strong>{title}</strong>
            {description != null && <p>{String(description)}</p>}
            {renderFooter?.(row)}
          </div>
        </li>;
      })}
    </ul>}
  </figure>;
}
