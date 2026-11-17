import { forwardRef } from 'react';
import { PageHeader } from '../../navigation/page-header/index.js';
import { Card } from '../../content/card/index.js';
import { DescriptionList } from '../../data/description-list/index.js';
import { ErrorState } from '../../feedback/error-state/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import { collectionKeys } from '../../internal/utils/collection-keys.js';
import { responsiveVariables } from '../../internal/utils/responsive-variables.js';
import type { DetailPanelProps } from './types.js';

/** 只读详情分区；自定义 renderer 的结果（包括 null）直接作为正文。 */
export const DetailPanel = forwardRef<HTMLElement, DetailPanelProps>(function DetailPanel(
  { title, subtitle, headingLevel = 2, sections, actions, renderSection, columns = 1, sectionGap = 24, labelPlacement = 'start', sectionVariant = 'outlined',
    emptySections = 'show', emptyText = '暂无详情', loadState = 'idle', loadingText = '正在载入详情…', errorMessage = '暂时无法载入详情，请重试。', onRetry,
    partStyles, partClassNames, className, style, ...native }, ref,
) {
  const keys = collectionKeys(sections, undefined, 'DetailPanel.sections');
  if (sections.some((section, index) => !keys[index]?.trim() || typeof section.title !== 'string' || !section.title.trim() || !Array.isArray(section.items))) throw new TypeError('DetailPanel 的节需要唯一非空 key、标题和 items 数组。');
  if (!['idle', 'loading', 'error'].includes(loadState) || !['show', 'hide'].includes(emptySections) || !['start', 'top'].includes(labelPlacement) || !['outlined', 'filled', 'elevated'].includes(sectionVariant)) throw new TypeError('DetailPanel 状态或外观配置无效。');
  if (!Number.isFinite(sectionGap) || sectionGap < 0) throw new RangeError('DetailPanel.sectionGap 必须是非负有限数。');
  if ([emptyText, loadingText, errorMessage].some(value => typeof value !== 'string' || !value.trim())) throw new TypeError('DetailPanel 的状态文案必须非空。');
  const visible = sections.map((section, index) => ({ section, index })).filter(({ section }) => renderSection !== undefined || emptySections === 'show' || section.items.length > 0);
  return <section {...native} ref={ref} aria-label={native['aria-label'] ?? (native['aria-labelledby'] ? undefined : title)} aria-busy={loadState === 'loading' || native['aria-busy']}
    className={classNames('bu-detail-panel', className)} style={{ '--bu-detail-panel-section-gap': `${sectionGap}px`, ...style }}>
    <PageHeader title={title} subtitle={subtitle} headingLevel={headingLevel} actions={actions} className={partClassNames?.header} style={partStyles?.header} />
    {loadState === 'error' ? <ErrorState title="详情载入失败" headingLevel={Math.min(6, headingLevel + 1) as 1 | 2 | 3 | 4 | 5 | 6} message={errorMessage} onRetry={onRetry} className={partClassNames?.status} style={partStyles?.status} />
      : loadState === 'loading' ? <p role="status" className={classNames('bu-detail-panel__status', partClassNames?.status)} style={partStyles?.status}>{loadingText}</p>
      : <div className={classNames('bu-detail-panel__sections', partClassNames?.sections)} style={{ ...responsiveVariables('detail-panel-columns', columns, value => typeof value === 'number' && Number.isInteger(value) && value > 0 ? String(value) : undefined), ...partStyles?.sections }}>
        {visible.length === 0 ? <p className="bu-detail-panel__status">{emptyText}</p> : visible.map(({ section, index }) => <Card key={section.key} title={section.title}
          headingLevel={Math.min(6, headingLevel + 1) as 1 | 2 | 3 | 4 | 5 | 6} variant={sectionVariant} className={partClassNames?.section} style={partStyles?.section}>
          {renderSection ? renderSection(section, index) : section.items.length > 0 ? <DescriptionList items={section.items} labelPlacement={labelPlacement} /> : <p className="bu-detail-panel__empty">{emptyText}</p>}
        </Card>)}
      </div>}
  </section>;
});
